# Paquete de contenido remoto

Estos archivos son borradores publicables. No se conectan automáticamente al preview porque las URLs públicas todavía no están decididas.

## Publicación prevista

1. Publicar cada JSON en una URL HTTPS estable.
2. Configurar una sola vez las variables `EXPO_PUBLIC_APP_CONTENT_URL`, `EXPO_PUBLIC_CLUB_CONTENT_URL`, `EXPO_PUBLIC_MORE_CONTENT_URL` y `EXPO_PUBLIC_NEWS_CONTENT_URL`.
3. A partir de ese momento, editar los JSON actualiza la app al abrirla o al volver desde segundo plano.

Los datos deportivos siguen usando `EXPO_PUBLIC_COMPETITION_URL` y su formato actual.

## Archivos

- `app-content.example.json`: configuración visible y textos de interfaz.
- `club-content.example.json`: contacto y contenido institucional.
- `more-content.example.json`: secciones, patrocinadores, imágenes y acciones.
- `news-content.example.json`: noticias y sus detalles.

Los archivos `.example.json` son una plantilla para el contenido definitivo. Antes de publicar deben revisarse los textos legales, los enlaces y los datos de contacto con el club.
