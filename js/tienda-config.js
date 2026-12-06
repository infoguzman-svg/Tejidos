// ============================================================
//  CONFIGURACIÓN DE LA TIENDA  (este es el único archivo que hay que tocar)
// ============================================================
//
//  modo: "prueba"  -> nadie paga. El botón "Pagar" simula el pago y el
//                     patrón queda desbloqueado igual. Arriba se ve el aviso
//                     "Tienda en modo de prueba".
//        "real"    -> el botón "Pagar" lleva a Flow o Mercado Pago (Webpay).
//                     Antes hay que crear las cuentas: ver TIENDA.md.
//
//  supabaseUrl / supabaseClave: si quedan vacías, las cuentas de las clientas
//  se guardan solo en este navegador (sirve para probar). Cuando cree su
//  cuenta en Supabase, pegue aquí los dos datos (ver TIENDA.md, paso 2).
//  La "clave pública" (anon / publishable) se puede publicar sin problema.

window.TIENDA_CONFIG = {
  modo: "prueba",
  proveedor: "flow",            // "flow" o "mercadopago" (solo importa en modo real)

  supabaseUrl: "",              // ej: "https://abcdxyz.supabase.co"
  supabaseClave: "",            // ej: "eyJhbGciOi..." o "sb_publishable_..."

  // Solo en modo de prueba: patrones que aparecen con precio para probar la
  // tienda. Fuera del modo de prueba se usa el campo `precio` de cada patrón.
  preciosDePrueba: {
    "chaleco-v": 9500,
    "chal-triangular": 7500,
    "gorro-trenzas": 5500,
    "pollito": 4500,
  },
};
