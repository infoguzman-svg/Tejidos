/* Colores de lana en cada patrón.
   Bajo la foto aparecen ovillos con combinaciones; al tocar uno, la lana de la
   foto cambia de color. La foto original no se toca: img/lanas/<id>.webp dice
   qué parte de la foto es lana (una franja por cada zona, una debajo de otra).

   Para agregar o cambiar una combinación: PATRONES[id].combos, con el nombre y
   un color de LANAS por zona. Los colores que sobran se muestran como
   "Combina con". La primera línea de cada patrón (foto) son los colores reales. */
window.COLORES = (function () {
  "use strict";

  var LANAS = {
    blanco: ["Blanco", "#f7f5ef"], crema: ["Crema", "#f1e6d0"], avena: ["Avena", "#d9c7a8"], beige: ["Beige", "#c9b08c"],
    camel: ["Camel", "#b98a55"], canela: ["Canela", "#9c5f3c"], cafe: ["Café chocolate", "#6b4631"],
    terracota: ["Terracota", "#b9603f"], ladrillo: ["Ladrillo", "#8f3f2f"], naranjo: ["Naranjo", "#d9702f"],
    durazno: ["Durazno", "#f0b592"], coral: ["Coral", "#e27d68"], mostaza: ["Mostaza", "#c9982b"], mantequilla: ["Amarillo mantequilla", "#f2dc8f"],
    rosado: ["Rosado pálido", "#efc9c9"], rosaviejo: ["Rosa viejo", "#c08a8a"], frambuesa: ["Frambuesa", "#a8325a"],
    burdeo: ["Burdeo", "#6f2233"], ciruela: ["Ciruela", "#5d3350"], lila: ["Lila", "#c3b1d6"], lavanda: ["Lavanda", "#9485b5"],
    celeste: ["Celeste", "#b5cfe0"], mezclilla: ["Azul mezclilla", "#5f87ad"], marino: ["Azul marino", "#26395c"],
    petroleo: ["Azul petróleo", "#1f5a66"], calipso: ["Calipso", "#3f9aa0"], menta: ["Verde menta", "#bcdcc5"],
    salvia: ["Verde salvia", "#94a684"], oliva: ["Verde oliva", "#6f7140"], bosque: ["Verde bosque", "#2f4f3a"],
    perla: ["Gris perla", "#cfcfca"], gris: ["Gris", "#8d9093"], grafito: ["Grafito", "#45484d"],
  };

  var PATRONES = {
    /* ---------- Palillos ---------- */
    "bufanda": { zonas: ["Bufanda", "Flecos"], foto: "salvia salvia", consejo: "Los flecos en crema o en un tono vecino se ven elegantes y gastan muy poca lana.",
      combos: { "Bosque y crema": "bosque crema", "Terracota y rosado": "terracota rosado", "Marino y mostaza": "marino mostaza", "Rosa viejo y burdeo": "rosaviejo burdeo", "Avena y café": "avena cafe" } },
    "pano": { zonas: ["Paño"], foto: "crema salvia", consejo: "Para la cocina convienen colores medios, que disimulan mejor las manchas. Teja dos paños que combinen y regálelos juntos.",
      combos: { "Salvia": "salvia crema", "Celeste": "celeste blanco", "Terracota": "terracota avena", "Mantequilla": "mantequilla mezclilla", "Gris perla": "perla mostaza" } },
    "cuello": { zonas: ["Cuello"], foto: "rosaviejo crema", consejo: "Queda junto a la cara: elija un color que le ilumine. Los tonos cálidos combinan con abrigo café; los fríos, con negro o gris.",
      combos: { "Petróleo": "petroleo crema", "Mostaza": "mostaza grafito", "Burdeo": "burdeo avena", "Azul mezclilla": "mezclilla camel", "Avena": "avena canela" } },
    "gorro": { zonas: ["Gorro", "Pompón"], foto: "gris crema", consejo: "Un pompón claro sobre un gorro oscuro luce siempre. Si lo quiere más discreto, téjalo del mismo color.",
      combos: { "Marino y crema": "marino crema", "Bosque y mostaza": "bosque mostaza", "Terracota y crema": "terracota crema", "Crema y camel": "crema camel", "Ciruela y rosa viejo": "ciruela rosaviejo" } },
    "mantita": { zonas: ["Marco", "Centro"], foto: "crema crema", consejo: "Para una guagua, un color suave junto a crema siempre resulta y sirve para niña o niño.",
      combos: { "Salvia y crema": "salvia crema", "Celeste y blanco": "celeste blanco", "Durazno y crema": "durazno crema", "Lila y blanco": "lila blanco", "Perla y mantequilla": "perla mantequilla" } },
    "cojin": { zonas: ["Cojín"], foto: "burdeo avena", consejo: "Sobre un sillón claro, un cojín intenso da el toque. Junte dos o tres cojines de la misma familia de colores.",
      combos: { "Mostaza": "mostaza grafito", "Verde bosque": "bosque crema", "Terracota": "terracota avena", "Azul petróleo": "petroleo mostaza", "Avena": "avena cafe" } },
    "mitones": { zonas: ["Mitones", "Orillas"], foto: "mostaza mostaza", consejo: "Las orillas en otro color alegran los mitones y aprovechan restos de lana.",
      combos: { "Grafito y mostaza": "grafito mostaza", "Burdeo y rosa viejo": "burdeo rosaviejo", "Petróleo y crema": "petroleo crema", "Avena y canela": "avena canela", "Mezclilla y marino": "mezclilla marino" } },
    "bufanda-red": { zonas: ["Bufanda"], foto: "crema camel", consejo: "El calado se aprecia mejor en colores claros o medios. En tonos muy oscuros los agujeritos casi no se ven.",
      combos: { "Rosado pálido": "rosado gris", "Lila": "lila grafito", "Menta": "menta blanco", "Celeste": "celeste marino", "Durazno": "durazno canela" } },
    "gorro-trenzas": { zonas: ["Gorro", "Pompón"], foto: "burdeo crema", consejo: "Las trenzas se marcan más en lanas lisas de color claro o medio.",
      combos: { "Crema y camel": "crema camel", "Petróleo y crema": "petroleo crema", "Mostaza y crema": "mostaza crema", "Gris y blanco": "gris blanco", "Rosa viejo y rosado": "rosaviejo rosado" } },
    "chal-triangular": { zonas: ["Chal", "Orilla"], foto: "salvia salvia", consejo: "Una orilla más oscura enmarca el chal y destaca la forma de triángulo.",
      combos: { "Lavanda y ciruela": "lavanda ciruela", "Celeste y marino": "celeste marino", "Rosa viejo y burdeo": "rosaviejo burdeo", "Avena y terracota": "avena terracota", "Petróleo y calipso": "petroleo calipso" } },
    "chaleco-v": { zonas: ["Chaleco", "Orillas"], foto: "marino marino", consejo: "Las orillas en contraste le dan un aire clásico, de colegio inglés.",
      combos: { "Marino y crema": "marino crema", "Crema y marino": "crema marino", "Burdeo y mostaza": "burdeo mostaza", "Bosque y camel": "bosque camel", "Gris y burdeo": "gris burdeo" } },
    "cintillo": { zonas: ["Cintillo"], foto: "rosaviejo crema", consejo: "Elija un color que contraste con el pelo: claro sobre pelo oscuro, intenso sobre canas o pelo claro.",
      combos: { "Frambuesa": "frambuesa gris", "Azul petróleo": "petroleo camel", "Crema": "crema canela", "Mostaza": "mostaza grafito", "Lavanda": "lavanda perla" } },
    "chimenea": { zonas: ["Cuello"], foto: "avena canela", consejo: "La lana extra gruesa ya llama la atención: un solo color liso basta.",
      combos: { "Gris": "gris blanco", "Terracota": "terracota crema", "Verde oliva": "oliva avena", "Azul marino": "marino crema", "Rosa viejo": "rosaviejo cafe" } },
    "mantita-correteada": { zonas: ["Mantita"], foto: "menta blanco", consejo: "Si no sabe si será niña o niño, el amarillo, el menta y el gris con crema nunca fallan.",
      combos: { "Mantequilla": "mantequilla blanco", "Celeste": "celeste mostaza", "Rosado pálido": "rosado perla", "Gris perla": "perla mantequilla", "Durazno": "durazno crema" } },
    "pantuflas": { zonas: ["Pantuflas", "Pompón"], foto: "burdeo burdeo", consejo: "Para andar en casa, un color medio u oscuro se ensucia menos. El pompón pone la alegría.",
      combos: { "Marino y crema": "marino crema", "Gris y mostaza": "gris mostaza", "Rosa viejo y crema": "rosaviejo crema", "Bosque y terracota": "bosque terracota", "Lavanda y ciruela": "lavanda ciruela" } },
    "gorro-marinero": { zonas: ["Gorro", "Doblez"], foto: "mostaza mostaza", consejo: "Con el doblez en otro color parecen dos gorros en uno.",
      combos: { "Marino y mostaza": "marino mostaza", "Grafito y gris": "grafito gris", "Oliva y avena": "oliva avena", "Terracota y café": "terracota cafe", "Petróleo y celeste": "petroleo celeste" } },
    "bufanda-damero": { zonas: ["Bufanda"], foto: "mezclilla crema", consejo: "Los cuadritos se notan más en un color liso y claro que en uno jaspeado u oscuro.",
      combos: { "Avena": "avena cafe", "Verde oliva": "oliva mostaza", "Burdeo": "burdeo gris", "Gris perla": "perla marino", "Terracota": "terracota crema" } },
    "manta-arroz": { zonas: ["Manta"], foto: "terracota avena", consejo: "Mire los colores de su living y repita uno que ya esté en los cojines o la alfombra.",
      combos: { "Verde salvia": "salvia crema", "Mostaza": "mostaza gris", "Crema": "crema camel", "Azul mezclilla": "mezclilla blanco", "Ciruela": "ciruela rosaviejo" } },
    "polainas": { zonas: ["Polainas", "Orillas"], foto: "grafito grafito", consejo: "Con pantys negras lucen los tonos cálidos; con botas café, el crema y el camel.",
      combos: { "Burdeo y gris": "burdeo gris", "Crema y camel": "crema camel", "Mezclilla y marino": "mezclilla marino", "Grafito y frambuesa": "grafito frambuesa", "Oliva y mostaza": "oliva mostaza" } },
    "calcetines": { zonas: ["Calcetines", "Puño y punta"], foto: "petroleo petroleo", consejo: "Puño y punta en otro color: el clásico de los calcetines, y además le rinde más el ovillo.",
      combos: { "Grafito y mostaza": "grafito mostaza", "Crema y burdeo": "crema burdeo", "Mezclilla y crema": "mezclilla crema", "Salvia y terracota": "salvia terracota", "Lavanda y ciruela": "lavanda ciruela" } },
    "cuello-trenzas": { zonas: ["Cuello"], foto: "crema camel", consejo: "Para que las trenzas se vean bien, prefiera colores claros o medios y lana lisa.",
      combos: { "Gris perla": "perla grafito", "Rosa viejo": "rosaviejo crema", "Camel": "camel cafe", "Verde salvia": "salvia avena", "Azul mezclilla": "mezclilla crema" } },
    "chal-asimetrico": { zonas: ["Comienzo", "Centro", "Dientes"], foto: "perla oliva mostaza", consejo: "Para un degradado bonito, ordene tres colores del más claro al más oscuro.",
      combos: { "Mar": "celeste mezclilla marino", "Atardecer": "durazno coral burdeo", "Lavandas": "perla lila ciruela", "Bosque": "menta salvia bosque", "Tierra": "crema camel canela" } },
    "mantita-calada": { zonas: ["Mantita"], foto: "rosado blanco", consejo: "Para un bautizo, blanco o crema son los tradicionales. Agregue una cinta de color al borde.",
      combos: { "Blanco": "blanco celeste", "Crema": "crema rosado", "Celeste": "celeste blanco", "Menta": "menta crema", "Lila": "lila blanco" } },
    "sueter-raglan": { zonas: ["Suéter", "Elásticos"], foto: "beige beige", consejo: "Si teje cuello y puños en otro color, elija uno más oscuro: se ensucia menos y estiliza.",
      combos: { "Crema y marino": "crema marino", "Mezclilla y crema": "mezclilla crema", "Terracota y ladrillo": "terracota ladrillo", "Salvia y bosque": "salvia bosque", "Rosa viejo y burdeo": "rosaviejo burdeo" } },
    "cardigan": { zonas: ["Chaqueta", "Orillas"], foto: "camel camel", consejo: "Una chaqueta neutra combina con todo. Los botones de madera van bien con cualquiera de estos colores.",
      combos: { "Marino y crema": "marino crema", "Crema y camel": "crema camel", "Bosque y avena": "bosque avena", "Burdeo y rosa viejo": "burdeo rosaviejo", "Gris y grafito": "gris grafito" } },
    "manta-trenzas": { zonas: ["Manta", "Marco"], foto: "avena avena", consejo: "Es una manta para toda la vida: los neutros no pasan de moda. El marco puede llevar el color.",
      combos: { "Crema y salvia": "crema salvia", "Gris y crema": "gris crema", "Rosa viejo y crema": "rosaviejo crema", "Avena y terracota": "avena terracota", "Celeste y marino": "celeste marino" } },
    "gorro-jacquard": { zonas: ["Fondo", "Dibujo y pompón"], foto: "marino crema", consejo: "En jacquard, lo importante es el contraste: uno bien oscuro y otro bien claro. Entrecierre los ojos; si aún los distingue, sirven.",
      combos: { "Burdeo y crema": "burdeo crema", "Bosque y mantequilla": "bosque mantequilla", "Crema y petróleo": "crema petroleo", "Grafito y coral": "grafito coral", "Ciruela y rosado": "ciruela rosado" } },

    /* ---------- Crochet ---------- */
    "posavasos": { zonas: ["Uno", "Otro", "El tercero"], foto: "burdeo crema salvia", consejo: "Un juego de posavasos se ve mejor con tres colores que se repiten en la mesa.",
      combos: { "Tierra": "terracota avena mostaza", "Mar": "marino celeste calipso", "Flores": "frambuesa rosado lila", "Bosque": "bosque mantequilla oliva", "Café con leche": "cafe crema camel" } },
    "bufanda-crochet": { zonas: ["Bufanda", "Flecos"], foto: "burdeo burdeo", consejo: "Con lana gruesa, dos colores vecinos se ven elegantes; dos opuestos, más alegres.",
      combos: { "Burdeo y rosa viejo": "burdeo rosaviejo", "Mostaza y crema": "mostaza crema", "Marino y celeste": "marino celeste", "Gris y mostaza": "gris mostaza", "Salvia y bosque": "salvia bosque" } },
    "cuadrado-abuela": { zonas: ["Centro", "Orilla", "Claro", "Hojas"], foto: "burdeo rosaviejo crema salvia", consejo: "Tres colores y un crema: esa es la receta. El crema separa los colores y los hace brillar.",
      combos: { "Mar": "marino celeste blanco calipso", "Atardecer": "terracota mostaza crema rosaviejo", "Lavanda": "ciruela lila crema salvia", "Campo": "mostaza bosque crema terracota", "Dulce": "frambuesa durazno blanco menta" } },
    "gorro-crochet": { zonas: ["Gorro", "Pompón"], foto: "petroleo crema", consejo: "Un color intenso para el gorro y uno claro para el pompón es la combinación que nunca falla.",
      combos: { "Mostaza y crema": "mostaza crema", "Burdeo y rosado": "burdeo rosado", "Grafito y mostaza": "grafito mostaza", "Crema y terracota": "crema terracota", "Lavanda y blanco": "lavanda blanco" } },
    "manta-abuela": { zonas: ["Fondo", "Cuadrado oscuro", "Cuadrado claro", "Pétalos", "Centro"], foto: "crema burdeo salvia rosaviejo mostaza", consejo: "Use siempre el mismo color para unir: así la manta se ve ordenada aunque use muchos restos.",
      combos: { "Mar": "blanco marino celeste mezclilla mantequilla", "Otoño": "avena cafe terracota mostaza crema", "Jardín": "crema bosque lila frambuesa mantequilla", "Noche alegre": "grafito petroleo coral mostaza crema", "Suave de guagua": "blanco celeste menta rosado mantequilla" } },
    "chal-abanicos": { zonas: ["Estola"], foto: "rosaviejo crema", consejo: "Para una fiesta, los tonos suaves lucen sobre un vestido oscuro; los intensos, sobre uno claro.",
      combos: { "Gris perla": "perla marino", "Burdeo": "burdeo crema", "Azul petróleo": "petroleo perla", "Crema": "crema camel", "Lavanda": "lavanda grafito" } },
    "pollito": { zonas: ["Pollito", "Pico"], foto: "mantequilla naranjo", consejo: "Teja varios en distintos colores pastel: quedan preciosos en una canasta de Pascua.",
      combos: { "Blanco": "blanco naranjo", "Rosado": "rosado coral", "Celeste": "celeste mostaza", "Menta": "menta naranjo", "Café": "canela mostaza" } },
    "carpeta": { zonas: ["Carpeta"], foto: "blanco burdeo", consejo: "Sobre madera oscura, los claros. Sobre un mantel blanco, un color intenso.",
      combos: { "Crema": "crema cafe", "Rosa viejo": "rosaviejo crema", "Celeste": "celeste blanco", "Mostaza": "mostaza crema", "Menta": "menta blanco" } },
    "toallita-crochet": { zonas: ["Paño"], foto: "salvia crema", consejo: "Repita un color de su baño o su cocina. Un juego de tres en tonos vecinos es un lindo regalo.",
      combos: { "Celeste": "celeste blanco", "Terracota": "terracota crema", "Lavanda": "lavanda blanco", "Mostaza": "mostaza gris", "Crema": "crema salvia" } },
    "cintillo-crochet": { zonas: ["Cintillo"], foto: "ciruela rosado", consejo: "Elija el mismo color de sus guantes o de su bufanda y ya tiene un conjunto.",
      combos: { "Mostaza": "mostaza cafe", "Verde bosque": "bosque crema", "Gris perla": "perla frambuesa", "Coral": "coral crema", "Azul marino": "marino celeste" } },
    "coletero": { zonas: ["Uno", "Otro", "El tercero"], foto: "rosado crema lila", consejo: "Gastan muy poco hilo: teja uno por cada tenida, o un trío para regalar.",
      combos: { "Joyas": "burdeo mostaza petroleo", "Mar": "celeste blanco mezclilla", "Tierra": "terracota avena oliva", "Frutas": "coral mantequilla menta", "Noche": "grafito perla ciruela" } },
    "cuello-infinito": { zonas: ["Cuello"], foto: "bosque crema", consejo: "Da dos vueltas y se ve mucho: un color liso y profundo es lo más ponible.",
      combos: { "Burdeo": "burdeo gris", "Mostaza": "mostaza marino", "Gris": "gris blanco", "Camel": "camel crema", "Azul mezclilla": "mezclilla cafe" } },
    "bolsa-malla": { zonas: ["Bolsa"], foto: "crema terracota", consejo: "Para la feria conviene un color que no muestre las manchas. El algodón crudo es el clásico.",
      combos: { "Terracota": "terracota crema", "Azul marino": "marino blanco", "Verde oliva": "oliva crema", "Coral": "coral blanco", "Calipso": "calipso crema" } },
    "gorro-pescador": { zonas: ["Gorro"], foto: "mantequilla blanco", consejo: "Para el sol, colores claros: son más frescos. Para el invierno, téjalo en lana y tonos profundos.",
      combos: { "Crema": "crema camel", "Verde salvia": "salvia blanco", "Lila": "lila blanco", "Azul mezclilla": "mezclilla blanco", "Terracota": "terracota avena" } },
    "cojin-abuela": { zonas: ["Claro", "Franja", "Franja suave", "Segundo cuadro", "Centro"], foto: "crema terracota rosaviejo mostaza salvia", consejo: "Repita el color claro entre franja y franja: descansa la vista y une todo.",
      combos: { "Mar": "blanco marino celeste mezclilla mantequilla", "Jardín": "crema bosque salvia rosado frambuesa", "Lavanda": "crema ciruela lila lavanda mostaza", "Otoño": "avena ladrillo camel mostaza cafe", "Moderno": "perla grafito gris coral mantequilla" } },
    "bufanda-abanicos": { zonas: ["Bufanda"], foto: "lila crema", consejo: "Los abanicos son muy delicados: los colores suaves los favorecen.",
      combos: { "Rosa viejo": "rosaviejo crema", "Celeste": "celeste gris", "Crema": "crema camel", "Verde salvia": "salvia avena", "Frambuesa": "frambuesa perla" } },
    "manta-ondas": { zonas: ["Claro", "Color fuerte", "Color medio", "Color suave"], foto: "crema mostaza salvia rosaviejo", consejo: "Ordene las franjas de claro a oscuro y vuelva a empezar: así las ondas parecen moverse.",
      combos: { "Mar": "blanco marino mezclilla celeste", "Atardecer": "crema burdeo terracota durazno", "Lavandas": "perla ciruela lavanda lila", "Bosque": "crema bosque salvia mostaza", "Alegre": "crema coral calipso mantequilla" } },
    "calabaza": { zonas: ["Calabaza grande", "Calabaza chica", "Hojas"], foto: "naranjo crema oliva", consejo: "No todas las calabazas son naranjas: en crema, verde o rosado decoran todo el año.",
      combos: { "Mostaza y blanco": "mostaza blanco bosque", "Salvia y crema": "salvia crema oliva", "Terracota y rosado": "terracota rosado salvia", "Burdeo y mostaza": "burdeo mostaza oliva", "Celeste y perla": "celeste perla gris" } },
    "chal-triangulo-abuela": { zonas: ["Claro", "Franja fuerte", "Franja suave"], foto: "crema terracota salvia", consejo: "Un claro, un medio y un fuerte: con esos tres, cualquier chal de franjas queda bien.",
      combos: { "Mar": "crema marino celeste", "Ciruelas": "crema ciruela rosaviejo", "Bosque": "avena bosque mostaza", "Noche": "perla grafito lavanda", "Fiesta": "blanco frambuesa durazno" } },
    "canasto-trapillo": { zonas: ["Canasto", "Orilla y asas"], foto: "gris gris", consejo: "Con la orilla y las asas en otro color, el canasto parece comprado en una tienda de decoración.",
      combos: { "Crema y terracota": "crema terracota", "Gris y mostaza": "gris mostaza", "Avena y café": "avena cafe", "Salvia y crema": "salvia crema", "Marino y crema": "marino crema" } },
    "chaleco-abuela": { zonas: ["Unión y bordes", "Cuadros 1", "Cuadros 2", "Cuadros 3", "Cuadros 4", "Cuadros 5"], foto: "crema mostaza salvia terracota rosaviejo mezclilla", consejo: "El color de la unión manda: en crema se ve campestre; en oscuro, los colores resaltan como un vitral.",
      combos: { "Vitral": "grafito mostaza calipso coral lavanda mezclilla", "Mar": "blanco mezclilla celeste marino calipso perla", "Otoño": "avena mostaza oliva ladrillo canela cafe", "Pastel": "blanco mantequilla menta durazno lila celeste", "Burdeos": "crema rosaviejo gris burdeo ciruela rosado" } },
    "cardigan-crochet": { zonas: ["Chaqueta", "Orillas"], foto: "mezclilla mezclilla", consejo: "Las orillas en crema le dan luz a la cara y suavizan un color oscuro.",
      combos: { "Mezclilla y crema": "mezclilla crema", "Rosa viejo y crema": "rosaviejo crema", "Oliva y mostaza": "oliva mostaza", "Crema y terracota": "crema terracota", "Ciruela y lila": "ciruela lila" } },
    "blusa-abanicos": { zonas: ["Blusa"], foto: "blanco celeste", consejo: "Para el verano, algodón en tonos claros. Sobre una polera del mismo tono el calado se ve muy fino.",
      combos: { "Crema": "avena camel", "Celeste": "celeste blanco", "Coral": "coral blanco", "Mantequilla": "mantequilla blanco", "Lila": "lila perla" } },
    "osito": { zonas: ["Osito", "Hocico"], foto: "canela crema", consejo: "Hocico claro y cuerpo de cualquier color: siempre se verá tierno.",
      combos: { "Gris y blanco": "gris blanco", "Crema y café claro": "crema beige", "Rosa viejo y crema": "rosaviejo crema", "Mezclilla y blanco": "mezclilla blanco", "Miel y crema": "mostaza crema" } },
  };

  /* ---------- Teñir la foto ---------- */
  function aLab(hex) {
    var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.substr(i, 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return rgbLab(c[0], c[1], c[2]);
  }
  function fLab(t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }
  function rgbLab(r, g, b) {
    var x = fLab((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = fLab(0.2126 * r + 0.7152 * g + 0.0722 * b), z = fLab((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  function labRgb(L, a, b) {
    var y = (L + 16) / 116, x = y + a / 500, z = y - b / 200;
    function inv(t) { return t > 0.206893 ? t * t * t : (t - 16 / 116) / 7.787; }
    x = inv(x) * 0.95047; y = inv(y); z = inv(z) * 1.08883;
    return [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z].map(function (v) {
      v = Math.max(0, Math.min(1, v));
      return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
    });
  }
  // Claridad (0 a 100) de cada nivel de gris, para no calcularla punto por punto
  var CLARIDAD = [], LINEAL = [];
  (function () {
    for (var i = 0; i < 256; i++) { var v = i / 255; LINEAL[i] = v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    for (i = 0; i <= 1000; i++) CLARIDAD[i] = Math.max(0, 116 * fLab(i / 1000) - 16);
  })();
  // Para una lana y la claridad normal de la zona: qué color le toca a cada claridad.
  // Se conservan las sombras y los brillos del tejido de la foto.
  function tabla(hex, normal) {
    var t = aLab(hex), sal = new Uint8ClampedArray(101 * 3 * 4), i;
    var fuerza = t[0] > normal ? 1 : Math.max(0.6, 1 - (normal - t[0]) / 130), techo = 98 - t[0];
    for (i = 0; i < 404; i++) {
      var d = (i / 4 - normal) * fuerza, L;
      if (d < 0) d *= Math.max(1, Math.min(2.2, 24 / normal)); // en lanas oscuras las sombras vienen muy juntas
      if (d > 0) L = t[0] + techo * (1 - Math.exp(-d / Math.max(techo, 1)));
      else L = t[0] * Math.exp(d / Math.max(t[0], 1) * (t[0] > 60 ? 1 : 1.15));
      var r = L / t[0], c = r < 1 ? 0.45 + 0.55 * r : 1 - 0.25 * Math.min(1, (r - 1) * 1.2), k = labRgb(L, t[1] * c * 0.93 + 0.8, t[2] * c * 0.93 + 3.5 * L / 100); // con un toque de la luz cálida de las fotos
      sal[i * 3] = k[0]; sal[i * 3 + 1] = k[1]; sal[i * 3 + 2] = k[2];
    }
    return sal;
  }
  function cargar(src) {
    return new Promise(function (ok, mal) {
      var i = new Image();
      i.onload = function () { ok(i); }; i.onerror = mal; i.src = src;
    });
  }
  function puntos(img, w, h, alto) {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    var x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0, w, alto || h);
    return x.getImageData(0, 0, w, h);
  }
  // Prepara la foto una sola vez: colores, claridad y zonas de lana
  function preparar(p) {
    var n = PATRONES[p.id].zonas.length;
    return Promise.all([cargar(p.foto), cargar("img/lanas/" + p.id + ".webp")]).then(function (im) {
      var w = im[0].naturalWidth, h = im[0].naturalHeight, base = puntos(im[0], w, h), d = base.data, N = w * h, i, z;
      var claro = new Uint16Array(N);
      for (i = 0; i < N; i++) claro[i] = CLARIDAD[Math.round((0.2126 * LINEAL[d[i * 4]] + 0.7152 * LINEAL[d[i * 4 + 1]] + 0.0722 * LINEAL[d[i * 4 + 2]]) * 1000)] * 4;
      var zonas = [], normales = [], alto = im[1].naturalHeight / n;
      for (z = 0; z < n; z++) {
        var c = document.createElement("canvas"); c.width = w; c.height = h;
        var x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(im[1], 0, z * alto, im[1].naturalWidth, alto, 0, 0, w, h);
        var m = x.getImageData(0, 0, w, h).data, a = new Uint8Array(N), cuenta = new Uint32Array(404), total = 0;
        for (i = 0; i < N; i++) { a[i] = m[i * 4] < 6 ? 0 : m[i * 4]; if (a[i] > 160) { cuenta[claro[i]]++; total++; } }
        for (i = 0; i < 403 && (total -= 2 * cuenta[i]) > 0; i++);
        zonas.push(a); normales.push(i / 4);
      }
      return { w: w, h: h, base: base, claro: claro, zonas: zonas, normales: normales };
    });
  }
  function tenir(f, colores, lienzo) {
    lienzo.width = f.w; lienzo.height = f.h;
    var x = lienzo.getContext("2d"), sal = new ImageData(new Uint8ClampedArray(f.base.data), f.w, f.h), d = sal.data, b = f.base.data, N = f.w * f.h;
    f.zonas.forEach(function (a, z) {
      var t = tabla(LANAS[colores[z]][1], f.normales[z]);
      for (var i = 0; i < N; i++) if (a[i]) {
        var k = a[i] / 255, j = i * 4, q = f.claro[i] * 3;
        d[j] += k * (t[q] - b[j]); d[j + 1] += k * (t[q + 1] - b[j + 1]); d[j + 2] += k * (t[q + 2] - b[j + 2]);
      }
    });
    x.putImageData(sal, 0, 0);
  }

  /* ---------- Ovillos bajo la foto ---------- */
  function lista(p) {
    var d = PATRONES[p.id];
    return [{ nombre: "Como en la foto", c: d.foto.split(" ") }].concat(Object.keys(d.combos).map(function (k) { return { nombre: k, c: d.combos[k].split(" ") }; }));
  }
  function mezclar(hex, con, k) {
    return "#" + [1, 3, 5].map(function (i) { return Math.round(parseInt(hex.substr(i, 2), 16) * (1 - k) + con * k).toString(16).padStart(2, "0"); }).join("");
  }
  // Hebras del ovillo: los colores de la prenda; si es de uno solo, claros y oscuros del mismo
  function hebras(o, n) {
    var h = o.c.slice(0, n).filter(function (c, i, t) { return t.indexOf(c) === i; }).map(function (c) { return LANAS[c][1]; }), a = h[0];
    if (h.length === 1) return [a, mezclar(a, 255, 0.35), mezclar(a, 0, 0.22), mezclar(a, 255, 0.35), mezclar(a, 0, 0.22)];
    if (h.length === 2) return [a, h[1], mezclar(a, 0, 0.22), h[1], mezclar(a, 255, 0.3)];
    return [a, h[1], h[2], h[3] || h[1], h[4] || h[2]];
  }
  function detalle(p, o) {
    var d = PATRONES[p.id];
    return "<b>" + o.nombre + "</b><ul>" + o.c.map(function (c, i) {
      return '<li><i style="background:' + LANAS[c][1] + '"></i><span><small>' + (d.zonas[i] || "Combina con") + "</small>" + LANAS[c][0] + "</span></li>";
    }).join("") + "</ul>";
  }
  function panel(p, ovillo) {
    if (!p.foto || !PATRONES[p.id]) return "";
    var d = PATRONES[p.id], l = lista(p);
    return '<div class="lanas"><div class="lanas__fila" role="group" aria-label="Colores de lana"><span>Pruebe otros colores de lana</span><div class="ovillos">' +
      l.map(function (o, i) { return ovillo({ nombre: o.nombre, h: hebras(o, d.zonas.length) }, i, i === 0); }).join("") +
      '</div></div><div class="lanas__detalle" aria-live="polite">' + detalle(p, l[0]) + '</div><p class="lanas__consejo">' + d.consejo + "</p></div>";
  }
  function conectar(vista, p) {
    var caja = vista.querySelector(".lanas");
    if (!caja) return;
    var l = lista(p), fig = vista.querySelector(".foto--ficha"), lienzo = null, lista0 = null, ultimo = 0;
    // Se empieza a preparar cuando la persona se acerca a los ovillos, para no hacer lenta la página
    function alistar() { return lista0 || (lista0 = preparar(p).catch(function () { lista0 = null; throw 0; })); }
    caja.addEventListener("pointerenter", function () { alistar().catch(function () {}); }, { once: true });
    caja.querySelectorAll("[data-ovillo]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = +b.dataset.ovillo;
        ultimo = i;
        caja.querySelectorAll("[data-ovillo]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        caja.querySelector(".lanas__detalle").innerHTML = detalle(p, l[i]);
        if (!i) { fig.classList.remove("tenida"); return; }
        fig.classList.add("tinendo");
        alistar().then(function (f) {
          if (ultimo !== i) return;
          if (!lienzo) { lienzo = document.createElement("canvas"); lienzo.setAttribute("aria-hidden", "true"); fig.querySelector("img").after(lienzo); }
          tenir(f, l[i].c, lienzo);
          fig.classList.add("tenida");
        }).catch(function () {
          if (ultimo === i) fig.classList.remove("tenida");
        }).then(function () { fig.classList.remove("tinendo"); });
      });
    });
  }
  // Foto que se está viendo ahora (para ampliarla con el color elegido)
  function fotoActual(vista, p) {
    var c = vista.querySelector(".foto--ficha.tenida canvas");
    return c ? c.toDataURL("image/jpeg", 0.9) : p.foto;
  }
  return { panel: panel, conectar: conectar, fotoActual: fotoActual, PATRONES: PATRONES, LANAS: LANAS };
})();
