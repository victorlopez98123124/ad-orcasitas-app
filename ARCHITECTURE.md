# Arquitectura del prototipo

## Capas

- `app/`: rutas y navegación Expo Router. La app prioriza Competición y agrupa Inicio + Historia en Club, junto con Contacto y Más.
- `src/components/`: componentes visuales reutilizables.
- `src/hooks/`: estado de carga y refresco de datos para las pantallas.
- `src/services/`: acceso a JSON remoto y caché local con AsyncStorage.
- `src/types/`: contratos TypeScript para competición, configuración visible y contenidos del club.
- `src/data/`: contenido provisional empaquetado para que la primera ejecución no dependa de la red.

## Fuente de datos

La competición consume el `data.json` ya publicado por el portal de A.D. Orcasitas. La app no consulta la RFFM ni hace scraping.

La configuración visible de la app puede publicarse como `app-content.json`, el contenido editorial del Club como `club-content.json` y el de “Más” como `more-content.json`, configurados mediante `EXPO_PUBLIC_APP_CONTENT_URL`, `EXPO_PUBLIC_CLUB_CONTENT_URL` y `EXPO_PUBLIC_MORE_CONTENT_URL`. La competición sigue su `data.json`. Todo son datos, nunca código ejecutable.

## Caché y fallos

1. Se intenta cargar cada JSON remoto al iniciar y al volver a primer plano.
2. Si es válido, se guarda como último estado conocido.
3. Si falla la red, se usa la última copia válida.
4. Si todavía no hay copia, se usa el contenido provisional empaquetado.

## Evolución prevista

Las siguientes fases pueden añadir pantallas y contratos sin rehacer la navegación:

- historia y galerías;
- todos los equipos, calendarios y patrocinadores;
- noticias y enlaces de vídeo;
- CMS o panel de contenidos para editar todos los JSON sin tocar la app;
- notificaciones y funciones nativas, que sí requerirán publicar una nueva versión.

La actualización en caliente cubre contenido, datos, imágenes, enlaces, etiquetas, textos, patrocinadores y configuración visible. Cambiar código de negocio, diseño estructural, dependencias o capacidades nativas requiere publicar una nueva versión.
