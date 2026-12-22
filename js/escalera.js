/* Escalera de lecciones (menú Aprender): dibujo de cada lección y armado de los peldaños.
   Para una lección nueva, agregue su dibujo en DIBUJOS con el mismo id (cuadro de 64 x 64).
   Si una lección no tiene dibujo, el peldaño se muestra igual, con un ovillo. */
(function () {
  "use strict";

  function linea(d, color, ancho) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + (ancho || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function palillo(x1, y1, x2, y2) {
    return linea("M" + x1 + " " + y1 + "L" + x2 + " " + y2, "#a9713c", 3.4) + '<circle cx="' + x1 + '" cy="' + y1 + '" r="3.6" fill="#4f7346"/>';
  }
  function caja(x, y, w, h, color) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + color + '"/>';
  }
  // Puntos derechos (V) y puntos altos de crochet (T)
  function ves(x, y, cols, filas, color) {
    var d = "";
    for (var f = 0; f < filas; f++) for (var c = 0; c < cols; c++) d += "M" + (x + c * 7) + " " + (y + f * 6) + "l3 4l3-4";
    return linea(d, color, 2.6);
  }
  function tes(x, y, cols, alto, color) {
    var d = "";
    for (var c = 0; c < cols; c++) d += "M" + (x + c * 8) + " " + y + "h5m-2.5 0v" + alto;
    return linea(d, color, 2.6);
  }
  // Crochet inclinado, con el gancho en (x, y)
  function gancho(x, y) {
    return linea("M" + (x + 26) + " " + (y - 26) + "L" + x + " " + y + "c-3 3-7-1-4-4", "#7f8c96", 4);
  }
  function cadena(x, y, n, color) {
    var s = "";
    for (var i = 0; i < n; i++) s += '<ellipse cx="' + (x + i * 8) + '" cy="' + y + '" rx="5" ry="3.4" fill="none" stroke="' + color + '" stroke-width="2.6"/>';
    return s;
  }
  var OVILLO = '<circle cx="32" cy="34" r="15" fill="#b23a4c"/>' + linea("M19 30c8-6 18-7 26-3M18 36c9-6 20-7 29-2M22 43c6-5 14-7 22-5", "#f2b9c0", 2);
  var HOJA = '<path d="M17 10h23l8 8v36H17z" fill="#fff" stroke="#2f6d8c" stroke-width="2.6"/>' + linea("M23 20h12M23 27h19M23 34h19", "#2f6d8c", 2.6);
  var AGUJA = linea("M15 49L48 16", "#8b97a0", 4) + '<ellipse cx="45" cy="19" rx="1.6" ry="4" transform="rotate(45 45 19)" fill="#fffaf0"/>' + linea("M45 19c12 2 8 14-2 13s-14 8-5 12s14-2 14 5", "#b23a4c", 3);

  var DIBUJOS = {
    // Palillos
    "materiales": palillo(14, 14, 50, 50) + palillo(50, 14, 14, 50) + OVILLO,
    "urdir": palillo(10, 26, 55, 26) + linea("M18 22c-4 5-3 12 1 13s5-8 1-13M27 22c-4 5-3 12 1 13s5-8 1-13M36 22c-4 5-3 12 1 13s5-8 1-13M45 22c-4 5-3 12 1 13s5-8 1-13M19 35h27c6 3 2 12-6 11", "#2f6d8c", 2.8),
    "punto-derecho": caja(13, 14, 38, 37, "#f3cf7c") + ves(15.5, 18, 5, 5, "#b0730f"),
    "punto-reves": caja(13, 14, 38, 37, "#b9d3ab") + linea([20, 27, 34, 41, 47].map(function (y) { return "M17 " + y + "q3-4 6 0t6 0t6 0t6 0t6 0"; }).join(""), "#41683a", 2.8),
    "cerrar": caja(13, 25, 38, 27, "#e9a98c") + ves(15.5, 32, 5, 3, "#a8431f") + linea("M14 24c3-5 8-5 8 0c3-5 8-5 8 0c3-5 8-5 8 0c3-5 8-5 8 0", "#a8431f") + palillo(55, 11, 33, 22),
    "terminaciones": AGUJA,
    "corregir": linea("M20 14v36M42 14v36M20 20h22M20 28h22M20 36h22M20 44h22", "#75457a", 2.8) + linea("M31 53V22c0-6 7-6 7-1", "#8b97a0", 4),
    "aumentar": '<path d="M25 14h14l13 36H12z" fill="#a9cfe0"/>' + ves(28.5, 18, 1, 1, "#23607e") + ves(25, 25, 2, 1, "#23607e") + ves(21.5, 32, 3, 1, "#23607e") + ves(18, 39, 4, 1, "#23607e") + linea("M15 27l-6 9M49 27l6 9", "#b23a4c"),
    "disminuir": '<path d="M12 14h40L39 50H25z" fill="#dcb8de"/>' + ves(18, 19, 4, 1, "#6b3a70") + ves(21.5, 26, 3, 1, "#6b3a70") + ves(25, 33, 2, 1, "#6b3a70") + ves(28.5, 40, 1, 1, "#6b3a70") + linea("M9 28l6 9M55 28l-6 9", "#4f7346"),
    "muestra": caja(21, 12, 32, 32, "#e9a98c") + ves(23, 17, 4, 4, "#a8431f") + '<path d="M10 12h8v32h35v8H10z" fill="#f3cf7c"/>' + linea("M10 18h4M10 25h4M10 32h4M10 39h4M24 52v-4M31 52v-4M38 52v-4M45 52v-4", "#6b4a0c", 2),
    "leer-patron": HOJA + ves(23, 42, 3, 1, "#b23a4c"),
    "coser": caja(10, 14, 19, 37, "#b9d3ab") + caja(35, 14, 19, 37, "#f3cf7c") + ves(12.5, 19, 2, 5, "#41683a") + ves(37.5, 19, 2, 5, "#b0730f") + linea("M28 18l8 4M28 26l8 4M28 34l8 4M28 42l8 4", "#b23a4c"),
    // Crochet
    "c-materiales": '<g transform="translate(-6 5)">' + OVILLO + "</g>" + gancho(29, 39),
    "c-sostener": linea("M8 46c10 6 18 0 20-8", "#b23a4c") + gancho(27, 37) + '<path d="M36 20c4-4 9-1 7 4l8-2c5 0 7 5 4 8l-9 12c-5 6-14 5-17-1l-1-7c0-3 2-4 4-3l4 2z" fill="#eebd98" stroke="#a9713c" stroke-width="2" stroke-linejoin="round"/>',
    "c-nudo": linea("M28 40C10 32 16 10 32 11s20 22 5 29", "#2f6d8c", 4) + '<ellipse cx="32" cy="41" rx="8" ry="5.5" fill="#2f6d8c"/>' + linea("M29 45c-3 4-7 6-12 8M35 45c2 4 6 7 11 8", "#2f6d8c", 4),
    "c-cadeneta": cadena(12, 42, 5, "#b0730f") + gancho(45, 39),
    "c-punto-bajo": cadena(12, 48, 6, "#41683a") + linea([12, 20, 28, 36].map(function (x) { return "M" + x + " 43v-13M" + (x - 3) + " 36h6"; }).join(""), "#41683a", 2.8) + gancho(40, 34),
    "c-vueltas": caja(12, 34, 36, 18, "#e9a98c") + tes(16, 39, 4, 9, "#a8431f") + linea("M14 27h30c12 0 12-15 0-15H28M34 6l-7 6l7 6", "#2f6d8c", 3.4),
    "c-redondo": '<circle cx="32" cy="32" r="22" fill="#dcb8de"/><circle cx="32" cy="32" r="6" fill="#fffaf0" stroke="#6b3a70" stroke-width="3"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<g transform="rotate(' + a + ' 32 32)">' + linea("M32 22v-8M29 14h6", "#6b3a70", 2.6) + "</g>"; }).join(""),
    "c-aumentar": '<path d="M12 14h40L42 32l10 18H12l10-18z" fill="#a9cfe0"/>' + tes(18, 18, 4, 5, "#23607e") + tes(25.5, 29, 2, 5, "#23607e") + tes(18, 41, 4, 5, "#23607e"),
    "c-color": caja(12, 12, 40, 13, "#b23a4c") + caja(12, 25, 40, 13, "#f3cf7c") + caja(12, 38, 40, 13, "#2f6d8c") + tes(15, 16, 5, 5, "#f2b9c0") + tes(15, 29, 5, 5, "#b0730f") + tes(15, 42, 5, 5, "#a9cfe0"),
    "c-leer": HOJA + tes(24, 41, 3, 7, "#b23a4c"),
    "c-rematar": AGUJA
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // Avance: cuántos peldaños lleva
  function avance(lecciones, hechas) {
    var n = lecciones.filter(function (l) { return hechas.indexOf(l.id) >= 0; }).length;
    return '<p class="avance"><span>Lleva ' + n + " de " + lecciones.length + ' peldaños</span><i aria-hidden="true"><i style="width:' + (100 * n / lecciones.length) + '%"></i></i></p>';
  }

  // Una sola escalera, en orden: la lección 1 arriba (la más chica) y la última abajo (la más grande).
  function peldanos(lecciones, hechas) {
    var sigue = lecciones.filter(function (l) { return hechas.indexOf(l.id) < 0; })[0];
    var empezo = lecciones.some(function (l) { return hechas.indexOf(l.id) >= 0; });
    return '<ol class="escalera">' + lecciones.map(function (l, k) {
      var hecha = hechas.indexOf(l.id) >= 0;
      var aviso = hecha ? "✓ Aprendida" : l === sigue ? (empezo ? "Siga aquí" : "Empiece aquí") : "";
      return '<li style="--i:' + (lecciones.length - 1 - k) + '"><a class="peldano lana-' + k % 6 + '" href="#leccion/' + esc(l.id) + '">' +
        '<span class="peldano__huella" aria-hidden="true"></span><span class="peldano__frente">' +
        '<span class="peldano__guia"><span class="peldano__n">' + (k + 1) + '</span><svg class="peldano__dibujo" viewBox="-8 -8 80 80" aria-hidden="true">' + (DIBUJOS[l.id] || OVILLO) + "</svg></span>" +
        '<span class="peldano__texto"><small>' + esc(l.grupo) + "</small><b>" + esc(l.titulo) + "</b><span>" + esc(l.resumen) + "</span></span>" +
        (aviso ? '<span class="peldano__aviso">' + aviso + "</span>" : "") + "</span></a></li>";
    }).join("") + "</ol>";
  }

  window.ESCALERA = { avance: avance, peldanos: peldanos };
})();
