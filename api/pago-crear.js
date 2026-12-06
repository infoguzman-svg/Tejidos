// La clienta toca "Pagar": se crea la compra (pendiente) y se pide el enlace de pago.
const t = require("./_tienda");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido" });
  const proveedor = t.env("PAGO_PROVEEDOR") || "flow";
  const claves = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "SITIO_URL"]
    .concat(proveedor === "mercadopago" ? ["MP_ACCESS_TOKEN"] : ["FLOW_API_KEY", "FLOW_SECRET_KEY"]);
  if (t.faltan(claves).length) {
    console.error("Faltan variables:", t.faltan(claves));
    return res.status(503).json({ error: "Los pagos todavía no están activados en la tienda." });
  }
  try {
    const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    const u = await t.usuarioDelToken(token);
    if (!u) return res.status(401).json({ error: "Su sesión terminó. Vuelva a entrar a su cuenta." });

    const patron = String((req.body && req.body.patron) || "");
    // El precio sale de la base de datos, nunca de lo que envía el navegador.
    const prod = (await t.sb("/rest/v1/productos?id=eq." + encodeURIComponent(patron) + "&activo=eq.true&select=id,titulo,precio"))[0];
    if (!prod) return res.status(404).json({ error: "Ese patrón no está a la venta." });

    const ya = await t.sb("/rest/v1/compras?usuario=eq." + u.id + "&patron=eq." + encodeURIComponent(patron) + "&estado=eq.pagado&select=id");
    if (ya.length) return res.status(409).json({ error: "Este patrón ya es suyo. Lo encuentra en Mis patrones." });

    const compra = (await t.sb("/rest/v1/compras", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ usuario: u.id, patron, monto: prod.precio, estado: "pendiente", proveedor }),
    }))[0];

    const sitio = t.env("SITIO_URL");
    const datos = { compraId: compra.id, titulo: prod.titulo, monto: prod.precio, correo: u.email, sitio, api: sitio, patron };
    const pago = proveedor === "mercadopago" ? await t.mpCrear(datos) : await t.flowCrear(datos);
    await t.sb("/rest/v1/compras?id=eq." + compra.id, {
      method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ ref_pago: String(pago.ref) }),
    });
    return res.status(200).json({ url: pago.url });
  } catch (e) {
    console.error("pago-crear", e);
    return res.status(500).json({ error: "No se pudo abrir el pago. Intente otra vez en un momento." });
  }
};
