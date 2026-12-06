// Aviso automático que envía Flow o Mercado Pago cuando un pago cambia.
// Nunca se confía en el aviso: siempre se consulta el estado real al proveedor.
const t = require("./_tienda");

module.exports = async (req, res) => {
  const p = (req.query && req.query.p) || t.env("PAGO_PROVEEDOR") || "flow";
  try {
    let estado = null;
    if (p === "mercadopago") {
      const tipo = (req.query && (req.query.type || req.query.topic)) || (req.body && req.body.type);
      const id = (req.query && (req.query["data.id"] || req.query.id)) || (req.body && req.body.data && req.body.data.id);
      if (tipo !== "payment" || !id) return res.status(200).send("ok"); // otros avisos no interesan
      estado = await t.mpEstado(id);
    } else {
      const token = (req.body && req.body.token) || (req.query && req.query.token);
      if (!token) return res.status(400).send("falta token");
      estado = await t.flowEstado(token);
    }
    if (estado.pagado) await t.marcarPagada(estado.compraId, estado.monto, estado.ref);
    return res.status(200).send("ok");
  } catch (e) {
    console.error("pago-confirmar", e);
    return res.status(500).send("error");
  }
};
