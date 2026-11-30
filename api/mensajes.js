const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

const MENSAJES_FILE = '/tmp/mensajes.json';
const SEED_FILE = path.join(process.cwd(), 'data', 'mensajes.json');
const TIENDA = 'Crónicas & Pergaminos';
const KV_KEY = 'libreria_mensajes_v1';

async function leerMensajes() {
  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;
  if (kvUrl && kvToken) {
    try {
      const r = await fetch(`${kvUrl}/get/${KV_KEY}`, {
        headers: { Authorization: `Bearer ${kvToken}` },
      });
      if (r.ok) {
        const data = await r.json();
        if (data && data.result) {
          return typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
        }
      }
    } catch (e) {
      console.error('Error leyendo KV:', e);
    }
  }

  try {
    if (fs.existsSync(MENSAJES_FILE)) {
      return JSON.parse(fs.readFileSync(MENSAJES_FILE, 'utf8')) || [];
    }
    if (fs.existsSync(SEED_FILE)) {
      const seed = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8')) || [];
      fs.writeFileSync(MENSAJES_FILE, JSON.stringify(seed, null, 2), 'utf8');
      return seed;
    }
  } catch (e) {
    console.error('Error leyendo mensajes:', e);
  }
  return [];
}

async function guardarMensajes(msgs) {
  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;
  if (kvUrl && kvToken) {
    try {
      await fetch(`${kvUrl}/set/${KV_KEY}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${kvToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(JSON.stringify(msgs)),
      });
    } catch (e) {
      console.error('Error guardando en KV:', e);
    }
  }

  try {
    fs.writeFileSync(MENSAJES_FILE, JSON.stringify(msgs, null, 2), 'utf8');
  } catch (e) {
    console.error('Error guardando en /tmp:', e);
  }
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch (e) {
      return {};
    }
  }
  return req.body;
}

function crearTransporter() {
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  if (!smtpUser || !smtpPass) {
    const faltantes = [
      !smtpUser ? 'SMTP_USER' : null,
      !smtpPass ? 'SMTP_PASS' : null,
    ].filter(Boolean).join(' y ');
    return {
      error: `Falta ${faltantes} en el entorno "${process.env.VERCEL_ENV || 'desconocido'}" de Vercel.`,
    };
  }
  return {
    smtpUser,
    adminEmail: (process.env.ADMIN_EMAIL || smtpUser).trim(),
    transporter: nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: smtpUser, pass: smtpPass },
    }),
  };
}

async function manejarEnviar(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, msg: 'Método no permitido.' });
  }

  const body = parseBody(req);
  const nombre = String(body.nombre || '').trim();
  const correo = String(body.correo || '').trim();
  const mensaje = String(body.mensaje || '').trim();

  if (!nombre || !correo || !mensaje) {
    return res.status(400).json({ ok: false, msg: 'Todos los campos son obligatorios.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    return res.status(400).json({ ok: false, msg: 'El correo no es válido.' });
  }

  const msgs = await leerMensajes();
  msgs.unshift({
    id: `${Date.now()}${Math.floor(100 + Math.random() * 900)}`,
    nombre,
    correo,
    mensaje,
    fecha: new Date().toISOString().slice(0, 19).replace('T', ' '),
    leido: false,
    respuestas: [],
  });
  await guardarMensajes(msgs);

  const mailer = crearTransporter();
  if (mailer.error) {
    console.error(mailer.error);
    return res.status(500).json({
      ok: false,
      msg: `El mensaje se guardó en el panel, pero no se pudo enviar el correo: ${mailer.error}`,
    });
  }

  const { transporter, smtpUser, adminEmail } = mailer;

  try {
    // Notificación al administrador (prioritario)
    await transporter.sendMail({
      from: `"${TIENDA}" <${smtpUser}>`,
      to: adminEmail,
      replyTo: `"${nombre}" <${correo}>`,
      subject: `Nuevo mensaje de ${nombre} – ${TIENDA}`,
      text:
        `Nuevo mensaje recibido en el formulario de contacto:\n\n` +
        `Nombre : ${nombre}\n` +
        `Correo : ${correo}\n` +
        `Fecha  : ${new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' })}\n\n` +
        `Mensaje:\n${mensaje}\n\n` +
        `────────────────────────────\n` +
        `Responde directamente a este correo o desde el panel de administración.`,
    });

    // Confirmación al usuario
    await transporter.sendMail({
      from: `"${TIENDA}" <${smtpUser}>`,
      to: correo,
      replyTo: adminEmail,
      subject: `Recibimos tu mensaje – ${TIENDA}`,
      text:
        `Hola ${nombre},\n\n` +
        `¡Gracias por contactarnos! Hemos recibido tu mensaje y nos pondremos en contacto contigo a la brevedad.\n\n` +
        `────────────────────────────\n` +
        `Tu mensaje:\n"${mensaje}"\n` +
        `────────────────────────────\n\n` +
        `Horario de atención: Lun–Sáb  9:00 – 19:00\n` +
        `WhatsApp: +51 902 684 010\n\n` +
        `Saludos,\n${TIENDA}\nPiura, Perú`,
    });
  } catch (e) {
    console.error('Error enviando correo SMTP:', e);
    return res.status(500).json({
      ok: false,
      msg: `No se pudo enviar el correo (${e.code || e.message}). Verifica SMTP_USER y la contraseña de aplicación de Gmail en Vercel.`,
    });
  }

  return res.status(200).json({
    ok: true,
    msg: '¡Mensaje enviado! Te hemos enviado una confirmación a tu correo.',
  });
}

async function manejarResponder(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, msg: 'Método no permitido.' });
  }

  const body = parseBody(req);
  const id = String(body.id || '').trim();
  const correo = String(body.correo || '').trim();
  const nombre = String(body.nombre || '').trim();
  const asunto = String(body.asunto || `Re: Tu consulta en ${TIENDA}`).trim();
  const respuesta = String(body.respuesta || '').trim();

  if (!correo || !respuesta) {
    return res.status(400).json({ ok: false, msg: 'El correo y la respuesta son obligatorios.' });
  }

  const mailer = crearTransporter();
  if (mailer.error) {
    return res.status(500).json({
      ok: false,
      msg: mailer.error,
    });
  }

  const { transporter, smtpUser, adminEmail } = mailer;

  try {
    await transporter.sendMail({
      from: `"${TIENDA}" <${smtpUser}>`,
      to: correo,
      replyTo: adminEmail,
      subject: asunto,
      text:
        `Hola${nombre ? ' ' + nombre : ''},\n\n` +
        `${respuesta}\n\n` +
        `────────────────────────────\n` +
        `${TIENDA}\n` +
        `WhatsApp: +51 902 684 010\n` +
        `Piura, Perú`,
    });
  } catch (e) {
    console.error('Error enviando respuesta SMTP:', e);
    return res.status(500).json({
      ok: false,
      msg: `Error al enviar la respuesta (${e.code || e.message}).`,
    });
  }

  if (id) {
    const fechaResp = new Date().toISOString().slice(0, 19).replace('T', ' ');
    let mensajes = await leerMensajes();
    mensajes = mensajes.map(m => {
      if (String(m.id) !== id) return m;
      const prev = Array.isArray(m.respuestas) ? m.respuestas : [];
      return {
        ...m,
        leido: true,
        respuestas: [...prev, { texto: respuesta, fecha: fechaResp }],
      };
    });
    await guardarMensajes(mensajes);
  }

  return res.status(200).json({ ok: true, msg: `Respuesta enviada a ${correo}.` });
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const accion = req.query.accion || (req.url && req.url.includes('/api/enviar') ? 'enviar' : 'listar');
  const id = req.query.id;

  if (accion === 'enviar') {
    return manejarEnviar(req, res);
  }

  if (accion === 'responder') {
    return manejarResponder(req, res);
  }

  let mensajes = await leerMensajes();

  if (accion === 'listar') {
    return res.status(200).json(mensajes);
  }

  if (accion === 'leer' && id) {
    mensajes = mensajes.map(m => (String(m.id) === String(id) ? { ...m, leido: true } : m));
    await guardarMensajes(mensajes);
    return res.status(200).json({ ok: true });
  }

  if (accion === 'borrar' && id) {
    mensajes = mensajes.filter(m => String(m.id) !== String(id));
    await guardarMensajes(mensajes);
    return res.status(200).json({ ok: true });
  }

  return res.status(400).json({ error: 'Acción no reconocida' });
};
