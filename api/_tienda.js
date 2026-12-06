// Funciones compartidas por los pagos. Los archivos que empiezan con "_" no son
// páginas: Vercel no los publica como direcciones.
//
// Variables que se configuran en Vercel (Settings → Environment Variables):
//   SUPABASE_URL                 la misma dirección que va en js/tienda-config.js
//   SUPABASE_SERVICE_ROLE_KEY    la clave SECRETA de Supabase (nunca en el código)
//   PAGO_PROVEEDOR               "flow" o "mercadopago"
//   SITIO_URL                    ej: https://chiletejidos.cl (sin / al final)
//   Para Flow:          FLOW_API_KEY, FLOW_SECRET_KEY, FLOW_SANDBOX ("1" mientras prueba)
//   Para Mercado Pago:  MP_ACCESS_TOKEN
const crypto = require("crypto");

const env = (k) => (process.env[k] || "").trim();

function faltan(lista) {
  return lista.filter((k) => !env(k));
}

// ---------------------------------------------------------- Supabase (con clave secreta)
async function sb(ruta, opciones = {}) {
  const r = await fetch(env("SUPABASE_URL") + ruta, {
    ...opciones,
    headers: {
      apikey: env("SUPABASE_SERVICE_ROLE_KEY"),
      Authorization: "Bearer " + env("SUPABASE_SERVICE_ROLE_KEY"),
      "Content-Type": "application/json",
      ...(opciones.headers || {}),
    },
  });
  const texto = await r.text();
  const datos = texto ? JSON.parse(texto) : null;
  if (!r.ok) throw new Error("Supabase " + r.status + ": " + texto);
  return datos;
}

// Revisa quién es la clienta a partir del token de su sesión.
async function usuarioDelToken(token) {
  if (!token) return null;
  const r = await fetch(env("SUPABASE_URL") + "/auth/v1/user", {
    headers: { apikey: env("SUPABASE_SERVICE_ROLE_KEY"), Authorization: "Bearer " + token },
  });
  return r.ok ? r.json() : null;
}

// Marca una compra como pagada (solo si el monto calza con el precio guardado).
async function marcarPagada(compraId, montoPagado, refPago) {
  const filas = await sb("/rest/v1/compras?id=eq." + encodeURIComponent(compraId) + "&select=id,monto,estado");
  const c = filas && filas[0];
  if (!c) throw new Error("Compra no existe: " + compraId);
  if (c.estado === "pagado") return c;
  if (Number(montoPagado) !== Number(c.monto)) throw new Error("Monto no coincide en compra " + compraId);
  await sb("/rest/v1/compras?id=eq." + encodeURIComponent(compraId), {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ estado: "pagado", ref_pago: String(refPago), pagado: new Date().toISOString() }),
  });
  return c;
}

// ---------------------------------------------------------- Flow.cl
const flowBase = () => (env("FLOW_SANDBOX") === "1" ? "https://sandbox.flow.cl/api" : "https://www.flow.cl/api");
function flowFirmar(params) {
  const cadena = Object.keys(params).sort().map((k) => k + params[k]).join("");
  return crypto.createHmac("sha256", env("FLOW_SECRET_KEY")).update(cadena).digest("hex");
}
async function flowCrear({ compraId, titulo, monto, correo, sitio, api }) {
  const p = {
    apiKey: env("FLOW_API_KEY"),
    commerceOrder: compraId,
    subject: "Patrón: " + titulo,
    currency: "CLP",
    amount: String(monto),
    email: correo,
    urlConfirmation: api + "/api/pago-confirmar?p=flow",
    urlReturn: api + "/api/pago-volver?p=flow",
  };
  p.s = flowFirmar(p);
  const r = await fetch(flowBase() + "/payment/create", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(p).toString(),
  });
  const d = await r.json();
  if (!r.ok || !d.url) throw new Error("Flow: " + JSON.stringify(d));
  return { url: d.url + "?token=" + d.token, ref: d.token };
}
async function flowEstado(token) {
  const p = { apiKey: env("FLOW_API_KEY"), token };
  p.s = flowFirmar(p);
  const r = await fetch(flowBase() + "/payment/getStatus?" + new URLSearchParams(p).toString());
  const d = await r.json();
  if (!r.ok) throw new Error("Flow getStatus: " + JSON.stringify(d));
  // status: 1 pendiente, 2 pagada, 3 rechazada, 4 anulada
  return { pagado: d.status === 2, compraId: d.commerceOrder, monto: d.amount, ref: d.flowOrder };
}

// ---------------------------------------------------------- Mercado Pago
async function mpCrear({ compraId, titulo, monto, correo, sitio, api, patron }) {
  const r = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: { Authorization: "Bearer " + env("MP_ACCESS_TOKEN"), "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ id: patron, title: "Patrón: " + titulo, quantity: 1, unit_price: Number(monto), currency_id: "CLP" }],
      payer: { email: correo },
      external_reference: compraId,
      back_urls: {
        success: sitio + "/#pago/ok/" + patron,
        pending: sitio + "/#pago/ok/" + patron,
        failure: sitio + "/#pago/error/" + patron,
      },
      auto_return: "approved",
      notification_url: api + "/api/pago-confirmar?p=mercadopago",
    }),
  });
  const d = await r.json();
  if (!r.ok || !d.init_point) throw new Error("Mercado Pago: " + JSON.stringify(d));
  return { url: d.init_point, ref: d.id };
}
async function mpEstado(pagoId) {
  const r = await fetch("https://api.mercadopago.com/v1/payments/" + encodeURIComponent(pagoId), {
    headers: { Authorization: "Bearer " + env("MP_ACCESS_TOKEN") },
  });
  const d = await r.json();
  if (!r.ok) throw new Error("Mercado Pago pago: " + JSON.stringify(d));
  return { pagado: d.status === "approved", compraId: d.external_reference, monto: d.transaction_amount, ref: d.id };
}

module.exports = { env, faltan, sb, usuarioDelToken, marcarPagada, flowCrear, flowEstado, mpCrear, mpEstado };
