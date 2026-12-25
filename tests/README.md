# Pruebas del panel

La prueba `scripts/test-admin-crud.mjs` trabaja sobre copias en memoria de `docs/more-content.json` y `docs/news-content.json`. Comprueba las operaciones que usa el formulario visual:

- añadir una sección editorial de prueba;
- modificar sus campos;
- añadir, modificar y eliminar un patrocinador y sus beneficios;
- añadir, modificar y eliminar una imagen;
- añadir, modificar y eliminar un enlace;
- eliminar la sección completa y comprobar que el contenido original queda intacto.
- añadir, modificar y eliminar una noticia con fecha, imagen, cuerpo y enlace.

Ejecutar desde la raíz:

```bash
npm run test:admin
```

La prueba no publica nada, no necesita GitHub ni Cloudflare y no copia noticias de terceros. La noticia de prueba es neutral y solo existe durante la ejecución.

## Prueba visual del panel

Para revisar la interfaz real del panel sin configurar OAuth, Cloudflare ni un token de GitHub:

```bash
npm run admin:demo
```

Después abre `http://localhost:3000`. El servidor demo usa los archivos actuales como datos iniciales, responde como un usuario de prueba y guarda los cambios solo en memoria. Al reiniciarlo, todo vuelve al estado original.
