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
  function claseNivel(n) { for (var i = 0; i < NIVELES.length; i++) if (NIVELES[i][0] === n) return " nivel-" + i; return ""; }
  // Todos los patrones juntos, cada uno sabe de qué técnica es.
  var TODOS = [];
  Object.keys(TECNICAS).forEach(function (t) {
    if (!T[t]) return;
    T[t].patrones.forEach(function (p) { p.tecnica = t; TODOS.push(p); });
  });
  // Modo de prueba de la tienda: algunos patrones aparecen con precio para probar.
  var CFG = window.TIENDA_CONFIG || {};
  var C = window.CUENTA;
  if (C && C.modo === "prueba" && CFG.preciosDePrueba) {
    TODOS.forEach(function (p) { if (CFG.preciosDePrueba[p.id]) p.precio = CFG.preciosDePrueba[p.id]; });
  }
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

  var ICONO_PAUSA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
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
  // Portada: fotos que cambian cada 4 segundos (vitrina) y un patrón destacado por nivel
  var VITRINA = ["manta-trenzas", "gorro-trenzas", "manta-ondas", "osito", "sueter-raglan", "bufanda"];
  var DESTACADOS = ["pano", "bolsa-malla", "gorro-trenzas", "osito"];
  var relojVitrina = null;
  function moverVitrina() {
    clearInterval(relojVitrina); relojVitrina = null;
    var v = vista.querySelector(".vitrina");
    if (!v) return;
    var pausa = v.querySelector("#pausa-fotos"), k = 0, quieta = leer("tejidos:quieto", false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { v.querySelector(".vitrina__control").hidden = true; return; }
    function pintarPausa() {
      v.classList.toggle("quieta", quieta);
      pausa.innerHTML = quieta ? ICONO_PLAY : ICONO_PAUSA;
      pausa.title = quieta ? "Seguir con las fotos" : "Detener las fotos";
      pausa.setAttribute("aria-label", pausa.title);
    }
    pintarPausa();
    pausa.addEventListener("click", function () { quieta = !quieta; guardar("tejidos:quieto", quieta); pintarPausa(); });
    relojVitrina = setInterval(function () {
      var fs = v.querySelectorAll(".vitrina__fotos figure"), ps = v.querySelectorAll(".vitrina__puntos i"), ns = v.querySelectorAll(".vitrina__nombre span");
      if (!fs.length || !document.body.contains(v)) { clearInterval(relojVitrina); return; }
      if (quieta) return;
      fs.forEach(function (f) { f.classList.remove("sale"); });
      fs[k].classList.add("sale"); fs[k].classList.remove("ver"); ps[k].classList.remove("on"); ns[k].classList.remove("on");
      k = (k + 1) % fs.length;
      fs[k].classList.add("ver"); ps[k].classList.add("on"); ns[k].classList.add("on");
    }, 4000);
  }
  function entrada(id, txt, href, boton, color) {
    var p = porId(TODOS, id);
    return '<div class="entrada">' + (p ? '<img src="' + esc(p.foto) + '" alt="" loading="lazy">' : "") + "<p>" + txt + "</p>" +
      '<a class="boton boton--' + color + '" href="' + href + '">' + boton + "</a></div>";
  }
  function inicio() {
    var fotos = VITRINA.map(function (id) { return porId(TODOS, id); }).filter(Boolean);
    return '<section class="vitrina" aria-label="Portada">' +
      '<div class="vitrina__fotos">' + fotos.map(function (p, i) {
        return '<figure class="' + (i === 0 ? "ver" : "") + '"><img src="' + esc(p.foto) + '" alt="' + esc(p.titulo) + ', imagen referencial"' + (i ? ' loading="lazy"' : "") + "></figure>";
      }).join("") +
      '<div class="vitrina__pie"><div class="vitrina__nombre">' + fotos.map(function (p, i) { return '<span class="' + (i === 0 ? "on" : "") + '">' + esc(p.titulo.replace(" desde el Cuello", "")) + " · Imagen referencial</span>"; }).join("") + "</div>" +
      '<div class="vitrina__control"><span class="vitrina__puntos" aria-hidden="true">' + fotos.map(function (p, i) { return '<i class="' + (i === 0 ? "on" : "") + '"></i>'; }).join("") + "</span>" +
      '<button type="button" id="pausa-fotos" aria-label="Detener las fotos">' + ICONO_PAUSA + "</button></div></div></div>" +
      '<div class="vitrina__caja"><h1>Aprender a tejer, con calma y paso a paso.</h1>' +
      "<p>Palillos y crochet, con letra grande y para escuchar.</p>" +
      '<div class="botones"><a class="boton boton--lleno boton--grande" href="#aprender">Empezar a aprender</a><button class="boton boton--escuchar boton--grande" type="button" id="escuchar-inicio" aria-pressed="false">' + ICONO_PLAY + ' Escuchar</button></div></div>' +
      '</section><div class="marco vista vista--inicio">' +
      '<h2>¿Por dónde quiere empezar?</h2><div class="entradas">' +
      entrada("cuadrado-abuela", "Lecciones de palillos y crochet, paso a paso.", "#aprender", "Ir a aprender", "azul") +
      entrada("manta-ondas", TODOS.length + " proyectos de palillos y crochet, por nivel.", "#patrones", "Ver patrones", "mostaza") +
      entrada("osito", "Diseños propios para comprar.", "#tienda", "Ir a la tienda", "burdeo") +
      "</div>" +
      '<div class="sec-titulo"><h2>Un proyecto para cada nivel</h2><a href="#patrones">Ver todos los patrones →</a></div>' +
      '<div class="destacados">' + DESTACADOS.map(function (id) {
        var p = porId(TODOS, id);
        return p ? '<a class="destacado" href="#patron/' + esc(p.id) + '"><span class="destacado__foto"><img src="' + esc(p.foto) + '" alt="" loading="lazy"><small>Imagen referencial</small></span>' +
          '<span class="destacado__tx"><span class="etiqueta etiqueta--nivel' + claseNivel(p.nivel) + '">' + esc(p.nivel) + "</span><b>" + esc(p.titulo) + "</b><em>" + esc(TECNICAS[p.tecnica].nombre) + "</em></span></a>" : "";
      }).join("") + "</div>" +
      '<div class="ayuda">' + ICONO_OIDO + "<p><strong>¿Le cuesta leer?</strong> En cada lección y patrón encontrará el botón verde <strong>Escuchar</strong>. También puede agrandar la letra arriba, en <strong>Letra</strong>.</p></div>" +
      "</div>";
  }

  // Caluga de cada punto básico: cuántos puntos urdir (palillos) o su abreviatura (crochet).
  // El color dice el tipo de cantidad: cualquiera, par, impar o múltiplo.
  function calugaPunto(p) {
    var m = p.multiplo || "", clase = !m ? "abrev" : /^Cualquier/.test(m) ? "libre" : /impar/.test(m) ? "impar" : /par de/.test(m) ? "par" : "multiplo";
    if (!m && !p.abrev) return "";
    return '<p class="caluga-punto caluga-punto--' + clase + '"><svg viewBox="0 0 24 24" aria-hidden="true">' +
      (m ? '<path d="M3 20 19 5M21 20 5 5"/><circle cx="19.6" cy="4.4" r="1.6"/><circle cx="4.4" cy="4.4" r="1.6"/>' : '<path d="M5 20 16 8.5c1.6-1.7 1.2-4-.5-4.7-1.8-.7-3.6.8-3.2 2.6"/>') +
      "</svg><span><small>" + (m ? "Para urdir" : "Abreviatura") + "</small> <b>" + esc(m || p.abrev) + "</b></span></p>";
  }
  function aprender(t) {
    t = t === "crochet" ? "crochet" : "palillos";
    var F = T[t], hechas = leer(CLAVE, []);
    function sub(p) { return p.multiplo || (p.abrev ? "Abreviatura: " + p.abrev : ""); }
    var html = '<div class="marco vista"><div class="cabeza-aprender"><h1>Aprender a tejer</h1>' +
      '<div class="atajos"><button type="button" class="boton atajo" id="ver-abrev" data-tec="' + t + '"><span aria-hidden="true">Ab</span> Abreviaturas</button>' +
      '<details class="menu-puntos"><summary class="boton atajo"><span aria-hidden="true">✦</span> Puntos básicos <i aria-hidden="true">▾</i></summary>' +
      '<nav class="menu-puntos__lista" aria-label="Ir a un punto básico"><p class="menu-puntos__titulo">Puntos de ' + esc(TECNICAS[t].nombre.toLowerCase()) + "</p>" +
      F.puntos.map(function (p) {
        return '<button type="button" data-punto="punto-' + esc(p.id) + '"><span class="menu-puntos__muestra">' + textura(p.tipo, 5, 3) + "</span>" +
          "<span><b>" + esc(p.nombre) + "</b><small>" + esc(sub(p)) + "</small></span></button>";
      }).join("") +
      '<button type="button" class="menu-puntos__todos" data-punto="puntos-basicos">Ver todos los puntos ↓</button></nav></details></div></div>' +
      '<nav class="tecnica-tabs" aria-label="Técnica">' + ["palillos", "crochet"].map(function (k) {
        return '<a href="#aprender' + (k === "crochet" ? "/crochet" : "") + '"' + (k === t ? ' aria-current="page"' : "") + ">" + esc(TECNICAS[k].nombre) + "</a>";
      }).join("") + "</nav>" +
      '<p class="suave">' + (F.lecciones.length
        ? "Empiece por el peldaño 1 y siga en orden. Cada lección tiene pocos pasos y se puede escuchar."
        : "Los puntos básicos del crochet, uno por uno. Con ellos se tejen todos los patrones de crochet de la página.") + "</p>" + (F.lecciones.length ? ESCALERA.avance(F.lecciones, hechas) : "");
    html += ESCALERA.peldanos(F.lecciones, hechas);
    html += '<section class="grupo puntos-basicos" id="puntos-basicos"><h2>Los puntos básicos' + (t === "crochet" ? " del crochet" : "") + '</h2><p class="suave">' +
      (t === "crochet" ? "Cómo se hace cada punto y cómo se ve." : "Así se ve cada tejido por el lado derecho.") + '</p><div class="muestras">' +
      F.puntos.map(function (p) {
        return '<article class="muestra-c" id="punto-' + esc(p.id) + '">' + textura(p.tipo, 14, 8) + "<div><h3>" + esc(p.nombre) + '</h3>' + calugaPunto(p) + "<ol>" +
          p.como.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + '</ol><p class="suave">' + esc(p.nota) + "</p></div></article>";
      }).join("") + "</div></section>";
    if (t === "crochet") html += '<div class="navegar"><span></span><a class="boton" href="#patrones/crochet">Ver patrones de crochet →</a></div>';
    // Las abreviaturas no van al final: se ven en el resumen del botón "Abreviaturas".
    return html + "</div>";
  }


  // Busca una lección en palillos o en crochet
  function tecnicaDeLeccion(id) {
    for (var k in TECNICAS) if (T[k] && porId(T[k].lecciones, id)) return k;
    return null;
  }
  function leccion(id) {
    var tec = tecnicaDeLeccion(id);
    if (!tec) return null;
    var LL = T[tec].lecciones, i = -1;
    LL.forEach(function (l, k) { if (l.id === id) i = k; });
    var l = LL[i], ant = LL[i - 1], sig = LL[i + 1];
    var hecha = leer(CLAVE, []).indexOf(l.id) >= 0;
    var volver = tec === "crochet" ? "#aprender/crochet" : "#aprender";
    return '<div class="marco vista"><a class="volver" href="' + volver + '">← Volver a las lecciones de ' + esc(TECNICAS[tec].nombre.toLowerCase()) + "</a>" +
      '<p class="suave">' + esc(TECNICAS[tec].nombre) + " · Lección " + (i + 1) + " de " + LL.length + " · " + esc(l.grupo) + "</p>" +
      "<h1>" + esc(l.titulo) + '</h1><p class="suave">' + esc(l.resumen) + "</p>" +
      '<div class="botones"><button class="boton boton--escuchar" type="button" id="escuchar-todo" aria-pressed="false">' + ICONO_PLAY + " Escuchar la lección</button></div>" +
      '<ol class="pasos">' + l.pasos.map(function (p, k) {
        return '<li class="paso"><div><p>' + esc(p) + '</p><button class="mini" type="button" data-paso="' + k + '" aria-pressed="false">' + ICONO_PLAY + " Escuchar este paso</button></div></li>";
      }).join("") + "</ol>" +
      '<div class="consejo"><b>Consejo:</b> ' + esc(l.consejo) + "</div>" +
      '<label class="check"><input type="checkbox" id="aprendida"' + (hecha ? " checked" : "") + "> Ya aprendí esta lección</label>" +
      '<div class="navegar">' + (ant ? '<a class="boton" href="#leccion/' + ant.id + '">← Anterior</a>' : "<span></span>") +
      (sig ? '<a class="boton boton--lleno" href="#leccion/' + sig.id + '">Siguiente: ' + esc(sig.titulo) + " →</a>" : '<a class="boton boton--lleno" href="#patrones/' + tec + '">Ir a los patrones de ' + esc(TECNICAS[tec].nombre.toLowerCase()) + " →</a>") +
      "</div></div>";
  }

  // Foto ilustrativa del patrón (si existe). Si no carga, se muestra el dibujo del punto.
  var ICONO_LUPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  var BOTON_AMPLIAR = '<button type="button" class="ampliar">' + ICONO_LUPA + "<span>Ampliar</span></button>";

  // Resumen de abreviaturas (ventana sobre la página de Aprender)
  function resumenAbrev(t) {
    t = t === "crochet" ? "crochet" : "palillos";
    detener();
    var d = document.createElement("div");
    d.className = "zoom";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");
    d.setAttribute("aria-label", "Resumen de abreviaturas");
    d.innerHTML = '<div class="zoom__caja zoom__caja--texto"><button type="button" class="zoom__cerrar">✕ Cerrar</button>' +
      '<h2>Abreviaturas</h2><p class="suave">Las que más aparecen en los patrones de ' + esc(TECNICAS[t].nombre.toLowerCase()) + '.</p><dl class="abrev-resumen">' +
      T[t].abreviaturas.map(function (a) { return "<div><dt>" + esc(a[0]) + "</dt><dd>" + esc(a[1]) + "</dd></div>"; }).join("") + "</dl></div>";
    var antes = document.activeElement;
    function cerrar() {
      d.remove();
      document.removeEventListener("keydown", tecla);
      document.documentElement.classList.remove("con-zoom");
      if (antes) antes.focus();
    }
    function tecla(e) { if (e.key === "Escape") cerrar(); }
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".zoom__cerrar")) cerrar(); });
    document.addEventListener("keydown", tecla);
    document.body.appendChild(d);
    document.documentElement.classList.add("con-zoom");
    d.querySelector(".zoom__cerrar").focus();
  }
  function conectarAtajos() {
    var ab = vista.querySelector("#ver-abrev");
    if (ab) ab.addEventListener("click", function () { resumenAbrev(ab.dataset.tec); });
    var menu = vista.querySelector(".menu-puntos");
    if (!menu) return;
    function fuera(e) { if (!menu.contains(e.target)) menu.open = false; }
    function esc2(e) { if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); } }
    document.addEventListener("click", fuera);
    document.addEventListener("keydown", esc2);
    window.addEventListener("hashchange", function quitar() {
      document.removeEventListener("click", fuera); document.removeEventListener("keydown", esc2);
      window.removeEventListener("hashchange", quitar);
    });
    menu.querySelectorAll("[data-punto]").forEach(function (b) {
      b.addEventListener("click", function () {
        var el = document.getElementById(b.dataset.punto);
        menu.open = false;
        if (!el) return;
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        el.classList.remove("resaltado"); void el.offsetWidth; el.classList.add("resaltado");
      });
    });
  }

  // Vista grande (zoom) de la foto o de la muestra del punto
  function ampliar(p, que) {
    detener();
    var cont, pt = porId(T[p.tecnica].puntos, p.punto);
    if (que === "foto") cont = '<div class="zoom__marco"><img src="' + esc(window.COLORES.fotoActual(vista, p)) + '" alt="' + esc(p.titulo) + ', imagen referencial"></div>' +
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
  function etiquetaPrecio(p) {
    if (p.precio && C.tiene(p.id)) return '<span class="etiqueta etiqueta--comprado">✓ Comprado</span>';
    return '<span class="etiqueta etiqueta--precio">' + (p.precio ? pesos(p.precio) : "Gratis") + "</span>";
  }
  function bloqueado(p) { return p.precio > 0 && !C.tiene(p.id); }
  function tarjeta(p, sinTecnica) {
    return '<a class="tarjeta" href="#patron/' + p.id + '">' + (p.foto ? foto(p, "foto foto--tarjeta") : "") + textura(tipoDe(p), 20, 10) +
      '<div><div class="etiquetas"><span class="etiqueta etiqueta--nivel' + claseNivel(p.nivel) + '">' + esc(p.nivel) + "</span>" +
      (sinTecnica ? "" : '<span class="etiqueta etiqueta--tec">' + esc(TECNICAS[p.tecnica].nombre) + "</span>") +
      etiquetaPrecio(p) + "</div>" +
      "<h3>" + esc(p.titulo) + "</h3><p>" + esc(p.descripcion) + "</p><i>" + (p.precio && !C.tiene(p.id) ? "Ver detalles y comprar →" : "Ver patrón →") + "</i></div></a>";
  }

  // Tejidos de colores del menú de patrones. Los colores son variables CSS
  // (--h1 a --h5), así al tocar un ovillo cambia todo el tejido, corrida por corrida.
  var OVILLOS = [
    { nombre: "Burdeo", h: ["#7b2d3a", "#f5e8d6", "#dba640", "#7d9270", "#c96a72"] },
    { nombre: "Mar", h: ["#2c5878", "#f1efe2", "#e3b34f", "#74a9bd", "#d67f66"] },
    { nombre: "Bosque", h: ["#466043", "#f4ead3", "#cf8a45", "#a3b780", "#a5404a"] },
    { nombre: "Atardecer", h: ["#b9553a", "#fbedd6", "#e6ae45", "#587f8d", "#d98a8f"] },
  ];
  var OVILLO_INICIAL = { palillos: 0, crochet: 1 };
  function hilos(o) { return o.h.map(function (c, i) { return "--h" + (i + 1) + ":" + c; }).join(";"); }

  // Palillos: jacquard de flores, un punto por letra (1 a 5 = color del hilo)
  var JACQUARD = [
    "111111111111", "121212121212", "111111111111", "333333333333",
    "222222522222", "422225552222", "442255355224", "422553335522",
    "442255355224", "422225552222", "222222522222", "333333333333",
    "111111111111", "121212121212",
  ];
  function tejidoPalillos() {
    var W = 19, H = 14.6, COLS = 27, Y = 36, s = "", r, c;
    for (r = 0; r < JACQUARD.length; r++) {
      s += '<g style="--r:' + r + '">';
      for (c = 0; c < COLS; c++) s += '<use href="#punto-v" class="h' + JACQUARD[r][(c + 5) % 12] + '" x="' + (c * W - 1.5).toFixed(1) + '" y="' + (Y + r * H).toFixed(1) + '"/>';
      s += "</g>";
    }
    var lazadas = "";
    for (c = 0; c < COLS; c++) lazadas += '<use href="#lazada" class="h1" x="' + (c * W - 1.5).toFixed(1) + '" y="8"/>';
    var lado = "M1.4 1C.8-3.4 5.2-3.8 6.4-.4L9.3 9.6C9.9 13.6 8.8 16.8 7.4 15.8 4 13 1.9 7 1.4 1Z", luz = "M3.6.6C4.4 5 5.8 9 7.6 12.4";
    return '<svg viewBox="0 0 510 240" aria-hidden="true" focusable="false"><defs>' +
      '<g id="punto-v"><g id="punto-medio"><path d="' + lado + '" stroke="#1b0f0c" stroke-opacity=".32" stroke-width=".9"/><path d="' + luz + '" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="1.5" stroke-linecap="round"/></g>' +
      '<use href="#punto-medio" transform="translate(19) scale(-1 1)"/></g>' +
      '<g id="lazada"><path d="M4.4 27C2.6 14 4.8 2 9.5 2S16.4 14 14.6 27Q12.6 29 10.8 27C12 16 11.4 7.6 9.5 7.6S7 16 8.2 27Q6.4 29 4.4 27Z" stroke="#1b0f0c" stroke-opacity=".35" stroke-width=".9"/><path d="M6 22C5 12 6.6 5 9.4 4.6" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.3" stroke-linecap="round"/></g>' +
      '<linearGradient id="madera" x2="0" y2="1"><stop stop-color="#f0d3a2"/><stop offset=".45" stop-color="#d3a566"/><stop offset="1" stop-color="#8f6330"/></linearGradient></defs>' +
      '<rect class="h1" y="34" width="510" height="206"/><rect y="34" width="510" height="206" fill="#000" fill-opacity=".28"/>' + s +
      '<path d="M-4 15H484L506 21 484 27H-4Z" fill="url(#madera)"/><path d="M0 18.4H484" stroke="#fff" stroke-opacity=".45" stroke-width="1.4"/><g style="--r:0">' + lazadas + "</g></svg>";
  }

  // Crochet: cuadrados de la abuela, cuatro vueltas de tres varetas
  function cuadroAbuela() {
    var v = [], n, lado, i, k;
    for (n = 1; n <= 4; n++) {
      var d = "", U = 12.4;
      for (lado = 0; lado < 4; lado++) for (i = 0; i < n; i++) for (k = -1; k <= 1; k++) {
        var x = -U * n + 2 * U * (i + 0.5) + k * 7, x0 = n === 1 ? x * 0.35 : -U * n + 2 * U * (i + 0.5) + k * 5.2;
        x0 = n === 1 ? x0 : x0 * (n - 1) / n;
        var y = -U * n + 3, y0 = -U * (n - 1) - 1.5;
        var pts = [[x0, y0], [x, y]].map(function (q) {
          var a = q[0], b = q[1], t;
          for (var g = 0; g < lado; g++) { t = a; a = -b; b = t; }
          return a.toFixed(1) + " " + b.toFixed(1);
        });
        d += "M" + pts[0] + "L" + pts[1];
      }
      v.push(d);
    }
    return v;
  }
  function tejidoCrochet() {
    var v = cuadroAbuela(), s = "", f, c, n;
    var COL = [[3, 5, 1], [5, 3, 4], [2, 4, 5], [3, 1, 4], [5, 2, 1], [2, 1, 3], [3, 4, 1], [5, 1, 3], [3, 5, 4], [2, 3, 5]];
    for (f = 0; f < 2; f++) for (c = 0; c < 5; c++) {
      var q = COL[f * 5 + c];
      s += '<g transform="translate(' + (51 + c * 102) + " " + (87 + f * 102) + ')"><g class="cuadro" style="--r:' + (f * 3 + c) + '"><rect class="h2" x="-51" y="-51" width="102" height="102"/><rect x="-51" y="-51" width="102" height="102" fill="#4a2c1c" fill-opacity=".42"/>';
      for (n = 3; n >= 0; n--) s += '<g><use href="#vuelta-' + n + '" stroke="#1b0f0c" stroke-opacity=".38" stroke-width="7.6"/><use href="#vuelta-' + n + '" class="t' + (n === 3 ? 2 : q[n]) + '" stroke-width="6.2"/><use href="#vuelta-' + n + '" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-dasharray="2.4 2.6"/></g>';
      s += '<circle class="h' + (q[0] === 3 ? 2 : 3) + '" r="4.6" stroke="#1b0f0c" stroke-opacity=".35"/></g></g>';
    }
    return '<svg viewBox="0 0 510 240" aria-hidden="true" focusable="false"><defs>' +
      v.map(function (d, i) { return '<path id="vuelta-' + i + '" d="' + d + '" fill="none" stroke-linecap="round"/>'; }).join("") +
      '<linearGradient id="metal" x2="0" y2="1"><stop stop-color="#fdf3dc"/><stop offset=".45" stop-color="#d9b36a"/><stop offset="1" stop-color="#8a6426"/></linearGradient></defs>' + s +
      '<path d="M510 11H60C48 11 44 8 32 8 18 8 10 13 10 19 10 22 13 23.5 16 22 20 20 25 19 30 22 38 27 48 27 60 27H510Z" fill="url(#metal)" stroke="#7a5820" stroke-opacity=".5"/><path d="M62 15H510" stroke="#fff" stroke-opacity=".6" stroke-width="1.6"/>' +
      '<g fill="none" stroke-linecap="round"><path d="M92 38C80 28 82 5 90 5S102 24 94 38M112 38C100 28 102 5 110 5S122 24 114 38" stroke="#1b0f0c" stroke-opacity=".35" stroke-width="7.4"/><path class="t1" d="M92 38C80 28 82 5 90 5S102 24 94 38M112 38C100 28 102 5 110 5S122 24 114 38" stroke-width="6"/></g></svg>';
  }
  function ovillo(o, i, elegido) {
    return '<button type="button" class="ovillo" data-ovillo="' + i + '" style="' + hilos(o) + '" aria-pressed="' + elegido + '" aria-label="Colores ' + esc(o.nombre.toLowerCase()) + '" title="' + esc(o.nombre) + '">' +
      '<svg viewBox="2 2 44 44" aria-hidden="true"><circle class="h1" cx="24" cy="24" r="20"/><g fill="none" stroke-width="2.6" stroke-linecap="round"><path class="t2" d="M7 19C16 11 28 8 37 11"/><path class="t3" d="M5 26C16 16 31 13 42 17"/><path class="t4" d="M8 35C13 29 19 25 25 23"/><path class="t5" d="M28 21C26 29 28 37 33 42M34 19C32 27 34 34 39 38"/></g></svg></button>';
  }
  function conectarOvillos() {
    vista.querySelectorAll(".telar").forEach(function (t) {
      t.querySelectorAll("[data-ovillo]").forEach(function (b) {
        b.addEventListener("click", function () {
          OVILLOS[+b.dataset.ovillo].h.forEach(function (c, i) { t.style.setProperty("--h" + (i + 1), c); });
          t.querySelectorAll("[data-ovillo]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        });
      });
    });
  }

  // Paso 1: elegir con qué se quiere tejer
  function patrones() {
    return '<div class="marco vista"><h1>Patrones</h1><p class="suave">¿Con qué quiere tejer? Elija una opción para ver los patrones, ordenados del más fácil al más trabajado.</p>' +
      '<div class="tecnicas">' + Object.keys(TECNICAS).map(function (t) {
        var n = deTecnica(t).length, nombre = esc(TECNICAS[t].nombre), ir = "#patrones/" + t;
        return '<article class="telar" style="' + hilos(OVILLOS[OVILLO_INICIAL[t]]) + '">' +
          '<a class="telar__tejido" href="' + ir + '" tabindex="-1" aria-hidden="true">' + (t === "crochet" ? tejidoCrochet() : tejidoPalillos()) + "</a>" +
          '<div class="telar__colores" role="group" aria-label="Colores del dibujo de ' + nombre.toLowerCase() + '"><span>Pruebe otros colores</span><div class="ovillos">' + OVILLOS.map(function (o, i) { return ovillo(o, i, OVILLO_INICIAL[t] === i); }).join("") + "</div></div>" +
          '<a class="telar__texto" href="' + ir + '"><b>' + nombre + "</b><span>" + esc(TECNICAS[t].txt) + "</span>" +
          '<span class="telar__n">' + n + ' patrones, de principiante a avanzado</span><span class="boton boton--' + (t === "crochet" ? "azul" : "burdeo") + '">Ver patrones de ' + nombre.toLowerCase() + "</span></a></article>";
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
        return k ? '<a class="nivel-' + i + '" href="#patrones/' + t + '/nivel-' + i + '">' + esc(n[0]) + " <span>" + k + "</span></a>" : "";
      }).join("") + "</nav>";
    NIVELES.forEach(function (n, i) {
      var del = lista.filter(function (p) { return p.nivel === n[0]; });
      if (!del.length) return;
      html += '<section class="grupo nivel" id="nivel-' + i + '"><h2>' + esc(n[0]) + '</h2><p class="suave">' + esc(n[1]) + "</p>" +
        '<div class="tarjetas">' + del.map(function (p) { return tarjeta(p, true); }).join("") + "</div></section>";
    });
    html += '<section class="grupo aprender-aviso" id="puntos"><div><h2>¿No recuerda un punto o una abreviatura?</h2><p class="suave">' +
      "Los puntos básicos y las abreviaturas de " + esc(TECNICAS[t].nombre.toLowerCase()) + ' están en Aprender.</p></div>' +
      '<a class="boton" href="#aprender/' + t + '/puntos-basicos">Ir a Aprender ' + esc(TECNICAS[t].nombre.toLowerCase()) + " →</a></section>";
    html += '<div class="navegar"><span></span><a class="boton" href="#patrones/' + otra + '">Ver patrones de ' + esc(TECNICAS[otra].nombre.toLowerCase()) + " →</a></div>";
    return html + "</div>";
  }

  function patron(id) {
    var p = porId(TODOS, id);
    if (!p) return null;
    var fuente = T[p.tecnica];
    var n = 0;
    var lista = function (xs) { return "<ul>" + (xs || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; };
    var cerrado = bloqueado(p), comprado = p.precio > 0 && !cerrado;
    var desde = sessionStorage.getItem("tejidos:desde");
    var volver = desde === "tienda" ? '<a class="volver" href="#tienda">← Volver a la tienda</a>'
      : desde === "mis-patrones" ? '<a class="volver" href="#mis-patrones">← Volver a Mis patrones</a>' : null;
    var acciones = cerrado
      ? '<a class="boton boton--lleno boton--grande" href="#comprar/' + p.id + '">Comprar este patrón · ' + pesos(p.precio) + "</a>"
      : '<button class="boton boton--escuchar" type="button" id="escuchar-todo" aria-pressed="false">' + ICONO_PLAY + " Escuchar el patrón</button>" +
        '<button class="boton" type="button" id="imprimir">Imprimir o guardar en PDF</button>';
    var cabeza = '<div class="marco vista">' + (volver || '<a class="volver" href="#patrones/' + p.tecnica + '">← Volver a los patrones de ' + esc(TECNICAS[p.tecnica].nombre.toLowerCase()) + "</a>") +
      '<div class="ficha-cabeza"><div><div class="etiquetas"><span class="etiqueta etiqueta--nivel' + claseNivel(p.nivel) + '">' + esc(p.nivel) + '</span> <span class="etiqueta etiqueta--tec">' + esc(TECNICAS[p.tecnica].nombre) + "</span> " +
      etiquetaPrecio(p) + "</div><h1>" + esc(p.titulo) + '</h1><p class="suave">' + esc(p.descripcion) + "</p>" +
      '<div class="acciones"><div class="botones">' + acciones + "</div>" + (p.foto ? muestraMini(p) : "") + "</div></div>" +
      '<div class="ficha-foto">' + (p.foto ? foto(p, "foto foto--ficha") : "") + textura(tipoDe(p), 18, 12) + window.COLORES.panel(p, ovillo) + "</div></div>" +
      '<div class="ficha"><section><h3>Materiales</h3>' + lista(p.materiales) + "</section>" +
      "<section><h3>Tamaño</h3><p>" + esc(p.tamano) + "</p></section>" +
      "<section><h3>Muestra</h3><p>" + esc(p.muestra) + "</p></section></div>";
    if (cerrado) {
      return cabeza + '<div class="compra">' + '<div><h2>Este es un diseño exclusivo de Chile Tejidos</h2>' +
        "<p>Al comprarlo recibe el patrón completo: " + ((p.partes && p.partes.length) || "todas sus") + " partes, " +
        (p.partes ? p.partes.reduce(function (a, x) { return a + x.pasos.length; }, 0) + " pasos explicados, " : "") +
        "medidas finales, botón para escucharlo y opción de imprimirlo.</p>" +
        "<p>Queda guardado para siempre en <b>Mis patrones</b>.</p></div>" +
        '<div class="compra__precio"><span>Precio</span><b>' + pesos(p.precio) + '</b><a class="boton boton--lleno boton--grande" href="#comprar/' + p.id + '">Comprar este patrón</a></div></div>' +
        '<p class="derechos">Diseño y patrón de Chile Tejidos.</p></div>';
    }
    if (!p.partes) {
      return cabeza + '<div class="vacio" id="cargando-patron"><h2>Abriendo su patrón…</h2><p>Un momento, por favor.</p></div></div>';
    }
    return cabeza + (comprado ? '<div class="consejo consejo--ok"><b>✓ Este patrón es suyo.</b> También lo encuentra siempre en <a href="#mis-patrones">Mis patrones</a>.</div>' : "") +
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
          }).join("") + '</ul><p><a href="#aprender/' + p.tecnica + '/puntos-basicos">Ver los puntos básicos →</a></p></section>'
        : '<section class="bloque"><h3>¿No recuerda un punto?</h3><p>Vea paso a paso cómo se hace cada punto de ' + esc(TECNICAS[p.tecnica].nombre.toLowerCase()) +
          '.</p><p><a href="#aprender/' + p.tecnica + '/puntos-basicos">Ver cómo se hace cada punto →</a></p></section>') + "</div>" +
      (p.nota ? '<div class="consejo"><b>Importante:</b> ' + esc(p.nota) + "</div>" : "") +
      '<p class="derechos">Diseño y patrón de Chile Tejidos. Para uso personal. Puede vender las prendas que teja con este patrón mencionando a Chile Tejidos.</p></div>';
  }

  // ---------------------------------------------------------- tienda y cuentas
  var AVISO_PRUEBA = C.modo === "prueba"
    ? '<div class="aviso-prueba" role="note"><b>Tienda en modo de prueba.</b> No se cobra dinero: el pago es simulado.</div>' : "";

  function tienda() {
    var venta = TODOS.filter(function (p) { return p.precio > 0; });
    var u = C.usuario();
    var html = '<div class="marco vista">' + AVISO_PRUEBA + '<h1>Tienda</h1><p class="suave">Diseños propios de Chile Tejidos, con instrucciones completas para imprimir y escuchar.</p>' +
      (u ? '<p class="saludo">Hola, ' + esc(u.nombre) + '. Sus compras están en <a href="#mis-patrones">Mis patrones</a>.</p>'
         : '<p class="saludo">¿Ya compró antes? <a href="#entrar">Entre a su cuenta</a> para ver sus patrones.</p>');
    if (venta.length) html += '<div class="tarjetas">' + venta.map(function (p) { return tarjeta(p); }).join("") + "</div>";
    else html += '<div class="vacio"><h2>Muy pronto, nuevos diseños</h2><p>Estamos preparando los primeros diseños exclusivos. Mientras tanto, puede tejer gratis los patrones de práctica.</p>' +
      '<a class="boton boton--lleno" href="#patrones">Ver patrones gratis</a></div>';
    html += '<h2 class="titulo-pasos">Cómo comprar</h2><div class="pasos-tienda"><div><b>1. Elija</b>Cada diseño muestra materiales, talla y nivel antes de comprar.</div>' +
      "<div><b>2. Cree su cuenta</b>Solo su nombre, su correo y una contraseña.</div>" +
      "<div><b>3. Pague con Webpay</b>Con tarjeta de débito o crédito.</div>" +
      "<div><b>4. Teja y escuche</b>El patrón queda guardado en Mis patrones.</div></div></div>";
    return html;
  }

  // Formularios de cuenta. `motivo` es un texto opcional arriba del formulario.
  function campo(id, etiqueta, tipo, auto, ayuda) {
    return '<div class="campo"><label for="' + id + '">' + etiqueta + "</label>" +
      (ayuda ? '<span class="campo__ayuda" id="' + id + '-ayuda">' + ayuda + "</span>" : "") +
      '<div class="campo__fila"><input id="' + id + '" name="' + id + '" type="' + tipo + '" autocomplete="' + auto + '"' +
      (tipo === "email" ? ' inputmode="email" autocapitalize="none" spellcheck="false"' : "") +
      (ayuda ? ' aria-describedby="' + id + '-ayuda"' : "") + " required>" +
      (tipo === "password" ? '<button type="button" class="ver-clave" aria-label="Mostrar la contraseña" aria-pressed="false">Mostrar</button>' : "") +
      "</div></div>";
  }
  function formEntrar(motivo) {
    return '<div class="marco vista vista--angosta">' + AVISO_PRUEBA + "<h1>Entrar a mi cuenta</h1>" +
      (motivo ? '<p class="motivo">' + motivo + "</p>" : "") +
      '<form class="formulario" id="form-entrar" novalidate>' +
      campo("correo", "Su correo", "email", "email") +
      campo("clave", "Su contraseña", "password", "current-password") +
      '<div class="error" role="alert" hidden></div>' +
      '<button class="boton boton--lleno boton--grande" type="submit">Entrar</button>' +
      '<button class="enlace" type="button" id="olvide">Olvidé mi contraseña</button>' +
      "</form>" +
      '<div class="otra-opcion"><p><b>¿Es primera vez?</b></p><a class="boton boton--grande" href="#registro">Crear una cuenta nueva</a></div></div>';
  }
  function formRegistro(motivo) {
    return '<div class="marco vista vista--angosta">' + AVISO_PRUEBA + "<h1>Crear mi cuenta</h1>" +
      (motivo ? '<p class="motivo">' + motivo + "</p>" : '<p class="suave">Con su cuenta guarda los patrones que compre y los abre desde cualquier equipo.</p>') +
      '<form class="formulario" id="form-registro" novalidate>' +
      campo("nombre", "Su nombre", "text", "given-name") +
      campo("correo", "Su correo", "email", "email", "Ahí le enviaremos el comprobante de compra.") +
      campo("clave", "Invente una contraseña", "password", "new-password", "Al menos 6 letras o números. Anótela en un lugar seguro.") +
      '<div class="error" role="alert" hidden></div>' +
      '<button class="boton boton--lleno boton--grande" type="submit">Crear mi cuenta</button>' +
      "</form>" +
      '<div class="otra-opcion"><p><b>¿Ya tiene cuenta?</b></p><a class="boton boton--grande" href="#entrar">Entrar a mi cuenta</a></div></div>';
  }
  function formClaveNueva() {
    return '<div class="marco vista vista--angosta"><h1>Nueva contraseña</h1><p class="suave">Escriba la contraseña nueva que quiere usar.</p>' +
      '<form class="formulario" id="form-clave" novalidate>' + campo("clave", "Contraseña nueva", "password", "new-password", "Al menos 6 letras o números.") +
      '<div class="error" role="alert" hidden></div><button class="boton boton--lleno boton--grande" type="submit">Guardar contraseña</button></form></div>';
  }

  function misPatrones() {
    var u = C.usuario();
    if (!u) return formEntrar("Para ver sus patrones, entre a su cuenta.");
    var mios = C.compras().map(function (c) { return porId(TODOS, c.patron); }).filter(Boolean);
    var html = '<div class="marco vista">' + AVISO_PRUEBA + "<h1>Mis patrones</h1>" +
      '<p class="saludo">Hola, ' + esc(u.nombre) + ". Aquí están los patrones que ha comprado. Puede abrirlos, escucharlos e imprimirlos cuando quiera.</p>";
    if (mios.length) html += '<div class="tarjetas">' + mios.map(function (p) { return tarjeta(p); }).join("") + "</div>";
    else html += '<div class="vacio"><h2>Todavía no tiene patrones comprados</h2><p>Cuando compre un diseño, aparecerá aquí.</p><a class="boton boton--lleno" href="#tienda">Ir a la tienda</a></div>';
    html += '<div class="cuenta-pie"><p>Cuenta: ' + esc(u.correo) + '</p><button class="boton" type="button" id="salir">Cerrar sesión</button></div></div>';
    return html;
  }

  function comprar(id) {
    var p = porId(TODOS, id);
    if (!p || !p.precio) return null;
    if (!C.usuario()) {
      sessionStorage.setItem("tejidos:despues", "#comprar/" + id);
      return formRegistro("Para comprar <b>" + esc(p.titulo) + "</b>, primero cree su cuenta. Así el patrón queda guardado a su nombre.");
    }
    if (C.tiene(id)) return '<div class="marco vista vista--angosta"><h1>Este patrón ya es suyo</h1><p>Ya compró <b>' + esc(p.titulo) + "</b>. No necesita pagarlo otra vez.</p>" +
      '<a class="boton boton--lleno boton--grande" href="#patron/' + id + '">Abrir mi patrón</a></div>';
    var prueba = C.modo === "prueba";
    return '<div class="marco vista vista--angosta">' + AVISO_PRUEBA + '<a class="volver" href="#patron/' + id + '">← Volver al patrón</a><h1>Confirmar compra</h1>' +
      '<div class="resumen">' + (p.foto ? '<img src="' + esc(p.foto) + '" alt="">' : "") +
      "<div><b>" + esc(p.titulo) + "</b><span>" + esc(p.nivel) + " · " + esc(TECNICAS[p.tecnica].nombre) + "</span><span>Patrón digital: se abre en esta página.</span></div></div>" +
      '<table class="total"><tbody><tr><td>Total a pagar</td><td>' + pesos(p.precio) + "</td></tr></tbody></table>" +
      (prueba
        ? '<div class="consejo"><b>Modo de prueba:</b> no se cobrará dinero. Al tocar el botón, el pago se simula y el patrón queda en Mis patrones.</div>'
        : '<p class="suave">Al tocar el botón irá a la página segura de pago, donde puede pagar con Webpay (tarjeta de débito o crédito). Luego volverá aquí.</p>') +
      '<div class="error" role="alert" hidden></div>' +
      '<button class="boton boton--lleno boton--grande boton--ancho" type="button" id="pagar">' + (prueba ? "Simular pago de " : "Pagar ") + pesos(p.precio) + "</button>" +
      '<p class="suave pequeno">Compra para ' + esc(C.usuario().correo) + ". Al comprar acepta los términos de la tienda.</p></div>";
  }

  function pago(estado, id) {
    var p = id && porId(TODOS, id);
    if (estado === "ok") {
      if (p && !C.tiene(id)) {
        return '<div class="marco vista vista--angosta" id="esperando-pago"><h1>Estamos confirmando su pago…</h1><p>Esto toma unos segundos. No cierre esta página.</p></div>';
      }
      return '<div class="marco vista vista--angosta"><div class="exito"><span aria-hidden="true">✓</span><h1>¡Gracias por su compra!</h1>' +
        "<p>" + (p ? "El patrón <b>" + esc(p.titulo) + "</b> ya es suyo." : "Su patrón ya es suyo.") + " Queda guardado para siempre en Mis patrones.</p>" +
        '<div class="botones">' + (p ? '<a class="boton boton--lleno boton--grande" href="#patron/' + p.id + '">Abrir mi patrón</a>' : "") +
        '<a class="boton boton--grande" href="#mis-patrones">Ver Mis patrones</a></div></div></div>';
    }
    return '<div class="marco vista vista--angosta"><h1>El pago no se completó</h1><p>No se le cobró nada. Puede intentarlo otra vez cuando quiera.</p>' +
      '<div class="botones">' + (p ? '<a class="boton boton--lleno boton--grande" href="#comprar/' + p.id + '">Intentar otra vez</a>' : "") +
      '<a class="boton boton--grande" href="#tienda">Volver a la tienda</a></div></div>';
  }

  // ---------------------------------------------------------- formularios: comportamiento
  function mostrarError(form, e) {
    var caja = form.querySelector(".error") || vista.querySelector(".error");
    caja.textContent = (e && e.paraMostrar) ? e.message : "Algo no funcionó. Intente otra vez en un momento.";
    caja.hidden = false;
    caja.scrollIntoView({ block: "center", behavior: "smooth" });
    if (!(e && e.paraMostrar)) console.error(e);
  }
  function ocupado(boton, si, texto) {
    if (si) { boton.dataset.texto = boton.textContent; boton.textContent = texto || "Un momento…"; boton.disabled = true; }
    else { boton.textContent = boton.dataset.texto || boton.textContent; boton.disabled = false; }
  }
  function irDespues(porDefecto) {
    var d = sessionStorage.getItem("tejidos:despues");
    sessionStorage.removeItem("tejidos:despues");
    var destino = d || porDefecto;
    if (location.hash === destino) mostrar(); else location.hash = destino;
  }
  function conectarCuenta() {
    vista.querySelectorAll(".ver-clave").forEach(function (b) {
      b.addEventListener("click", function () {
        var inp = b.previousElementSibling, ver = inp.type === "password";
        inp.type = ver ? "text" : "password";
        b.textContent = ver ? "Ocultar" : "Mostrar";
        b.setAttribute("aria-pressed", String(ver));
        b.setAttribute("aria-label", ver ? "Ocultar la contraseña" : "Mostrar la contraseña");
      });
    });
    var fe = vista.querySelector("#form-entrar");
    if (fe) {
      fe.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var b = fe.querySelector("[type=submit]");
        ocupado(b, true, "Entrando…");
        C.entrar(fe.correo.value, fe.clave.value).then(function () { irDespues("#mis-patrones"); })
          .catch(function (e) { ocupado(b, false); mostrarError(fe, e); });
      });
      fe.querySelector("#olvide").addEventListener("click", function () {
        C.olvide(fe.correo.value).then(function () {
          var caja = fe.querySelector(".error");
          caja.hidden = false; caja.classList.add("error--ok");
          caja.textContent = "Listo. Le enviamos un correo a " + fe.correo.value.trim() + " con un enlace para crear una contraseña nueva. Si no lo ve, revise la carpeta de correo no deseado.";
        }).catch(function (e) { fe.querySelector(".error").classList.remove("error--ok"); mostrarError(fe, e); });
      });
    }
    var fr = vista.querySelector("#form-registro");
    if (fr) fr.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var b = fr.querySelector("[type=submit]");
      ocupado(b, true, "Creando su cuenta…");
      C.registrar(fr.nombre.value, fr.correo.value, fr.clave.value).then(function (r) {
        if (r && r.listo === false) {
          vista.innerHTML = '<div class="marco vista vista--angosta"><h1>Revise su correo</h1><p>Le enviamos un mensaje a <b>' + esc(fr.correo.value.trim()) +
            "</b>. Ábralo y toque el enlace para confirmar su cuenta. Después vuelva aquí y toque «Entrar».</p>" +
            '<a class="boton boton--lleno boton--grande" href="#entrar">Entrar a mi cuenta</a></div>';
          return;
        }
        irDespues("#mis-patrones");
      }).catch(function (e) { ocupado(b, false); mostrarError(fr, e); });
    });
    var fc = vista.querySelector("#form-clave");
    if (fc) fc.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var b = fc.querySelector("[type=submit]");
      ocupado(b, true);
      C.claveNueva(fc.clave.value).then(function () { location.hash = "#mis-patrones"; })
        .catch(function (e) { ocupado(b, false); mostrarError(fc, e); });
    });
    var pg = vista.querySelector("#pagar");
    if (pg) pg.addEventListener("click", function () {
      var id = location.hash.split("/")[1], p = porId(TODOS, id);
      ocupado(pg, true, C.modo === "prueba" ? "Simulando el pago…" : "Abriendo la página de pago…");
      var hecho = C.modo === "prueba"
        ? new Promise(function (ok) { setTimeout(ok, 900); }).then(function () { return C.comprarPrueba(id, p.precio); })
            .then(function () { location.hash = "#pago/ok/" + id; })
        : C.pagar(id);
      hecho.catch(function (e) { ocupado(pg, false); mostrarError(vista, e); });
    });
    var sal = vista.querySelector("#salir");
    if (sal) sal.addEventListener("click", function () { C.salir().then(function () { location.hash = "#tienda"; }); });
    // Al volver de Flow o Mercado Pago el aviso de pago puede tardar unos segundos.
    if (vista.querySelector("#esperando-pago")) {
      var intentos = 0, h = location.hash;
      (function revisar() {
        if (location.hash !== h) return;
        C.recargarCompras().then(function () {
          if (location.hash !== h) return;
          if (C.tiene(h.split("/")[2])) mostrar();
          else if (++intentos < 10) setTimeout(revisar, 3000);
          else vista.innerHTML = '<div class="marco vista vista--angosta"><h1>Su pago está en revisión</h1><p>A veces la confirmación tarda unos minutos. Cuando llegue, el patrón aparecerá en Mis patrones. Si pasa más de una hora, escríbanos.</p>' +
            '<a class="boton boton--lleno boton--grande" href="#mis-patrones">Ir a Mis patrones</a></div>';
        });
      })();
    }
    // Patrón comprado cuyas instrucciones están guardadas en Supabase
    if (vista.querySelector("#cargando-patron")) {
      var pid = location.hash.split("/")[1];
      C.contenido(pid).then(function (partes) {
        if (!partes) { vista.querySelector("#cargando-patron").innerHTML = "<h2>No pudimos abrir el patrón</h2><p>Revise su conexión e intente otra vez. Si sigue sin abrir, escríbanos.</p>"; return; }
        porId(TODOS, pid).partes = partes;
        mostrar();
      });
    }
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
    else if (h[0] === "aprender") html = aprender(h[1]);
    else if (h[0] === "patrones") html = h[1] ? patronesDe(h[1]) : patrones();
    else if (h[0] === "tienda") html = tienda();
    else if (h[0] === "mis-patrones") { html = misPatrones(); menu = "cuenta"; }
    else if (h[0] === "entrar" || h[0] === "registro") {
      if (C.usuario()) { location.replace("#mis-patrones"); return; }
      html = h[0] === "entrar" ? formEntrar() : formRegistro(); menu = "cuenta";
    }
    else if (h[0] === "clave-nueva") { html = C.usuario() ? formClaveNueva() : formEntrar(); menu = "cuenta"; }
    else if (h[0] === "comprar") { html = comprar(h[1]); menu = "tienda"; }
    else if (h[0] === "pago") { html = pago(h[1], h[2]); menu = "tienda"; }
    else if (h[0] === "leccion") { html = leccion(h[1]); menu = "aprender"; item = tecnicaDeLeccion(h[1]) ? porId(T[tecnicaDeLeccion(h[1])].lecciones, h[1]) : null; }
    else if (h[0] === "patron") {
      html = patron(h[1]); item = porId(TODOS, h[1]);
      var de = sessionStorage.getItem("tejidos:desde");
      menu = de === "tienda" ? "tienda" : de === "mis-patrones" ? "cuenta" : "patrones";
    }
    if (!html) { html = inicio(); menu = "inicio"; }
    if (["inicio", "aprender", "patrones", "tienda", "mis-patrones"].indexOf(h[0]) >= 0) sessionStorage.setItem("tejidos:desde", h[0]);
    vista.innerHTML = html;
    document.querySelectorAll("[data-menu]").forEach(function (a) {
      if (a.dataset.menu === menu) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var TITULOS = { tienda: "Tienda", "mis-patrones": "Mis patrones", entrar: "Entrar", registro: "Crear cuenta", comprar: "Comprar", pago: "Pago" };
    document.title = (item ? (item.titulo + " · ") : TITULOS[h[0]] ? TITULOS[h[0]] + " · " : (menu === "patrones" && TECNICAS[h[1]] ? "Patrones de " + TECNICAS[h[1]].nombre.toLowerCase() + " · " : "")) + "Chile Tejidos";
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
    if (h[0] === "patron" && item) window.COLORES.conectar(vista, item);
    if (h[0] === "aprender") conectarAtajos();
    if (h[0] === "patrones" && !h[1]) conectarOvillos();
    moverVitrina();
    var oir = vista.querySelector("#escuchar-inicio");
    if (oir) oir.addEventListener("click", function () {
      escuchar(oir, [{ texto: "Le damos la bienvenida a Chile Tejidos. " + vista.querySelector("h1").textContent },
        { texto: "En Aprender encontrará lecciones de palillos y crochet. En Patrones, proyectos ordenados por nivel. Y en la Tienda, diseños propios para comprar." },
        { texto: "Cada lección y cada patrón tiene un botón verde para escuchar las instrucciones." }]);
    });
    conectarCuenta();
    var imp = vista.querySelector("#imprimir");
    if (imp) imp.addEventListener("click", function () { window.print(); });
  }
  window.addEventListener("hashchange", mostrar);
  // Cuando la clienta entra o sale de su cuenta, se actualiza la vista
  // (salvo que esté enviando un formulario: ahí el formulario decide adónde ir).
  C.alCambiar(function () { if (!vista.querySelector("button[disabled]")) mostrar(); });
  mostrar();
})();
