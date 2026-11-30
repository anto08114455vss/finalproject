const fs = require('fs');

const MENSAJES_FILE = '/tmp/mensajes.json';

function leerMensajes() {
  try {
    if (fs.existsSync(MENSAJES_FILE)) {
      return JSON.parse(fs.readFileSync(MENSAJES_FILE, 'utf8')) || [];
    }
  } catch (e) {}
  return [];
}

function guardarMensajes(msgs) {
  try {
    fs.writeFileSync(MENSAJES_FILE, JSON.stringify(msgs, null, 2), 'utf8');
  } catch (e) {}
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const accion = req.query.accion || 'listar';
  const id = req.query.id;
  let mensajes = leerMensajes();

  if (accion === 'listar') {
    return res.status(200).json(mensajes);
  }

  if (accion === 'leer' && id) {
    mensajes = mensajes.map(m => (String(m.id) === String(id) ? { ...m, leido: true } : m));
    guardarMensajes(mensajes);
    return res.status(200).json({ ok: true });
  }

  if (accion === 'borrar' && id) {
    mensajes = mensajes.filter(m => String(m.id) !== String(id));
    guardarMensajes(mensajes);
    return res.status(200).json({ ok: true });
  }

  return res.status(400).json({ error: 'Acción no reconocida' });
};
