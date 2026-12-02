# Chile Tejidos

Sitio educativo en español para aprender a tejer. Primera sección: **tejido a dos agujas**
(técnicas paso a paso, puntos básicos con muestras dibujadas, patrones para practicar,
calculadora de puntos, glosario y fuentes).

## Estructura

- `index.html` – página principal.
- `css/styles.css` – estilos (tema claro y oscuro).
- `js/data-dos-agujas.js` – todo el contenido de la sección dos agujas.
- `js/app.js` – lógica: filtros, búsqueda, progreso, muestras SVG y calculadora.

Para agregar otra disciplina (por ejemplo crochet), crear `js/data-crochet.js` con la misma forma.

## Ver en local

```bash
python3 -m http.server 8080
# abrir http://localhost:8080
```

## Despliegue

Sitio estático sin compilación: en Vercel se importa el repositorio con el preset "Other"
y sin comando de build.

Los textos son resúmenes con palabras propias; las fuentes consultadas están en la sección "Fuentes".
