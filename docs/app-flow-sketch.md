# Boceto inicial de la app

Este documento es un esquema de conversación para el cliente. No representa el diseño final ni fija todavía el look and feel.

## Pestañas principales

```text
┌─────────────────────────────────────────────────────────────┐
│                    A.D. ORCASITAS                          │
├─────────────────────────────────────────────────────────────┤
│  COMPETICIÓN   │   CLUB   │   CONTACTO   │      MÁS         │
└─────────────────────────────────────────────────────────────┘
```

## Flujo general

```mermaid
flowchart TD
  A[Entrada en la app] --> B[Competición]
  B --> B1[Próximos partidos]
  B --> B2[Clasificación]
  B --> B3[Resultados por jornada]
  B --> B4[Calendario]
  B --> B5[Equipos]
  B --> S[Selector de equipo]
  S --> B

  A --> C[Club]
  C --> C1[Presentación]
  C --> C2[Historia]

  A --> D[Contacto]
  D --> D1[Teléfono, correo y dirección]
  D --> D2[Redes sociales]

  A --> E[Más]
  E --> E1[Patrocinadores]
  E --> E2[Partido ELA]
  E --> E3[Página solidaria]
  E --> E4[Aviso legal]
  E --> E5[Política de privacidad]
  E1 --> E
  E2 --> E
  E3 --> E
  E4 --> E
  E5 --> E
```

## Bocetos de cada pestaña

```text
COMPETICIÓN
┌─────────────────────────────┐
│ Equipo seleccionado         │
│ Próximo partido             │
│                             │
│ [Próximos] [Clasificación]  │
│ [Resultados] [Calendario]   │
│ [Equipos]                   │
└─────────────────────────────┘

CLUB
┌─────────────────────────────┐
│ Presentación del club       │
│ Historia y valores          │
└─────────────────────────────┘

CONTACTO
┌─────────────────────────────┐
│ Teléfono                    │
│ Correo                      │
│ Dirección / Maps            │
│ Redes sociales              │
└─────────────────────────────┘

MÁS
┌─────────────────────────────┐
│ Patrocinadores              │
│ Partido ELA                 │
│ Página solidaria            │
│ Aviso legal                 │
│ Política de privacidad      │
└─────────────────────────────┘
```

## Contenido remoto previsto

La estructura permite que las secciones, patrocinadores, imágenes, textos y enlaces se añadan o retiren mediante contenido remoto. La decisión visual definitiva se tomará después del feedback del cliente.
