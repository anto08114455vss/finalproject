const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

const MENSAJES_FILE = '/tmp/mensajes.json';
const TIENDA = 'Crónicas & Pergaminos';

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

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, msg: 'Método no permitido.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const nombre = String(body.nombre || '').trim();
  const correo = String(body.correo || '').trim();
  const mensaje = String(body.mensaje || '').trim();

  if (!nombre || !correo || !mensaje) {
    return res.status(400).json({ ok: false, msg: 'Todos los campos son obligatorios.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    return res.status(400).json({ ok: false, msg: 'El correo no es válido.' });
  }

  // Guardar mensaje en /tmp (persistente mientras la instancia esté activa)
  const msgs = leerMensajes();
  msgs.unshift({
    id: `${Date.now()}${Math.floor(100 + Math.random() * 900)}`,
    nombre,
    correo,
    mensaje,
    fecha: new Date().toISOString().slice(0, 19).replace('T', ' '),
    leido: false,
  });
  guardarMensajes(msgs);

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const adminEmail = process.env.ADMIN_EMAIL || smtpUser;

  if (smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: { user: smtpUser, pass: smtpPass },
    });

    // Confirmación al usuario
    try {
      await transporter.sendMail({
        from: `"${TIENDA}" <${smtpUser}>`,
        to: correo,
        subject: `Recibimos tu mensaje – ${TIENDA}`,
        text:
          `Hola ${nombre},\n\n` +
          `¡Gracias por contactarnos! Hemos recibido tu mensaje y nos pondremos en contacto contigo a la brevedad.\n\n` +
          `────────────────────────────\n` +
          `Tu mensaje:\n"${mensaje}"\n` +
          `────────────────────────────\n\n` +
          `Horario de atención: Lun–Sáb  9:00 – 19:00\n` +
          `WhatsApp: +51 948 999 002\n\n` +
          `Saludos,\n${TIENDA}\nPiura, Perú`,
      });
    } catch (e) {}

    // Notificación al administrador
    try {
      await transporter.sendMail({
        from: `"${TIENDA}" <${smtpUser}>`,
        to: adminEmail,
        replyTo: `${nombre} <${correo}>`,
        subject: `Nuevo mensaje de ${nombre} – ${TIENDA}`,
        text:
          `Nuevo mensaje recibido en el formulario de contacto:\n\n` +
          `Nombre : ${nombre}\n` +
          `Correo : ${correo}\n` +
          `Fecha  : ${new Date().toLocaleString('es-PE')}\n\n` +
          `Mensaje:\n${mensaje}\n\n` +
          `────────────────────────────\n` +
          `Responde directamente a este correo para contestar al cliente.`,
      });
    } catch (e) {}
  }

  return res.status(200).json({
    ok: true,
    msg: '¡Mensaje enviado! Te hemos enviado una confirmación a tu correo.',
  });
};
