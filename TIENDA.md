# Tienda de Chile Tejidos: cómo funciona y cómo activarla

## Hoy (modo de prueba)

La tienda ya funciona completa, **sin cobrar dinero**:

1. La clienta entra a **Tienda** y elige un patrón (por ahora 4 de ejemplo: Chaleco Escote en V, Chal Triangular, Gorro con Trenzas y Pollito).
2. Ve la foto, los materiales y el precio. Las instrucciones quedan ocultas.
3. Toca **Comprar**. Si no tiene cuenta, la crea con nombre, correo y contraseña.
4. Toca **Simular pago**. El patrón se desbloquea y queda en **Mis patrones**.

Arriba se ve un aviso amarillo: "Tienda en modo de prueba".

Mientras no conecte Supabase (paso 2), las cuentas quedan guardadas **solo en el navegador** donde se crearon. Sirve para probar, pero no para clientas reales.

Para cambiar qué patrones aparecen con precio en la prueba: `js/tienda-config.js`, sección `preciosDePrueba`.

---

## Para cobrar de verdad: 5 pasos

### Paso 1. Inicio de actividades en el SII (gratis)
En sii.cl → Servicios online → RUT e Inicio de actividades. Así puede emitir boletas por lo que venda.

### Paso 2. Crear la cuenta de Supabase (gratis): guarda las cuentas y las compras
1. Entre a **supabase.com** → **Start your project** → entre con su cuenta de GitHub.
2. **New project**. Nombre: `chile-tejidos`. Región: **South America (São Paulo)**. Invente una contraseña de base de datos y guárdela.
3. Cuando termine de crearse, vaya a **SQL Editor**, pegue todo el archivo `supabase/tablas.sql` y toque **Run**.
4. Vaya a **Project Settings → API** (o **Connect**). Copie dos datos:
   - **Project URL** (algo como `https://abcd.supabase.co`)
   - **anon public key** o **publishable key** (una clave larga). Esta se puede publicar.
5. Péguelos en `js/tienda-config.js`, en `supabaseUrl` y `supabaseClave`. Haga Commit y Push.
6. En **Authentication → URL Configuration**, en **Site URL** ponga `https://tejidos-neon.vercel.app` (o chiletejidos.cl cuando lo tenga).

Desde ese momento las cuentas son reales y sirven desde cualquier equipo. Sigue en modo de prueba (no cobra).

> El plan gratis de Supabase se "duerme" si pasa 1 semana sin visitas. Se despierta desde su panel con un clic. Cuando haya ventas, conviene el plan Pro (US$25 al mes).

### Paso 3. Abrir la cuenta de pagos: Flow **o** Mercado Pago
Las dos aceptan Webpay (débito y crédito), se abren como persona natural y cobran solo por venta (cerca de 3% + IVA).

- **Flow**: flow.cl → Regístrate. Luego en **Mis datos → Integración** copie la **API Key** y la **Secret Key**. Flow tiene un sitio de prueba (sandbox.flow.cl) con sus propias claves para probar con tarjetas ficticias.
- **Mercado Pago**: mercadopago.cl → cuenta → **Tus integraciones** → crear aplicación → copie el **Access Token** (primero el de prueba, después el de producción).

### Paso 4. Guardar las claves secretas en Vercel (nunca en el código)
En vercel.com → proyecto **tejidos** → **Settings → Environment Variables**, agregue:

| Nombre | Valor |
|---|---|
| `SUPABASE_URL` | la Project URL del paso 2 |
| `SUPABASE_SERVICE_ROLE_KEY` | en Supabase: Project Settings → API → **service_role** (secreta) |
| `SITIO_URL` | `https://tejidos-neon.vercel.app` (sin / al final) |
| `PAGO_PROVEEDOR` | `flow` o `mercadopago` |
| Si eligió Flow: `FLOW_API_KEY`, `FLOW_SECRET_KEY` | las del paso 3 |
| Si eligió Flow, mientras prueba: `FLOW_SANDBOX` | `1` (bórrela al pasar a real) |
| Si eligió Mercado Pago: `MP_ACCESS_TOKEN` | el del paso 3 |

Después, en Vercel → **Deployments** → los tres puntos del último → **Redeploy**.

### Paso 5. Encender los pagos
1. En `js/tienda-config.js` cambie `modo: "prueba"` por `modo: "real"` y `proveedor` por el que eligió. Commit y Push.
2. En `js/data-*.js` ponga el `precio` real a cada patrón de venta, y el mismo precio en la tabla **productos** de Supabase (Table Editor). El cobro usa el precio de Supabase.
3. En Supabase → SQL Editor, ejecute: `drop policy "compras de prueba" on compras;`
4. Haga una compra de prueba con claves de prueba. Cuando funcione, cambie a las claves reales.

---

## Proteger las instrucciones de los patrones pagados (antes de vender)

Hoy las instrucciones están dentro de `js/data-*.js`, que es un archivo público: alguien con conocimientos técnicos podría leerlas sin pagar. Antes de vender diseños propios, las instrucciones (`partes`) de cada patrón de pago se pasan a la tabla `patrones_contenido` de Supabase y se borran del archivo. La página ya sabe ir a buscarlas allá, y Supabase solo se las entrega a quien lo compró. Claude puede hacer este traspaso.

## Pendiente antes de vender
- Páginas de **Términos de venta**, **Devoluciones** y **Privacidad**.
- Boleta electrónica por cada venta (en el SII, o automática con Flow/Mercado Pago + un servicio de boletas).

## Archivos
- `js/tienda-config.js`: modo, proveedor y datos de Supabase.
- `js/cuenta.js`: cuentas de clientas y compras.
- `api/`: funciones de Vercel que crean el pago y reciben la confirmación de Flow o Mercado Pago.
- `supabase/tablas.sql`: tablas y reglas de seguridad.
