// Flow devuelve a la clienta con un POST a esta dirección. Aquí se revisa el pago
// y se la lleva a la página de "Gracias" o de "El pago no se completó".
const t = require("./_tienda");

module.exports = async (req, res) => {
  const sitio = t.env("SITIO_URL") || "";
  let destino = sitio + "/#pago/error";
  try {
    const token = (req.body && req.body.token) || (req.query && req.query.token);
    if (token) {
      const e = await t.flowEstado(token);
      const c = (await t.sb("/rest/v1/compras?id=eq." + encodeURIComponent(e.compraId) + "&select=patron"))[0];
      if (e.pagado) await t.marcarPagada(e.compraId, e.monto, e.ref);
      destino = sitio + (e.pagado ? "/#pago/ok/" : "/#pago/error/") + (c ? c.patron : "");
    }
  } catch (err) {
    console.error("pago-volver", err);
  }
  res.statusCode = 303;
  res.setHeader("Location", destino);
  res.end();
};
