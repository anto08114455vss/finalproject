const mensajesHandler = require('./mensajes');

module.exports = async function handler(req, res) {
  req.query = { ...(req.query || {}), accion: 'enviar' };
  return mensajesHandler(req, res);
};
