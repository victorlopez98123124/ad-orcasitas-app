# A.D. Orcasitas · App móvil

Prototipo inicial de la app oficial de A.D. Orcasitas para Android e iOS.

## Alcance del prototipo

- Navegación propia con Competición como pantalla principal, Club (Inicio + Historia), Contacto y Más.
- Submenú de competición con próximos partidos, clasificación, resultados, calendario y equipos.
- Selector tipo picklist para cambiar de equipo sin abandonar la sección de competición.
- Datos de competición desde el `data.json` publicado por el portal existente.
- Caché local del último JSON válido para tolerar cortes de conexión.
- Contenido del club, la sección Más y la configuración visible de la app desacoplados y preparados para JSON remoto.
- Sin WebView, scraping, usuarios, notificaciones ni vídeo.

## Desarrollo

```bash
npm install
npm run typecheck
npm run validate:content
npm start
```

Después se puede abrir el proyecto con Expo Go escaneando el QR que muestra Expo.

## Contenido remoto

Las URLs iniciales son:

`https://competicion-ad-orcasitas.pages.dev/data.json`

Se puede cambiar con `EXPO_PUBLIC_COMPETITION_URL`. El repositorio incluye una publicación de GitHub Pages en `docs/` con contenido editable:

- `https://victorlopez98123124.github.io/ad-orcasitas-app/app-content.json`
- `https://victorlopez98123124.github.io/ad-orcasitas-app/club-content.json`
- `https://victorlopez98123124.github.io/ad-orcasitas-app/more-content.json`
- `https://victorlopez98123124.github.io/ad-orcasitas-app/news-content.json`

La app ya usa esas cuatro URLs por defecto. Las variables `EXPO_PUBLIC_APP_CONTENT_URL`, `EXPO_PUBLIC_CLUB_CONTENT_URL`, `EXPO_PUBLIC_MORE_CONTENT_URL` y `EXPO_PUBLIC_NEWS_CONTENT_URL` permiten sustituirlas por otro alojamiento si el club lo necesita. Ahí se pueden cambiar el nombre, logo, pestañas, textos de interfaz, competición, Club, Contacto, Historia, patrocinadores, Partido ELA, página solidaria, aviso legal, política de privacidad y noticias.

Los JSON publicados deben mantener la forma descrita en `src/types/app.ts`, `src/types/content.ts`, `src/data/more.ts` y `src/types/news.ts`. Para añadir o quitar una sección de “Más”, edita el array `sections`; para añadir o quitar un patrocinador, edita el array `sponsors`; para gestionar noticias, edita `news-content.json` desde el panel.

La app consulta estas fuentes al iniciar y al volver a primer plano, guarda la última versión válida y la utiliza si no hay conexión. Así se pueden cambiar contenidos, datos deportivos, logos, patrocinadores, enlaces y textos sin pasar por App Store o Google Play.

Las respuestas remotas se validan, tienen un timeout de seguridad y completan los campos opcionales con valores locales. La app también protege la caché ante JSON corrupto, evita que una respuesta antigua sobrescriba una más reciente y ofrece fallbacks para enlaces e imágenes que no estén disponibles.

La app consume datos y contenido, nunca código ejecutable remoto. Las nuevas funciones nativas seguirán requiriendo una versión publicada de la app.

Para el recorrido de prueba con Expo Go, consulta [`docs/expo-go-checklist.md`](docs/expo-go-checklist.md). Los JSON de GitHub Pages se validan automáticamente con GitHub Actions antes de aceptar cambios.

## Identidad y builds

La configuración nativa ya incluye el escudo oficial como icono, splash screen y foreground del icono adaptativo de Android. El fondo usa el azul `#112548` definido en el tema de la app. Los archivos están en `assets/` y la configuración en `app.json`.

También queda preparado `eas.json` con perfiles `development`, `preview` y `production`. Para generar una build real todavía hace falta iniciar sesión en una cuenta Expo/EAS y, para publicar, configurar las cuentas y credenciales de Apple Developer y Google Play Console.

## Panel de administración

La primera versión del panel privado está en [`admin-panel/`](admin-panel/). Está preparada para desplegarse gratis como Cloudflare Worker con assets estáticos, autenticación de GitHub y escritura segura de los cuatro JSON editables. La configuración de Cloudflare, OAuth y secretos está documentada en [`admin-panel/README.md`](admin-panel/README.md).

Para probar el panel sin cuentas externas, ejecuta `npm run admin:demo` y abre `http://localhost:3000`. Es una simulación segura: carga los JSON actuales, permite usar los formularios visuales y conserva los cambios únicamente en memoria. Para comprobar automáticamente las operaciones de alta, edición y baja usa `npm run test:admin`; la prueba no modifica `docs/`.
