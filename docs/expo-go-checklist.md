# Checklist de prueba con Expo Go

## Preparación

1. Instalar Expo Go en el teléfono.
2. Ejecutar `npm install` y `npm start` en el ordenador.
3. Escanear el QR desde Expo Go con el teléfono conectado a la misma red.
4. Confirmar que el teléfono puede acceder a internet.

## Recorrido funcional

- [ ] Se abre Competición como pantalla principal.
- [ ] El selector muestra equipo, categoría y grupo.
- [ ] Se ven escudos y próximos partidos.
- [ ] Se puede navegar por Próximos, Clasificación, Resultados, Calendario y Equipos.
- [ ] Se pueden cambiar las jornadas anterior/siguiente en Resultados.
- [ ] La dirección de un partido abre Maps.
- [ ] Club muestra historia y contenido remoto.
- [ ] Contacto abre teléfono, correo, web y redes cuando están disponibles.
- [ ] Más abre Patrocinadores, Partido ELA, Página solidaria, Aviso legal y Política de privacidad.
- [ ] Al tocar Más desde una subsección se vuelve al menú de Más.

## Actualización remota

1. Editar un texto en uno de los JSON de `docs/`.
2. Ejecutar `npm run validate:content`.
3. Publicar el cambio en `main`.
4. Cerrar y volver a abrir la app o enviarla a segundo plano y recuperarla.
5. Confirmar que aparece el nuevo contenido.

Expo Go sirve para probar navegación, diseño y contenido remoto. La splash screen, el icono final y la firma de las aplicaciones se deben comprobar en una build propia de Android/iOS.
