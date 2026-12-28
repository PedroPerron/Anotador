# Anotador de truco

PWA estática sin dependencias externas ni compilación. Todos los archivos de la aplicación van juntos en la raíz del sitio.

## Publicar en GitHub Pages

1. Subí el contenido descomprimido a la raíz del repositorio en la rama `main`.
2. En **Settings → Pages → Build and deployment**, elegí **Deploy from a branch**.
3. Seleccioná **main** y **/ (root)**, guardá y esperá a que GitHub muestre la URL publicada.
4. Abrí esa URL HTTPS en Safari. Abrir el HTML como archivo local no activa el servicio sin conexión.

[Guía de GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Instalar en el iPhone

1. En Safari, tocá **Compartir → Añadir a pantalla de inicio**. Si aparece **Abrir como app web**, activalo. Tocá **Añadir**.
2. Abrí Anotador desde su ícono con conexión. Esperá unos segundos antes de desconectarte.
3. Probá sumar puntos, cerrar la app y volver a abrirla en modo avión. Hacé la primera partida directamente desde el ícono, ya que Safari y la app instalada pueden tener almacenamientos separados.

[Guía de Apple](https://support.apple.com/es-es/guide/iphone/iphea86e5236/ios)

## Uso y mantenimiento

- Nuevo partido vuelve a cero con un toque. Al alcanzar el objetivo se puede restar para corregir.
- Elegí 9, 15, 18 o 30 puntos en Opciones. Cada equipo puede seguir anotando hasta su propio límite. Al bajar el objetivo, los puntajes que lo superan se recortan al nuevo máximo.
- A 18 puntos, la línea separa dos mitades de 9. A 30, separa dos de 15.
- Compartir aplicación abre el menú del teléfono o permite copiar el enlace. Los puntajes quedan en tu dispositivo.
- Al publicar cambios, incrementá la versión de caché en `sw.js` (por ejemplo, de `v2` a `v3`). Si agregás recursos, incluilos en `files`. Volvé a abrir la app con conexión para recibir la actualización y recargá para ver los cambios.
