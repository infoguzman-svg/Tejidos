# Cómo actualizar la web Chile Tejidos

La web se publica sola: cada vez que subes un cambio a GitHub, Vercel la vuelve a publicar en más o menos 1 minuto.

## Opción A: desde el navegador (lo más simple)

1. Entra a https://github.com/infoguzman-svg/Tejidos
2. Abre el archivo que quieres cambiar y pulsa el lápiz (Edit).
3. Haz el cambio y abajo pulsa **Commit changes**.
4. Espera un minuto y recarga la web.

Para subir una imagen: entra a la carpeta `img`, pulsa **Add file → Upload files**, arrastra la imagen y pulsa **Commit changes**.

## Opción B: con GitHub Desktop

1. Edita los archivos en la carpeta `Escritorio\PROYECTOS IA\chile-tejidos`.
2. En GitHub Desktop, los cambios aparecen en la pestaña **Changes**.
3. Abajo a la izquierda escribe un resumen (ej. "Nuevo patrón de bufanda") y pulsa **Commit to main**.
4. Arriba pulsa **Push origin**. Listo.

## Opción C: desde PowerShell

La carpeta está en `Escritorio\PROYECTOS IA\chile-tejidos`.

1. Edita los archivos (con el Bloc de notas, VS Code o pidiéndoselo a Claude).
2. Abre PowerShell en esa carpeta y escribe:

```powershell
git add .
git commit -m "Describe aquí el cambio"
git push
```

3. Espera un minuto y recarga la web.

Si antes cambiaste algo desde el navegador, ejecuta primero `git pull` para traer ese cambio.

## ¿Qué archivo cambio?

- Textos de las lecciones, puntos y patrones: `js/data-dos-agujas.js`
- Colores y tamaños: `css/styles.css`
- Título de la página, menú y pie: `index.html`
- Logos: carpeta `img`

## Si algo sale mal

En Vercel, pestaña **Deployments**, puedes elegir una versión anterior que funcionaba y pulsar **Promote to Production** para volver atrás al instante.
