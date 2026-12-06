(function () {
  "use strict";

  var T = window.TEJIDOS;
  var D = T["palillos"]; // las lecciones son de palillos
  var TECNICAS = {
    palillos: { nombre: "Palillos", txt: "Con dos palillos: bufandas, gorros, chalecos y chales." },
    crochet: { nombre: "Crochet", txt: "Con un solo gancho: posavasos, cuadrados de la abuela, mantas y amigurumis." },
  };
  var NIVELES = [
    ["Principiante", "Para su primer proyecto. Pocos pasos y un solo punto."],
    ["Básico", "Ya sabe los puntos básicos y quiere armar una prenda sencilla."],
    ["Intermedio", "Lee un patrón con soltura y quiere aprender técnicas nuevas."],
    ["Avanzado", "Proyectos con varias piezas, formas y terminaciones finas."],
  ];
  // Todos los patrones juntos, cada uno sabe de qué técnica es.
  var TODOS = [];
  Object.keys(TECNICAS).forEach(function (t) {
    if (!T[t]) return;
    T[t].patrones.forEach(function (p) { p.tecnica = t; TODOS.push(p); });
  });
  function deTecnica(t) { return TODOS.filter(function (p) { return p.tecnica === t; }); }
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
      .replace(/\bV(\d+)/g, "Vuelta $1")
      .replace(/\bmpa\b/gi, "medio punto alto")
      .replace(/\bpb\b/gi, "punto bajo")
      .replace(/\bpa\b/gi, "punto alto")
      .replace(/\bpe\b/gi, "punto enano")
      .replace(/\bcad\b/gi, "cadenetas")
      .replace(/\baum\b/gi, "aumento")
      .replace(/\bdism\b/gi, "disminución")
      .replace(/\besp\b/gi, "espacio")
      .replace(/\blaz\b/gi, "lazada")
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
  REGLAS["calado"] = function (r, c) { return (r + c) % 2 ? "h" : "o"; };
  REGLAS["trenza"] = function (r, c) {
    var k = c % 8;
    if (k < 2) return "o";
    if (r % 8 === 3) return k < 5 ? "/" : "b";
    return "v";
  };
  // Dibujos para crochet (cada celda es un punto)
  var CROCHET = {
    "cadeneta": function () { return "c"; },
    "pb": function () { return "x"; },
    "mpa": function () { return "t"; },
    "pa": function () { return "a"; },
    "granny": function (r, c) { return (c + (r % 2 ? 2 : 0)) % 4 === 3 ? "" : "a"; },
    "abanico": function (r, c) { var k = (c + (r % 2 ? 3 : 0)) % 6; return k === 0 ? "" : "f" + k; },
    "arcos": function (r, c) { return (c + (r % 2 ? 1 : 0)) % 3 === 0 ? "r" : ""; },
  };
  var tipoPunto = {};
  Object.keys(TECNICAS).forEach(function (t) {
    if (T[t]) T[t].puntos.forEach(function (p) { tipoPunto[t + ":" + p.id] = p.tipo; });
  });
  function tipoDe(p) { return tipoPunto[(p.tecnica || "palillos") + ":" + p.punto]; }
  function celda(m, x, y) {
    function L(a, b, c2, d2) { return "M" + (x + a) + " " + (y + b) + "L" + (x + c2) + " " + (y + d2); }
    switch (m) {
      case "v": return "M" + (x + 3) + " " + (y + 2) + "L" + (x + 9) + " " + (y + 13) + "L" + (x + 15) + " " + (y + 2);
      case "o": return "M" + (x + 2) + " " + (y + 10) + "Q" + (x + 9) + " " + (y + 2) + " " + (x + 16) + " " + (y + 10);
      case "h": return "M" + (x + 9) + " " + (y + 3) + "a4.5 4.5 0 1 0 0.01 0";
      case "/": return L(2, 13, 16, 2);
      case "b": return L(2, 2, 16, 13);
      case "c": return "M" + (x + 1) + " " + (y + 8) + "Q" + (x + 9) + " " + (y + 1) + " " + (x + 17) + " " + (y + 8) + "Q" + (x + 9) + " " + (y + 15) + " " + (x + 1) + " " + (y + 8);
      case "x": return L(4, 3, 14, 12) + L(14, 3, 4, 12);
      case "t": return L(9, 4, 9, 13) + L(4, 4, 14, 4);
      case "a": return L(9, 2, 9, 14) + L(4, 2, 14, 2) + L(6, 9, 12, 6);
      case "r": return "M" + (x + 2) + " " + (y + 14) + "Q" + (x + 27) + " " + (y - 10) + " " + (x + 52) + " " + (y + 14);
    }
    if (m && m[0] === "f") { // un rayo del abanico, todos salen del mismo punto de abajo
      var k = +m[1], cx = x - (k - 3) * 18 + 9, ang = (k - 3) * 0.5;
      return "M" + cx + " " + (y + 14) + "L" + (cx + Math.sin(ang) * 30).toFixed(1) + " " + (y + 14 - Math.cos(ang) * 13).toFixed(1);
    }
    return "";
  }
  function textura(tipo, cols, filas) {
    var w = 18, h = 15, d = "", regla = REGLAS[tipo] || CROCHET[tipo] || REGLAS.jersey;
    for (var r = 0; r < filas; r++) for (var c = 0; c < cols; c++) {
      d += celda(regla(r, c), c * w, (filas - 1 - r) * h);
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
      '<a class="entrada" href="#patrones"><b>Patrones</b><span>' + TODOS.length + ' proyectos de palillos y crochet, por nivel.</span><i>Ver los patrones →</i></a>' +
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

  // Foto ilustrativa del patrón (si existe). Si no carga, se muestra el dibujo del punto.
  var ICONO_LUPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  var BOTON_AMPLIAR = '<button type="button" class="ampliar">' + ICONO_LUPA + "<span>Ampliar</span></button>";

  // Vista grande (zoom) de la foto o de la muestra del punto
  function ampliar(p, que) {
    detener();
    var cont, pt = porId(T[p.tecnica].puntos, p.punto);
    if (que === "foto") cont = '<div class="zoom__marco"><img src="' + esc(p.foto) + '" alt="' + esc(p.titulo) + ', imagen referencial"></div>' +
      '<p class="zoom__pie">' + esc(p.titulo) + ' · Imagen referencial<br><span class="zoom__ayuda">Toque la foto para acercar más. Tóquela otra vez para volver.</span></p>';
    else cont = '<div class="zoom__punto">' + textura(tipoDe(p), 16, 12) + "</div>" +
      '<div class="zoom__pie"><b>' + esc(pt ? pt.nombre : "") + "</b>" + (pt && pt.como ? "<ol>" + pt.como.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ol>" : "") + "</div>";
    var d = document.createElement("div");
    d.className = "zoom";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");
    d.setAttribute("aria-label", que === "foto" ? "Foto ampliada" : "Punto ampliado");
    d.innerHTML = '<div class="zoom__caja"><button type="button" class="zoom__cerrar">✕ Cerrar</button>' + cont + "</div>";
    var antes = document.activeElement;
    function cerrar() {
      d.remove();
      document.removeEventListener("keydown", tecla);
      document.documentElement.classList.remove("con-zoom");
      if (antes) antes.focus();
    }
    function tecla(e) { if (e.key === "Escape") cerrar(); }
    d.addEventListener("click", function (e) {
      if (e.target === d || e.target.closest(".zoom__cerrar")) cerrar();
      else if (e.target.tagName === "IMG") {
        var m = e.target.parentNode, r = e.target.getBoundingClientRect();
        var fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
        m.classList.toggle("grande");
        if (m.classList.contains("grande")) { m.scrollLeft = fx * m.scrollWidth - m.clientWidth / 2; m.scrollTop = fy * m.scrollHeight - m.clientHeight / 2; }
      }
    });
    document.addEventListener("keydown", tecla);
    document.body.appendChild(d);
    document.documentElement.classList.add("con-zoom");
    d.querySelector(".zoom__cerrar").focus();
  }

  function foto(p, clase) {
    return '<figure class="' + clase + '"><img src="' + esc(p.foto) + '" alt="' + esc(p.titulo) + ', imagen referencial" loading="lazy" ' +
      'onerror="this.parentNode.classList.add(\'sin-foto\')"><figcaption>Imagen referencial</figcaption>' +
      (clase.indexOf("ficha") >= 0 ? BOTON_AMPLIAR : "") + "</figure>";
  }
  // Muestra pequeña del punto principal, para saber qué tejido se está siguiendo
  function muestraMini(p) {
    var pt = porId(T[p.tecnica].puntos, p.punto);
    return '<figure class="muestra-mini" data-ampliar="punto">' + textura(tipoDe(p), 9, 9) +
      "<figcaption><small>Punto principal</small>" + esc(pt ? pt.nombre : "") + "</figcaption>" + BOTON_AMPLIAR + "</figure>";
  }
  function tarjeta(p, sinTecnica) {
    return '<a class="tarjeta" href="#patron/' + p.id + '">' + (p.foto ? foto(p, "foto foto--tarjeta") : "") + textura(tipoDe(p), 20, 10) +
      '<div><div class="etiquetas"><span class="etiqueta">' + esc(p.nivel) + "</span>" +
      (sinTecnica ? "" : '<span class="etiqueta etiqueta--tec">' + esc(TECNICAS[p.tecnica].nombre) + "</span>") +
      '<span class="etiqueta etiqueta--precio">' + (p.precio ? pesos(p.precio) : "Gratis") + "</span></div>" +
      "<h3>" + esc(p.titulo) + "</h3><p>" + esc(p.descripcion) + "</p><i>Ver patrón →</i></div></a>";
  }

  // Paso 1: elegir con qué se quiere tejer
  function patrones() {
    return '<div class="marco vista"><h1>Patrones</h1><p class="suave">¿Con qué quiere tejer? Elija una opción para ver los patrones, ordenados del más fácil al más trabajado.</p>' +
      '<div class="tecnicas">' + Object.keys(TECNICAS).map(function (t) {
        var lista = deTecnica(t);
        return '<a class="tecnica" href="#patrones/' + t + '">' + textura(t === "crochet" ? "granny" : "trenza", 16, 7) +
          "<div><b>" + esc(TECNICAS[t].nombre) + "</b><span>" + esc(TECNICAS[t].txt) + "</span>" +
          '<span class="tecnica__n">' + lista.length + " patrones, de principiante a avanzado</span><i>Ver patrones de " + esc(TECNICAS[t].nombre.toLowerCase()) + " →</i></div></a>";
      }).join("") + "</div></div>";
  }

  // Paso 2: patrones de una técnica, agrupados por nivel
  function patronesDe(t) {
    if (!TECNICAS[t] || !T[t]) return null;
    var lista = deTecnica(t), otra = t === "crochet" ? "palillos" : "crochet";
    var html = '<div class="marco vista"><a class="volver" href="#patrones">← Elegir otra técnica</a>' +
      "<h1>Patrones de " + esc(TECNICAS[t].nombre.toLowerCase()) + '</h1><p class="suave">Todos se pueden imprimir y escuchar. Toque un nivel para ir directo.</p>' +
      '<nav class="niveles" aria-label="Niveles">' + NIVELES.map(function (n, i) {
        var k = lista.filter(function (p) { return p.nivel === n[0]; }).length;
        return k ? '<a href="#patrones/' + t + '/nivel-' + i + '">' + esc(n[0]) + " <span>" + k + "</span></a>" : "";
      }).join("") + "</nav>";
    NIVELES.forEach(function (n, i) {
      var del = lista.filter(function (p) { return p.nivel === n[0]; });
      if (!del.length) return;
      html += '<section class="grupo nivel" id="nivel-' + i + '"><h2>' + esc(n[0]) + '</h2><p class="suave">' + esc(n[1]) + "</p>" +
        '<div class="tarjetas">' + del.map(function (p) { return tarjeta(p, true); }).join("") + "</div></section>";
    });
    if (!T[t].lecciones.length) {
      html += '<section class="grupo" id="puntos"><h2>Cómo se hace cada punto</h2><p class="suave">Los puntos que usan estos patrones.</p><div class="muestras">' +
        T[t].puntos.map(function (p) {
          return '<article class="muestra-c">' + textura(p.tipo, 14, 6) + "<div><h3>" + esc(p.nombre) + '</h3><span class="etiqueta">' + esc(p.abrev) + "</span><ol>" +
            p.como.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + '</ol><p class="suave">' + esc(p.nota) + "</p></div></article>";
        }).join("") + "</div></section>" +
        '<section class="grupo"><h2>Abreviaturas</h2><table class="abrev"><tbody>' +
        T[t].abreviaturas.map(function (a) { return "<tr><td>" + esc(a[0]) + "</td><td>" + esc(a[1]) + "</td></tr>"; }).join("") + "</tbody></table></section>";
    }
    html += '<div class="navegar"><span></span><a class="boton" href="#patrones/' + otra + '">Ver patrones de ' + esc(TECNICAS[otra].nombre.toLowerCase()) + " →</a></div>";
    return html + "</div>";
  }

  function patron(id) {
    var p = porId(TODOS, id);
    if (!p) return null;
    var fuente = T[p.tecnica];
    var n = 0;
    var lista = function (xs) { return "<ul>" + xs.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; };
    return '<div class="marco vista"><a class="volver" href="#patrones/' + p.tecnica + '">← Volver a los patrones de ' + esc(TECNICAS[p.tecnica].nombre.toLowerCase()) + "</a>" +
      '<div class="ficha-cabeza"><div><div class="etiquetas"><span class="etiqueta">' + esc(p.nivel) + '</span> <span class="etiqueta etiqueta--tec">' + esc(TECNICAS[p.tecnica].nombre) + '</span> <span class="etiqueta etiqueta--precio">' +
      (p.precio ? pesos(p.precio) : "Gratis") + "</span></div><h1>" + esc(p.titulo) + '</h1><p class="suave">' + esc(p.descripcion) + "</p>" +
      '<div class="acciones"><div class="botones"><button class="boton boton--escuchar" type="button" id="escuchar-todo" aria-pressed="false">' + ICONO_PLAY + " Escuchar el patrón</button>" +
      '<button class="boton" type="button" id="imprimir">Imprimir o guardar en PDF</button></div>' + (p.foto ? muestraMini(p) : "") + "</div></div>" +
      (p.foto ? foto(p, "foto foto--ficha") : "") + textura(tipoDe(p), 18, 12) + "</div>" +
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
      (p.lecciones && p.lecciones.length
        ? '<section class="bloque"><h3>Lecciones que le ayudan</h3><ul>' + p.lecciones.map(function (lid) {
            var l = porId(fuente.lecciones, lid);
            return l ? '<li><a href="#leccion/' + l.id + '">' + esc(l.titulo) + "</a></li>" : "";
          }).join("") + "</ul></section>"
        : '<section class="bloque"><h3>¿No recuerda un punto?</h3><p>Vea paso a paso cómo se hace cada punto de ' + esc(TECNICAS[p.tecnica].nombre.toLowerCase()) +
          '.</p><p><a href="#patrones/' + p.tecnica + '/puntos">Ver cómo se hace cada punto →</a></p></section>') + "</div>" +
      (p.nota ? '<div class="consejo"><b>Importante:</b> ' + esc(p.nota) + "</div>" : "") +
      '<p class="derechos">Diseño y patrón de Chile Tejidos. Para uso personal. Puede vender las prendas que teja con este patrón mencionando a Chile Tejidos.</p></div>';
  }

  function tienda() {
    var venta = TODOS.filter(function (p) { return p.precio > 0; });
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
    else if (h[0] === "patrones") html = h[1] ? patronesDe(h[1]) : patrones();
    else if (h[0] === "tienda") html = tienda();
    else if (h[0] === "leccion") { html = leccion(h[1]); menu = "aprender"; item = porId(D.lecciones, h[1]); }
    else if (h[0] === "patron") { html = patron(h[1]); menu = "patrones"; item = porId(TODOS, h[1]); }
    if (!html) { html = inicio(); menu = "inicio"; }
    vista.innerHTML = html;
    document.querySelectorAll("[data-menu]").forEach(function (a) {
      if (a.dataset.menu === menu) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.title = (item ? (item.titulo + " · ") : (menu === "patrones" && TECNICAS[h[1]] ? "Patrones de " + TECNICAS[h[1]].nombre.toLowerCase() + " · " : "")) + "Chile Tejidos";
    var destino = h[2] && document.getElementById(h[2]);
    if (destino) destino.scrollIntoView(); else window.scrollTo(0, 0);
    vista.focus({ preventScroll: true });

    if (item) conectarLectura(item);
    var chk = vista.querySelector("#aprendida");
    if (chk) chk.addEventListener("change", function () {
      var hechas = leer(CLAVE, []), k = hechas.indexOf(item.id);
      if (chk.checked && k < 0) hechas.push(item.id);
      if (!chk.checked && k >= 0) hechas.splice(k, 1);
      guardar(CLAVE, hechas);
    });
    if (h[0] === "patron" && item) {
      vista.querySelectorAll(".foto--ficha, .muestra-mini").forEach(function (f) {
        f.addEventListener("click", function () { ampliar(item, f.classList.contains("muestra-mini") ? "punto" : "foto"); });
      });
    }
    var imp = vista.querySelector("#imprimir");
    if (imp) imp.addEventListener("click", function () { window.print(); });
  }
  window.addEventListener("hashchange", mostrar);
  mostrar();

  document.getElementById("fuentes").innerHTML = "Referencias: " +
    D.fuentes.concat(T.crochet ? T.crochet.fuentes : []).map(function (f) { return '<a href="' + esc(f[1]) + '" target="_blank" rel="noopener">' + esc(f[0]) + "</a>"; }).join("");
})();
