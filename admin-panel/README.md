# Panel de administración de A.D. Orcasitas

Panel web privado para editar `docs/app-content.json`, `docs/club-content.json`, `docs/more-content.json` y `docs/news-content.json` sin exponer el token de GitHub en el navegador.

## Arquitectura

- `admin/`: interfaz estática servida por Cloudflare Workers Assets, con formularios visuales para editar textos, secciones, patrocinadores, imágenes, enlaces y noticias.
- `worker/index.js`: autenticación GitHub, sesiones firmadas y API de lectura/escritura.
- GitHub: almacenamiento, historial y publicación posterior mediante GitHub Pages.

El panel no se debe desplegar con un token dentro de `admin/app.js`. El token de GitHub se guarda como secreto del Worker.

La edición normal se hace desde los formularios. El acordeón de opciones avanzadas permite revisar o aplicar el JSON completo cuando se necesite una estructura especial. Los botones de añadir y eliminar sirven para gestionar listas como secciones, patrocinadores, beneficios, imágenes y acciones.

## Pruebas locales

Desde la raíz del proyecto:

```bash
npm run test:admin
npm run admin:demo
```

`test:admin` comprueba en memoria el ciclo completo de alta, modificación y eliminación, incluidas las noticias. `admin:demo` sirve el panel real con una API simulada: se puede navegar, añadir una sección o noticia, editarla, publicar, recargar y probar el JSON avanzado sin tocar GitHub ni guardar cambios en disco.

## Configuración necesaria

1. Crear una cuenta gratuita de Cloudflare.
2. Crear una GitHub OAuth App en `Settings > Developer settings > OAuth Apps`.
3. Crear un token fine-grained de GitHub con permiso `Contents: Read and write` únicamente sobre `victorlopez98123124/ad-orcasitas-app`.
4. Crear el segundo usuario de GitHub y añadir ambos nombres de usuario a `ADMIN_GITHUB_USERS` separados por coma.
5. Iniciar sesión en Cloudflare y desplegar una primera vez:

```bash
npx wrangler login
npx wrangler deploy
```

6. Usar la URL `workers.dev` que muestre Wrangler como `OAUTH_REDIRECT_URI`, añadiendo `/auth/callback`, y registrar exactamente esa URL en la GitHub OAuth App.
7. Configurar los secretos del Worker:

```bash
npx wrangler secret put GITHUB_TOKEN
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put ADMIN_GITHUB_USERS
npx wrangler secret put SESSION_SECRET
npx wrangler secret put OAUTH_REDIRECT_URI
```

`SESSION_SECRET` debe ser una cadena larga y aleatoria. No se debe compartir ni guardar en el repositorio.

8. Volver a ejecutar `npx wrangler deploy`.

La URL gratuita final será la dirección `workers.dev` asignada por Cloudflare. El panel solo permite los cuatro archivos de contenido autorizados y comprueba el `sha` para no sobrescribir cambios hechos por otra persona.

## Estado actual

El código está preparado, pero no se puede activar online hasta que exista la cuenta Cloudflare, la GitHub OAuth App, el token de contenido y el nombre de usuario del segundo administrador. No hace falta enviar contraseñas por chat.
