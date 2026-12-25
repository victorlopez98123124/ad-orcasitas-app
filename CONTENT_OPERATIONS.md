# Contenido remoto de A.D. Orcasitas

La app separa el contenido editable del código. Las fuentes se consultan al iniciar y al volver a primer plano, y la última versión válida se conserva en caché para trabajar sin conexión.

Antes de publicar un cambio en `docs/`, ejecuta `npm run validate:content`. GitHub Actions repite automáticamente esa validación en cada push o pull request que afecte al contenido.

## Fuentes

- `EXPO_PUBLIC_COMPETITION_URL`: equipos, categorías, grupos, escudos, partidos, resultados y clasificación.
- `EXPO_PUBLIC_APP_CONTENT_URL`: nombre, logo, pestañas y textos de interfaz.
- `EXPO_PUBLIC_CLUB_CONTENT_URL`: historia, contacto, dirección, teléfono, correo y redes.
- `EXPO_PUBLIC_MORE_CONTENT_URL`: secciones, patrocinadores, imágenes, textos y acciones de “Más”.
- `EXPO_PUBLIC_NEWS_CONTENT_URL`: noticias con título, fecha, resumen, cuerpo, imagen y enlace opcionales.

## Añadir o quitar contenido

En `more-content.json`, `sections` es una lista abierta. Para añadir una sección se añade un objeto con `key`, `label`, `icon`, `title`, `intro` y `paragraphs`. Para quitarla se elimina ese objeto; la app no vuelve a insertar la sección empaquetada cuando el JSON remoto es válido.

Los patrocinadores viven dentro de `sponsors`. Cada uno puede tener `logoUrl`, `linkUrl`, `linkLabel`, descripción y una lista de ventajas. Para añadir o retirar un patrocinador solo se modifica esa lista.

Las noticias viven en `news-content.json`. Cada elemento de `items` necesita `id`, `title`, `summary`, `publishedAt` y `body`; `imageUrl`, `linkUrl` y `linkLabel` son opcionales. Se muestran dentro de “Más” y cada noticia tiene su propia pantalla de detalle.

```json
{
  "title": "Noticias",
  "intro": "Actualidad y comunicados de la A.D. Orcasitas.",
  "emptyText": "Todavía no hay noticias publicadas.",
  "items": [
    {
      "id": "noticia-1",
      "title": "Título de la noticia",
      "summary": "Resumen breve para la tarjeta.",
      "publishedAt": "2026-01-15",
      "body": ["Primer párrafo de la noticia."],
      "imageUrl": "https://dominio-publico.example/imagen.jpg",
      "linkUrl": "https://dominio-publico.example/noticia",
      "linkLabel": "Más información"
    }
  ]
}
```

```json
{
  "sections": [
    {
      "key": "nuevo-contenido",
      "label": "Nueva sección",
      "icon": "sparkles-outline",
      "title": "Título de la sección",
      "intro": "Resumen que aparece en el menú.",
      "paragraphs": ["Texto completo de la sección."],
      "media": [
        {
          "id": "imagen-1",
          "url": "https://dominio-publico.example/imagen.jpg",
          "caption": "Descripción de la imagen."
        }
      ],
      "actions": [
        {
          "id": "enlace-1",
          "label": "Más información",
          "url": "https://dominio-publico.example",
          "icon": "open-outline"
        }
      ]
    }
  ]
}
```

Los JSON deben publicarse en URLs estables. Cambiar el contenido de esas URLs no requiere recompilar la app. Cambiar código, estructura visual o funciones nativas sí requiere una nueva versión.
