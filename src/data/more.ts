export type MoreSectionKey = string;

export type MoreSponsor = {
  id: string;
  name: string;
  logoUrl?: string;
  description: string;
  benefits: readonly string[];
  linkUrl?: string;
  linkLabel?: string;
};

export type MoreMedia = {
  id: string;
  url: string;
  caption: string;
};

export type MoreAction = {
  id: string;
  label: string;
  url: string;
  icon?: string;
};

export type MoreSection = {
  key: MoreSectionKey;
  label: string;
  icon: string;
  title: string;
  intro: string;
  paragraphs: readonly string[];
  highlight?: string;
  sponsors?: readonly MoreSponsor[];
  media?: readonly MoreMedia[];
  actions?: readonly MoreAction[];
};

export type MoreContent = { sections: readonly MoreSection[] };

export const moreSections: readonly MoreSection[] = [
  {
    key: 'sponsors',
    label: 'Patrocinadores',
    icon: 'ribbon-outline',
    title: 'Ventajas para socios y simpatizantes',
    intro: 'El club reúne en esta sección las ventajas y colaboraciones vinculadas a sus patrocinadores.',
    sponsors: [
      {
        id: 'genera-iberia-asesores',
        name: 'Genera Iberia Asesores',
        logoUrl: 'https://www.adorcasitas.es/wp-content/uploads/go-x/u/1d1496ee-6ab2-48b1-84bf-46b51802227d/l0,t0,w288,h288/image.png',
        linkUrl: 'https://www.generasesores.com',
        linkLabel: 'Conocer Genera Iberia Asesores',
        description: 'Condiciones especiales para socios y simpatizantes de la A.D. Orcasitas.',
        benefits: [
          'Fiscalidad y contabilidad para autónomos: 60 € + IVA.',
          'Fiscalidad y contabilidad para empresas: 135 € + IVA.',
          '10 % de descuento en declaraciones de la Renta.',
          '10 % de descuento en administración de fincas.',
        ],
      },
      {
        id: 'clinica-dental-colaboradora',
        name: 'Clínica dental colaboradora',
        logoUrl: 'https://www.adorcasitas.es/wp-content/uploads/go-x/u/6d0184e8-c240-4bdd-8fd9-c48f8d0e04df/l4,t0,w1992,h585/image-800x235.png',
        linkUrl: 'https://www.google.com/maps/search/?api=1&query=C.%20Ordicia%2036%2C%20Usera%2C%20Madrid',
        linkLabel: 'Ver ubicación de la clínica',
        description: 'Ventajas para socios y simpatizantes en C. Ordicia 36, Usera, Madrid.',
        benefits: [
          'Revisión bucodental gratuita sin compromiso.',
          'Radiografía panorámica gratuita si el doctor la considera necesaria.',
          'Descuentos especiales en tratamientos, ortodoncia invisible e implantes.',
          'Opciones de financiación personalizada sin interés bancario.',
        ],
      },
    ],
    paragraphs: [
      'Las ventajas se aplican presentando el carnet de socio o simpatizante y están sujetas a las condiciones de cada colaborador.',
    ],
    highlight: 'Para confirmar condiciones, disponibilidad y documentación necesaria, contacta con el club a través de la sección Contacto.',
  },
  {
    key: 'ela',
    label: 'Partido ELA',
    icon: 'heart-outline',
    title: 'Partido benéfico contra la ELA',
    intro: 'La A.D. Orcasitas organiza acciones solidarias para apoyar la investigación y la atención de las personas afectadas por la Esclerosis Lateral Amiotrófica.',
    paragraphs: [
      'La Agrupación Deportiva Orcasitas organiza en Madrid un partido benéfico destinado a apoyar la investigación y la atención de las personas afectadas por la Esclerosis Lateral Amiotrófica (ELA), en colaboración con FUNDELA.',
      'La sección reúne el cartel oficial, el vídeo promocional, la información práctica para asistir y la posibilidad de adquirir camisetas firmadas por los participantes a través de la tienda online. El importe recaudado se destina íntegramente a FUNDELA.',
      'El partido se celebra en el Estadio AA.VV. Orcasitas, en la calle Camino Viejo de Villaverde, 34, Madrid. Cuando se confirme cada edición se publicarán los horarios de apertura, accesos, transporte público, aparcamiento, entradas anticipadas y accesibilidad.',
      'Las donaciones pueden realizarse directamente a través de FUNDELA, en taquilla y mediante el código QR del recinto. Tras el evento, el club publicará un resumen de recaudación para garantizar la transparencia.',
    ],
    media: [
      { id: 'ela-banner', url: 'https://www.adorcasitas.es/wp-content/uploads/go-x/u/b43f8e2b-741b-426d-b7a5-a8eb2883bad4/l8,t236,w1176,h370/image.png', caption: 'Cartel y comunicación oficial del partido benéfico.' },
      { id: 'ela-poster', url: 'https://www.adorcasitas.es/wp-content/uploads/go-x/u/b7a8c075-68f3-48b9-aa01-764f43884e54/image-455x558.png', caption: 'Cartel oficial del evento.' },
    ],
    actions: [
      { id: 'ela-video', label: 'Ver vídeo del partido', url: 'https://www.youtube.com/watch?v=hAEpuDIV8aE', icon: 'play-circle-outline' },
      { id: 'ela-promo', label: 'Ver vídeo promocional', url: 'https://www.youtube.com/watch?v=cbMb1cAi6so', icon: 'videocam-outline' },
      { id: 'fundela-donate', label: 'Donar directamente en FUNDELA', url: 'https://www.fundela.es/colabora/donar/', icon: 'heart-outline' },
    ],
    highlight: 'La información de horarios, accesos, entradas y próximas ediciones se actualizará en esta pantalla cuando esté confirmada.',
  },
  {
    key: 'solidarity',
    label: 'Página solidaria',
    icon: 'people-outline',
    title: 'Fútbol, barrio y compromiso',
    intro: 'La A.D. Orcasitas entiende el fútbol como una herramienta de unión y apoyo al barrio.',
    paragraphs: [
      'La solidaridad forma parte de la identidad de la Agrupación Deportiva Orcasitas y se refleja en su manera de trabajar día a día. El club mantiene una relación activa con su barrio en Madrid y fomenta acciones basadas en la ayuda mutua, la participación y la cercanía.',
      'A través de sus equipos, sus actividades y su tienda de artículos de fútbol, el club colabora en campañas y proyectos que apoyan a distintas causas sociales y a familias que necesitan respaldo.',
      'Esta labor convierte la vida del club en un espacio de encuentro donde aficionados, jugadores y vecinos participan con un objetivo común: generar un impacto positivo en el entorno y promover una convivencia más solidaria.',
      'La campaña de Marcos busca ayudar a conseguir una furgoneta adaptada, financiar terapias especializadas y realizar adaptaciones básicas en el hogar. Los fondos se destinan íntegramente a mejorar su calidad de vida.',
    ],
    media: [
      { id: 'marcos-campaign', url: 'https://www.adorcasitas.es/wp-content/uploads/go-x/u/05088c81-4064-43ae-9f3f-c2b63cff5326/l0,t0,w1254,h1254/image-768x768.png', caption: 'Campaña solidaria para ayudar a Marcos.' },
      { id: 'solidarity-banner', url: 'https://www.adorcasitas.es/wp-content/uploads/go-x/u/e192b6de-2f66-4f21-b057-07c6ba662af4/l0,t0,w1898,h829/image-1366x597.png', caption: 'La comunidad Orcasitas participa en acciones solidarias.' },
    ],
    actions: [
      { id: 'marcos-donate', label: 'Donación a Marcos', url: 'https://donio.es/contribucion/130', icon: 'heart-outline' },
    ],
    highlight: 'Las campañas solidarias se desarrollan junto a las familias y entidades responsables de cada iniciativa, facilitando la difusión y la participación de la comunidad Orcasitas.',
  },
  {
    key: 'legal',
    label: 'Aviso legal',
    icon: 'document-text-outline',
    title: 'Información legal',
    intro: 'Información general sobre la titularidad, el uso y los contenidos de la aplicación y de los canales oficiales del club.',
    paragraphs: [
      'En cumplimiento con el deber de información dispuesto en la Ley 34/2002 de Servicios de la Sociedad de la Información y el Comercio Electrónico (LSSI-CE), esta página web es titularidad de GENERA ASESORES.',
      'Todos los contenidos de la web y de la aplicación —textos, fotografías, gráficos, imágenes, tecnología, software, enlaces, contenidos audiovisuales o sonoros, diseño gráfico y código fuente— así como las marcas y demás signos distintivos son propiedad de la Agrupación Deportiva Orcasitas o de terceros. El uso de la aplicación no transmite ningún derecho sobre ellos.',
      'La persona usuaria se compromete a hacer un uso correcto de la aplicación conforme a la ley, este aviso legal y las condiciones o instrucciones que resulten aplicables. Responderá frente a la A.D. Orcasitas y frente a terceros de los daños que cause por incumplir estas obligaciones.',
      'La información deportiva puede proceder de fuentes federativas y de proveedores externos. El club procurará mantenerla actualizada, aunque puede haber cambios, errores o indisponibilidades ajenas a su control.',
      'Este aviso legal se rige íntegramente por la legislación española. Para resolver cualquier conflicto relativo a su interpretación o aplicación, la persona usuaria se somete a la jurisdicción de los tribunales de Madrid (España).',
    ],
  },
  {
    key: 'privacy',
    label: 'Política de privacidad',
    icon: 'lock-closed-outline',
    title: 'Protección de datos',
    intro: 'La A.D. Orcasitas trata los datos personales conforme al Reglamento General de Protección de Datos y a la normativa española aplicable.',
    paragraphs: [
      'La recogida y el tratamiento automatizado de datos personales tienen como finalidad mantener la relación con socios, familias, jugadores y personas interesadas, así como realizar tareas de información, formación, asesoramiento y otras actividades propias de la A.D. Orcasitas.',
      'Los datos únicamente se cederán a las entidades necesarias para cumplir las finalidades anteriores o cuando exista una obligación legal. Los datos no se comunicarán a terceros ajenos a la A.D. Orcasitas salvo obligación legal.',
      'La persona usuaria puede ejercer sus derechos de acceso, oposición, rectificación, supresión, limitación y portabilidad mediante correo electrónico a info@adorcasitas.com o en Calle Camino Viejo de Villaverde S/N, 28041 Madrid.',
      'La persona usuaria declara que los datos facilitados son ciertos y correctos y se compromete a mantenerlos actualizados, comunicando cualquier cambio a la A.D. Orcasitas.',
      'Los datos se tratarán para atender solicitudes, mantener la relación y prestar los servicios o información solicitados. Los campos obligatorios deberán cumplimentarse para poder atender cada petición.',
      'La persona usuaria puede oponerse al envío de comunicaciones comerciales por cualquier vía y en cualquier momento, remitiendo un correo a la dirección indicada.',
      'Los datos personales se conservarán mientras se mantenga la relación o no se solicite su supresión, y durante los plazos de los que puedan derivarse responsabilidades legales.',
      'Si los datos se facilitan de forma errónea o incompleta, la A.D. Orcasitas no podrá atender la solicitud ni proporcionar la información o el servicio solicitado.',
      'En relación con los contenidos alojados y los servicios de terceros, la persona usuaria es responsable de respetar la normativa de protección de datos, propiedad intelectual, comercio electrónico y demás legislación aplicable.',
      'La A.D. Orcasitas dispone de los derechos de explotación y propiedad intelectual necesarios sobre el software y los contenidos propios. No se permite la reproducción, publicación o uso no estrictamente privado de los contenidos sin consentimiento previo y por escrito.',
      'Las comunicaciones comerciales no solicitadas no se enviarán por medios electrónicos. Cuando exista una relación contractual previa, podrán enviarse comunicaciones sobre productos o servicios similares, y la persona usuaria podrá solicitar que cesen tras acreditar su identidad.',
    ],
    highlight: 'La aplicación conservará esta información actualizada cuando el club publique cambios oficiales en su política.',
  },
] as const;
