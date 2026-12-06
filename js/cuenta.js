// Cuentas de clientas y compras de patrones.
//
// Funciona de dos maneras, según js/tienda-config.js:
//  - Sin Supabase: las cuentas y compras quedan guardadas solo en este navegador.
//    Sirve para probar cómo se ve y se usa la tienda.
//  - Con Supabase: cuentas reales (correo y contraseña), compras guardadas en la
//    base de datos y, en modo real, el pago pasa por Flow o Mercado Pago.
(function () {
  "use strict";
  var CFG = window.TIENDA_CONFIG || { modo: "prueba" };
  var conSupabase = !!(CFG.supabaseUrl && CFG.supabaseClave);
  var avisos = [];
  var actual = null;     // { id, nombre, correo }
  var compras = [];      // [{ patron, monto, fecha }]
  var sb = null;
  var recuperando = false;

  function avisar() { avisos.forEach(function (f) { try { f(); } catch (e) {} }); }
  function leer(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function error(msg) { var e = new Error(msg); e.paraMostrar = true; return e; }
  function normal(c) { return String(c || "").trim().toLowerCase(); }
  function revisar(nombre, correo, clave, conNombre) {
    if (conNombre && !String(nombre || "").trim()) throw error("Escriba su nombre.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normal(correo))) throw error("Revise su correo. Debe tener la forma nombre@ejemplo.cl");
    if (String(clave || "").length < 6) throw error("La contraseña debe tener al menos 6 letras o números.");
  }

  // ------------------------------------------------ modo local (solo este navegador)
  function resumen(texto) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto)).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      });
    }
    return Promise.resolve("t:" + texto);
  }
  var local = {
    iniciar: function () {
      var correo = leer("tejidos:sesion", null), cuentas = leer("tejidos:cuentas", {});
      if (correo && cuentas[correo]) actual = { id: cuentas[correo].id, nombre: cuentas[correo].nombre, correo: correo };
      return local.cargarCompras();
    },
    cargarCompras: function () {
      compras = actual ? leer("tejidos:compras:" + actual.id, []) : [];
      return Promise.resolve(compras);
    },
    registrar: function (nombre, correo, clave) {
      correo = normal(correo);
      var cuentas = leer("tejidos:cuentas", {});
      if (cuentas[correo]) return Promise.reject(error("Ese correo ya tiene una cuenta. Toque «Entrar» para ingresar."));
      return resumen(correo + "|" + clave).then(function (h) {
        cuentas[correo] = { id: "local-" + Date.now().toString(36), nombre: String(nombre).trim(), clave: h };
        guardar("tejidos:cuentas", cuentas);
        guardar("tejidos:sesion", correo);
        actual = { id: cuentas[correo].id, nombre: cuentas[correo].nombre, correo: correo };
        return local.cargarCompras();
      }).then(function () { return { listo: true }; });
    },
    entrar: function (correo, clave) {
      correo = normal(correo);
      var c = leer("tejidos:cuentas", {})[correo];
      return resumen(correo + "|" + clave).then(function (h) {
        if (!c || c.clave !== h) throw error("El correo o la contraseña no coinciden. Revíselos con calma e intente otra vez.");
        guardar("tejidos:sesion", correo);
        actual = { id: c.id, nombre: c.nombre, correo: correo };
        return local.cargarCompras();
      });
    },
    salir: function () { localStorage.removeItem("tejidos:sesion"); actual = null; compras = []; return Promise.resolve(); },
    olvide: function () {
      return Promise.reject(error("En el modo de prueba las cuentas quedan solo en este equipo y la contraseña no se puede recuperar. Puede crear una cuenta nueva."));
    },
    claveNueva: function () { return Promise.reject(error("No disponible en modo de prueba.")); },
    comprarPrueba: function (patron, monto) {
      if (!compras.some(function (c) { return c.patron === patron; })) {
        compras.push({ patron: patron, monto: monto, fecha: new Date().toISOString() });
        guardar("tejidos:compras:" + actual.id, compras);
      }
      return Promise.resolve();
    },
    contenido: function () { return Promise.resolve(null); },
    token: function () { return Promise.resolve(null); },
  };

  // ------------------------------------------------ Supabase (cuentas reales)
  function traducir(e) {
    var m = (e && e.message) || "";
    if (/invalid login/i.test(m)) return error("El correo o la contraseña no coinciden. Revíselos con calma e intente otra vez.");
    if (/already registered|already exists/i.test(m)) return error("Ese correo ya tiene una cuenta. Toque «Entrar» para ingresar.");
    if (/not confirmed/i.test(m)) return error("Falta confirmar su correo. Busque el mensaje de Chile Tejidos en su correo y toque el enlace.");
    if (/password/i.test(m) && /6|short|least/i.test(m)) return error("La contraseña debe tener al menos 6 letras o números.");
    if (/rate|too many|seconds/i.test(m)) return error("Hubo muchos intentos seguidos. Espere un minuto e intente otra vez.");
    if (/fetch|network/i.test(m)) return error("No hay conexión a internet. Revise su conexión e intente otra vez.");
    return error("Algo no funcionó (" + m + "). Intente otra vez en un momento.");
  }
  function usuarioDe(u) {
    return u ? { id: u.id, nombre: (u.user_metadata && u.user_metadata.nombre) || u.email.split("@")[0], correo: u.email } : null;
  }
  function cargarScript(src) {
    return new Promise(function (ok, mal) {
      var s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = function () { mal(error("No se pudo cargar el sistema de cuentas. Revise su conexión.")); };
      document.head.appendChild(s);
    });
  }
  var remoto = {
    iniciar: function () {
      return cargarScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2").then(function () {
        sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseClave);
        sb.auth.onAuthStateChange(function (evento, sesion) {
          if (evento === "PASSWORD_RECOVERY") { recuperando = true; location.hash = "#clave-nueva"; }
          var antes = actual && actual.id;
          actual = usuarioDe(sesion && sesion.user);
          if ((actual && actual.id) !== antes) remoto.cargarCompras().then(avisar);
        });
        return sb.auth.getSession();
      }).then(function (r) {
        actual = usuarioDe(r.data.session && r.data.session.user);
        return remoto.cargarCompras();
      });
    },
    cargarCompras: function () {
      if (!actual) { compras = []; return Promise.resolve(compras); }
      return sb.from("compras").select("patron, monto, creado, estado").in("estado", ["pagado", "prueba"]).then(function (r) {
        compras = (r.data || []).map(function (c) { return { patron: c.patron, monto: c.monto, fecha: c.creado }; });
        return compras;
      });
    },
    registrar: function (nombre, correo, clave) {
      return sb.auth.signUp({
        email: normal(correo), password: clave,
        options: { data: { nombre: String(nombre).trim() }, emailRedirectTo: location.origin + "/#mis-patrones" },
      }).then(function (r) {
        if (r.error) throw traducir(r.error);
        actual = usuarioDe(r.data.session && r.data.session.user);
        // Si Supabase pide confirmar el correo, todavía no hay sesión.
        return remoto.cargarCompras().then(function () { return { listo: !!r.data.session }; });
      });
    },
    entrar: function (correo, clave) {
      return sb.auth.signInWithPassword({ email: normal(correo), password: clave }).then(function (r) {
        if (r.error) throw traducir(r.error);
        actual = usuarioDe(r.data.user);
        return remoto.cargarCompras();
      });
    },
    salir: function () { return sb.auth.signOut().then(function () { actual = null; compras = []; }); },
    olvide: function (correo) {
      return sb.auth.resetPasswordForEmail(normal(correo), { redirectTo: location.origin + "/" }).then(function (r) {
        if (r.error) throw traducir(r.error);
      });
    },
    claveNueva: function (clave) {
      return sb.auth.updateUser({ password: clave }).then(function (r) {
        if (r.error) throw traducir(r.error);
        recuperando = false;
      });
    },
    comprarPrueba: function (patron, monto) {
      if (compras.some(function (c) { return c.patron === patron; })) return Promise.resolve();
      return sb.from("compras").insert({ usuario: actual.id, patron: patron, monto: monto, estado: "prueba", proveedor: "prueba" }).then(function (r) {
        if (r.error) throw traducir(r.error);
        return remoto.cargarCompras();
      });
    },
    // Instrucciones completas de un patrón pagado, guardadas en Supabase.
    // Solo las entrega si la clienta lo compró (lo controla la base de datos).
    contenido: function (patron) {
      return sb.from("patrones_contenido").select("partes").eq("id", patron).maybeSingle().then(function (r) {
        return r.data ? r.data.partes : null;
      });
    },
    token: function () {
      return sb.auth.getSession().then(function (r) { return r.data.session && r.data.session.access_token; });
    },
  };

  var B = conSupabase ? remoto : local;
  var listo = B.iniciar().catch(function (e) { console.warn("[cuenta]", e); }).then(avisar);

  window.CUENTA = {
    modo: CFG.modo === "real" ? "real" : "prueba",
    conSupabase: conSupabase,
    listo: listo,
    usuario: function () { return actual; },
    compras: function () { return compras.slice(); },
    tiene: function (patron) { return compras.some(function (c) { return c.patron === patron; }); },
    recuperando: function () { return recuperando; },
    alCambiar: function (f) { avisos.push(f); },
    registrar: function (nombre, correo, clave) {
      try { revisar(nombre, correo, clave, true); } catch (e) { return Promise.reject(e); }
      return B.registrar(nombre, correo, clave).then(function (r) { avisar(); return r; });
    },
    entrar: function (correo, clave) {
      try { revisar("x", correo, clave, false); } catch (e) { return Promise.reject(e); }
      return B.entrar(correo, clave).then(avisar);
    },
    salir: function () { return B.salir().then(avisar); },
    olvide: function (correo) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normal(correo))) return Promise.reject(error("Escriba primero su correo arriba."));
      return B.olvide(correo);
    },
    claveNueva: function (clave) {
      if (String(clave || "").length < 6) return Promise.reject(error("La contraseña debe tener al menos 6 letras o números."));
      return B.claveNueva(clave);
    },
    // Modo de prueba: registra la compra sin cobrar.
    comprarPrueba: function (patron, monto) { return B.comprarPrueba(patron, monto).then(avisar); },
    // Modo real: pide al servidor el enlace de pago (Flow o Mercado Pago) y lleva a la clienta allá.
    pagar: function (patron) {
      return B.token().then(function (t) {
        return fetch("/api/pago-crear", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + (t || "") },
          body: JSON.stringify({ patron: patron }),
        });
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok || !d.url) throw error(d.error || "No se pudo abrir el pago. Intente otra vez en un momento.");
          location.href = d.url;
        });
      });
    },
    contenido: function (patron) { return B.contenido(patron); },
    recargarCompras: function () { return B.cargarCompras().then(avisar); },
  };
})();
