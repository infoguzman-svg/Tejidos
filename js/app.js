(function () {
  "use strict";

  var D = window.TEJIDOS["palillos"];
  var vista = document.getElementById("vista");
  var CLAVE = "tejidos:aprendidas";

  // ---------------------------------------------------------- utilidades
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function leer(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function pesos(n) { return "$" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function porId(lista, id) { for (var i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i]; return null; }

  var ICONO_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  var ICONO_STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10H7z"/></svg>';
  var ICONO_OIDO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';

  // ---------------------------------------------------------- tamaño de letra
  function ponerLetra(n) {
    document.documentElement.classList.remove("letra-1", "letra-2");
    if (n > 0) document.documentElement.classList.add("letra-" + n);
    document.querySelectorAll("[data-letra]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.letra === n)); });
    guardar("tejidos:letra", n);
  }
  document.querySelectorAll("[data-letra]").forEach(function (b) {
    b.addEventListener("click", function () { ponerLetra(+b.dataset.letra); });
  });
  ponerLetra(leer("tejidos:letra", 0));

  // ---------------------------------------------------------- lectura en voz alta
  // Si la lección o el patrón tiene `audio`, se reproduce la grabación.
  // Si no, se usa la voz del dispositivo (castellano, de preferencia de Chile).
  var audio = null, botonActivo = null;
  function vozEspanol() {
    if (!("speechSynthesis" in window)) return null;
    var voces = speechSynthesis.getVoices();
    var pref = ["es-CL", "es-419", "es-US", "es-MX", "es-AR", "es-ES"];
    for (var i = 0; i < pref.length; i++) {
      for (var j = 0; j < voces.length; j++) if (voces[j].lang.replace("_", "-") === pref[i]) return voces[j];
    }
    for (j = 0; j < voces.length; j++) if (/^es/i.test(voces[j].lang)) return voces[j];
    return null;
  }
  if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = function () {};

  function paraVoz(t) {
    return String(t)
      .replace(/\*/g, "")
      .replace(/\b2dj\b/g, "2 juntos al derecho")
      .replace(/\b2rj\b/g, "2 juntos al revés")
      .replace(/\b1Ds\b/g, "un deslizado")
      .replace(/\bder\b/gi, "derecho")
      .replace(/\brev\b/gi, "revés")
      .replace(/\bLD\b/g, "lado derecho")
      .replace(/\bLR\b/g, "lado revés")
      .replace(/(\d),(\d)/g, "$1 coma $2")
      .replace(/\bmm\b/g, "milímetros")
      .replace(/\bcm\b/g, "centímetros")
      .replace(/\bg\b/g, "gramos")
      .replace(/(\d+) x (\d+)/g, "$1 por $2")
      .replace(/=/g, ", igual a, ");
  }

  function detener() {
    if (audio) { audio.pause(); audio = null; }
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    document.querySelectorAll(".leyendo").forEach(function (e) { e.classList.remove("leyendo"); });
    if (botonActivo) {
      botonActivo.setAttribute("aria-pressed", "false");
      botonActivo.innerHTML = botonActivo.dataset.original;
      botonActivo = null;
    }
  }

  // partes: [{texto, el}] — el = elemento a resaltar mientras se lee
  function escuchar(boton, partes, archivo) {
    var activo = botonActivo === boton;
    detener();
    if (activo) return;
    botonActivo = boton;
    boton.dataset.original = boton.dataset.original || boton.innerHTML;
    boton.setAttribute("aria-pressed", "true");
    boton.innerHTML = ICONO_STOP + " Detener";

    if (archivo) {
      audio = new Audio(archivo);
      audio.onended = detener;
      audio.play().catch(detener);
      return;
    }
    if (!("speechSynthesis" in window)) { detener(); avisoSinVoz(); return; }
    var voz = vozEspanol();
    partes.forEach(function (p, i) {
      var u = new SpeechSynthesisUtterance(paraVoz(p.texto));
      u.lang = voz ? voz.lang : "es-CL";
      if (voz) u.voice = voz;
      u.rate = 0.85;
      u.onstart = function () {
        document.querySelectorAll(".leyendo").forEach(function (e) { e.classList.remove("leyendo"); });
        if (p.el) { p.el.classList.add("leyendo"); p.el.scrollIntoView({ block: "center", behavior: "smooth" }); }
      };
      if (i === partes.length - 1) u.onend = detener;
      speechSynthesis.speak(u);
    });
  }
  function avisoSinVoz() {
    var p = document.createElement("p");
    p.className = "consejo";
    p.textContent = "Este equipo no permite leer en voz alta. Pronto agregaremos grabaciones de voz.";
    vista.querySelector(".botones") && vista.querySelector(".botones").after(p);
  }

  // ---------------------------------------------------------- texturas dibujadas
  var REGLAS = {
    "jersey": function () { return "v"; },
    "correteado": function (r) { return r % 2 ? "o" : "v"; },
    "elastico-1": function (r, c) { return c % 2 ? "o" : "v"; },
    "elastico-2": function (r, c) { return c % 4 < 2 ? "v" : "o"; },
    "arroz": function (r, c) { return (r + c) % 2 ? "o" : "v"; },
    "damero": function (r, c) { return (Math.floor(r / 4) + Math.floor(c / 4)) % 2 ? "o" : "v"; },
  };
  var tipoPunto = {};
  D.puntos.forEach(function (p) { tipoPunto[p.id] = p.tipo; });
  function textura(tipo, cols, filas) {
    var w = 18, h = 15, d = "", regla = REGLAS[tipo] || REGLAS.jersey;
    for (var r = 0; r < filas; r++) for (var c = 0; c < cols; c++) {
      var x = c * w, y = (filas - 1 - r) * h;
      d += regla(r, c) === "v"
        ? "M" + (x + 3) + " " + (y + 2) + "L" + (x + 9) + " " + (y + 13) + "L" + (x + 15) + " " + (y + 2)
        : "M" + (x + 2) + " " + (y + 10) + "Q" + (x + 9) + " " + (y + 2) + " " + (x + 16) + " " + (y + 10);
    }
    return '<svg class="textura" viewBox="0 0 ' + cols * w + " " + filas * h + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  // ---------------------------------------------------------- vistas
  function inicio() {
    var tela = "";
    for (var r = 0; r < 5; r++) for (var c = 0; c < 9; c++) {
      var x = 70 + c * 22, y = 300 + r * 18;
      tela += "M" + (x + 3) + " " + (y + 2) + "L" + (x + 11) + " " + (y + 15) + "L" + (x + 19) + " " + (y + 2);
    }
    return '<div class="marco vista">' +
      '<section class="portada"><div class="portada__txt">' +
      "<h1>Aprender a tejer, con calma y paso a paso.</h1>" +
      "<p>Instrucciones con letra grande, que también puede escuchar. Elija por dónde quiere empezar.</p>" +
      '<div class="botones"><a class="boton boton--lleno" href="#aprender">Empezar a aprender</a><a class="boton" href="#patrones">Ver patrones</a></div></div>' +
      '<svg viewBox="0 0 420 400" role="img" aria-label="Ovillo de lana con palillos y un tejido">' +
      '<g class="tela"><rect x="56" y="290" width="226" height="104" rx="10"/><path d="' + tela + '"/></g>' +
      '<line class="pal" x1="40" y1="290" x2="300" y2="282"/><circle class="bola" cx="304" cy="282" r="9"/>' +
      '<circle class="ovillo" cx="290" cy="160" r="110"/>' +
      '<path class="vuelta" d="M190 120c50 20 140 20 196 -6M182 160c60 24 160 24 216 0M190 205c55 22 150 22 200 -4M236 62c-20 50 -20 150 10 205M300 52c-24 60 -24 160 8 214"/>' +
      '<path class="hebra" d="M196 210c-40 40 -90 30 -120 78"/>' +
      '<line class="pal" x1="345" y1="30" x2="230" y2="255"/><circle class="bola" cx="348" cy="24" r="9"/>' +
      "</svg></section>" +
      '<div class="entradas">' +
      '<a class="entrada" href="#aprender"><b>Aprender</b><span>' + D.lecciones.length + ' lecciones, desde urdir hasta coser.</span><i>Ir a las lecciones →</i></a>' +
      '<a class="entrada" href="#patrones"><b>Patrones</b><span>' + D.patrones.length + ' proyectos con instrucciones completas.</span><i>Ver los patrones →</i></a>' +
      '<a class="entrada" href="#tienda"><b>Tienda</b><span>Diseños propios para comprar.</span><i>Ir a la tienda →</i></a>' +
      "</div>" +
      '<div class="ayuda">' + ICONO_OIDO + "<p><strong>¿Le cuesta leer?</strong> En cada lección y patrón encontrará el botón verde <strong>Escuchar</strong>. También puede agrandar la letra arriba, en <strong>Letra</strong>.</p></div>" +
      "</div>";
  }

  function aprender() {
    var hechas = leer(CLAVE, []), grupos = {}, orden = [];
    D.lecciones.forEach(function (l, i) {
      if (!grupos[l.grupo]) { grupos[l.grupo] = []; orden.push(l.grupo); }
      grupos[l.grupo].push([l, i]);
    });
    var html = '<div class="marco vista"><h1>Aprender a tejer</h1><p class="suave">Vaya en orden. Cada lección tiene pocos pasos y se puede escuchar.</p>';
    orden.forEach(function (g) {
      html += '<section class="grupo"><h2>' + esc(g) + '</h2><ul class="filas">';
      grupos[g].forEach(function (par) {
        var l = par[0], hecha = hechas.indexOf(l.id) >= 0;
        html += '<li><a class="fila' + (hecha ? " hecha" : "") + '" href="#leccion/' + l.id + '"><span class="fila__n">' + (hecha ? "✓" : par[1] + 1) + "</span>" +
          "<div><b>" + esc(l.titulo) + "</b><span>" + esc(l.resumen) + '</span></div><span class="fila__ir" aria-hidden="true">›</span></a></li>';
      });
      html += "</ul></section>";
    });
    html += '<section class="grupo"><h2>Los puntos básicos</h2><p class="suave">Así se ve cada tejido por el lado derecho.</p><div class="muestras">' +
      D.puntos.map(function (p) {
        return '<article class="muestra-c">' + textura(p.tipo, 14, 8) + "<div><h3>" + esc(p.nombre) + '</h3><span class="etiqueta">' + esc(p.multiplo) + "</span><ol>" +
          p.como.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + '</ol><p class="suave">' + esc(p.nota) + "</p></div></article>";
      }).join("") + "</div></section>";
    html += '<section class="grupo"><h2>Abreviaturas</h2><p class="suave">Las que más aparecen en los patrones.</p><table class="abrev"><tbody>' +
      D.abreviaturas.map(function (a) { return "<tr><td>" + esc(a[0]) + "</td><td>" + esc(a[1]) + "</td></tr>"; }).join("") + "</tbody></table></section>";
    return html + "</div>";
  }

  function leccion(id) {
    var i = -1;
    D.lecciones.forEach(function (l, k) { if (l.id === id) i = k; });
    if (i < 0) return null;
    var l = D.lecciones[i], ant = D.lecciones[i - 1], sig = D.lecciones[i + 1];
    var hecha = leer(CLAVE, []).indexOf(l.id) >= 0;
    return '<div class="marco vista"><a class="volver" href="#aprender">← Volver a las lecciones</a>' +
      '<p class="suave">Lección ' + (i + 1) + " de " + D.lecciones.length + " · " + esc(l.grupo) + "</p>" +
      "<h1>" + esc(l.titulo) + '</h1><p class="suave">' + esc(l.resumen) + "</p>" +
      '<div class="botones"><button class="boton boton--escuchar" type="button" id="escuchar-todo" aria-pressed="false">' + ICONO_PLAY + " Escuchar la lección</button></div>" +
      '<ol class="pasos">' + l.pasos.map(function (p, k) {
        return '<li class="paso"><div><p>' + esc(p) + '</p><button class="mini" type="button" data-paso="' + k + '" aria-pressed="false">' + ICONO_PLAY + " Escuchar este paso</button></div></li>";
      }).join("") + "</ol>" +
      '<div class="consejo"><b>Consejo:</b> ' + esc(l.consejo) + "</div>" +
      '<label class="check"><input type="checkbox" id="aprendida"' + (hecha ? " checked" : "") + "> Ya aprendí esta lección</label>" +
      '<div class="navegar">' + (ant ? '<a class="boton" href="#leccion/' + ant.id + '">← Anterior</a>' : "<span></span>") +
      (sig ? '<a class="boton boton--lleno" href="#leccion/' + sig.id + '">Siguiente: ' + esc(sig.titulo) + " →</a>" : '<a class="boton boton--lleno" href="#patrones">Ir a los patrones →</a>') +
      "</div></div>";
  }

  function tarjeta(p) {
    return '<a class="tarjeta" href="#patron/' + p.id + '">' + textura(tipoPunto[p.punto], 20, 10) +
      '<div><div class="etiquetas"><span class="etiqueta">' + esc(p.nivel) + "</span>" +
      '<span class="etiqueta etiqueta--precio">' + (p.precio ? pesos(p.precio) : "Gratis") + "</span></div>" +
      "<h3>" + esc(p.titulo) + "</h3><p>" + esc(p.descripcion) + "</p><i>Ver patrón →</i></div></a>";
  }

  function patrones() {
    return '<div class="marco vista"><h1>Patrones</h1><p class="suave">Proyectos completos, del más fácil al más trabajado. Todos se pueden imprimir y escuchar.</p>' +
      '<div class="tarjetas">' + D.patrones.map(tarjeta).join("") + "</div></div>";
  }

  function patron(id) {
    var p = porId(D.patrones, id);
    if (!p) return null;
    var n = 0;
    var lista = function (xs) { return "<ul>" + xs.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; };
    return '<div class="marco vista"><a class="volver" href="#patrones">← Volver a los patrones</a>' +
      '<div class="ficha-cabeza"><div><div class="etiquetas"><span class="etiqueta">' + esc(p.nivel) + '</span> <span class="etiqueta etiqueta--precio">' +
      (p.precio ? pesos(p.precio) : "Gratis") + "</span></div><h1>" + esc(p.titulo) + '</h1><p class="suave">' + esc(p.descripcion) + "</p>" +
      '<div class="botones"><button class="boton boton--escuchar" type="button" id="escuchar-todo" aria-pressed="false">' + ICONO_PLAY + " Escuchar el patrón</button>" +
      '<button class="boton" type="button" id="imprimir">Imprimir</button></div></div>' + textura(tipoPunto[p.punto], 18, 12) + "</div>" +
      '<div class="ficha"><section><h3>Materiales</h3>' + lista(p.materiales) + "</section>" +
      "<section><h3>Tamaño</h3><p>" + esc(p.tamano) + "</p></section>" +
      "<section><h3>Muestra</h3><p>" + esc(p.muestra) + "</p></section></div>" +
      '<div class="dos"><section class="bloque"><h3>Abreviaturas</h3>' + lista(p.abreviaturas) + "</section>" +
      '<section class="bloque"><h3>Puntos empleados</h3>' + lista(p.puntosEmpleados) + "</section></div>" +
      '<section class="bloque"><h3>Cómo se teje</h3><p>' + esc(p.realizacion) + "</p></section>" +
      p.partes.map(function (parte) {
        var ini = n;
        n += parte.pasos.length;
        return '<div class="parte"><h2>' + esc(parte.titulo) + '</h2></div><ol class="pasos" style="counter-reset:p ' + ini + '">' +
          parte.pasos.map(function (s, k) {
            return '<li class="paso"><div><p>' + esc(s) + '</p><button class="mini" type="button" data-paso="' + (ini + k) + '" aria-pressed="false">' + ICONO_PLAY + " Escuchar</button></div></li>";
          }).join("") + "</ol>";
      }).join("") +
      '<div class="dos" style="margin-top:28px"><section class="bloque"><h3>Medidas del trabajo terminado</h3><table class="medidas"><tbody>' +
      p.medidas.map(function (m) { return "<tr><td>" + esc(m[0]) + "</td><td>" + esc(m[1]) + "</td></tr>"; }).join("") + "</tbody></table></section>" +
      '<section class="bloque"><h3>Lecciones que le ayudan</h3><ul>' + p.lecciones.map(function (lid) {
        var l = porId(D.lecciones, lid);
        return l ? '<li><a href="#leccion/' + l.id + '">' + esc(l.titulo) + "</a></li>" : "";
      }).join("") + "</ul></section></div>" +
      '<p class="derechos">Diseño y patrón de Chile Tejidos. Para uso personal. Puede vender las prendas que teja con este patrón mencionando a Chile Tejidos.</p></div>';
  }

  function tienda() {
    var venta = D.patrones.filter(function (p) { return p.precio > 0; });
    var html = '<div class="marco vista"><h1>Tienda</h1><p class="suave">Diseños propios de Chile Tejidos, con instrucciones completas para imprimir y escuchar.</p>';
    if (venta.length) html += '<div class="tarjetas">' + venta.map(tarjeta).join("") + "</div>";
    else html += '<div class="vacio"><h2>Muy pronto, nuevos diseños</h2><p>Estamos preparando los primeros diseños exclusivos. Mientras tanto, puede tejer gratis los patrones de práctica.</p>' +
      '<a class="boton boton--lleno" href="#patrones">Ver patrones gratis</a></div>';
    html += '<div class="pasos-tienda"><div><b>1. Elija</b>Cada diseño muestra materiales, talla y nivel.</div>' +
      "<div><b>2. Compre</b>Recibe el patrón completo con todas sus partes.</div>" +
      "<div><b>3. Teja y escuche</b>Cada paso trae su grabación de voz.</div></div></div>";
    return html;
  }

  // ---------------------------------------------------------- conectar botones de cada vista
  function conectarLectura(item) {
    var pasos = Array.prototype.slice.call(vista.querySelectorAll(".paso"));
    var todos = vista.querySelector("#escuchar-todo");
    var textos = [];
    pasos.forEach(function (li) { textos.push({ texto: li.querySelector("p").textContent, el: li }); });
    if (todos) todos.addEventListener("click", function () {
      var intro = [{ texto: vista.querySelector("h1").textContent + ". " + (item.resumen || item.descripcion || "") }];
      if (item.materiales) intro.push({ texto: "Materiales: " + item.materiales.join(". ") });
      escuchar(todos, intro.concat(textos), item.audio);
    });
    vista.querySelectorAll("[data-paso]").forEach(function (b) {
      b.addEventListener("click", function () { escuchar(b, [textos[+b.dataset.paso]]); });
    });
  }

  // ---------------------------------------------------------- navegación
  function mostrar() {
    detener();
    var h = (location.hash || "#inicio").slice(1).split("/");
    var html = null, menu = h[0], item = null;
    if (h[0] === "inicio") html = inicio();
    else if (h[0] === "aprender") html = aprender();
    else if (h[0] === "patrones") html = patrones();
    else if (h[0] === "tienda") html = tienda();
    else if (h[0] === "leccion") { html = leccion(h[1]); menu = "aprender"; item = porId(D.lecciones, h[1]); }
    else if (h[0] === "patron") { html = patron(h[1]); menu = "patrones"; item = porId(D.patrones, h[1]); }
    if (!html) { html = inicio(); menu = "inicio"; }
    vista.innerHTML = html;
    document.querySelectorAll("[data-menu]").forEach(function (a) {
      if (a.dataset.menu === menu) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.title = (item ? (item.titulo + " · ") : "") + "Chile Tejidos";
    window.scrollTo(0, 0);
    vista.focus({ preventScroll: true });

    if (item) conectarLectura(item);
    var chk = vista.querySelector("#aprendida");
    if (chk) chk.addEventListener("change", function () {
      var hechas = leer(CLAVE, []), k = hechas.indexOf(item.id);
      if (chk.checked && k < 0) hechas.push(item.id);
      if (!chk.checked && k >= 0) hechas.splice(k, 1);
      guardar(CLAVE, hechas);
    });
    var imp = vista.querySelector("#imprimir");
    if (imp) imp.addEventListener("click", function () { window.print(); });
  }
  window.addEventListener("hashchange", mostrar);
  mostrar();

  document.getElementById("fuentes").innerHTML = "Referencias: " +
    D.fuentes.map(function (f) { return '<a href="' + esc(f[1]) + '" target="_blank" rel="noopener">' + esc(f[0]) + "</a>"; }).join("");
})();
