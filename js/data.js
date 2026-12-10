"use strict";

/**
 * IHCAFE Coffee Shop — Catálogo de regiones cafetaleras y carta gastronómica.
 * Basado en la propuesta institucional del Instituto Hondureño del Café (@ihcafecoffeeshophn).
 */
window.IHCAFE_DATA = {
  regions: [
    {
      id: "copan",
      name: "Copán",
      altitude: "1,000 – 1,500 m s. n. m.",
      profile: "Chocolate oscuro, caramelo, avellana tostada",
      roast: "Medio-oscuro",
      method: "Espresso / Prensa Francesa",
      description:
        "Cafés de cuerpo cremoso y dulzor prolongado procedentes del occidente hondureño. Su baja acidez y notas de cacao lo convierten en la base predilecta para bebidas con leche texturizada."
    },
    {
      id: "opalaca",
      name: "Opalaca",
      altitude: "1,100 – 1,500 m s. n. m.",
      profile: "Uva roja, frutos del bosque, acidez cítrica delicada",
      roast: "Medio",
      method: "V60 / Chemex",
      description:
        "Cultivado en zonas montañosas de Intibucá y Lempira. Destaca por una acidez brillante y elegante, con un postgusto limpio que resalta en métodos de filtrado manual."
    },
    {
      id: "montecillos",
      name: "Montecillos",
      altitude: "1,200 – 1,600 m s. n. m.",
      profile: "Durazno, naranja dulce, caramelo, flor de cafeto",
      roast: "Medio",
      method: "Kalita Wave / V60",
      description:
        "Reconocida por lotes de estricta altura (SHG). Ofrece una taza sedosa, balanceada y aromática, frecuente en competencias nacionales de calidad."
    },
    {
      id: "comayagua",
      name: "Comayagua",
      altitude: "1,000 – 1,500 m s. n. m.",
      profile: "Cítricos dulces, miel de caña, almendra",
      roast: "Medio",
      method: "Espresso / AeroPress",
      description:
        "Grano versátil de acidez viva y dulzor natural. Ideal tanto en extracción de espresso limpio como en bebidas frías de barra."
    },
    {
      id: "agalta",
      name: "Agalta",
      altitude: "1,100 – 1,450 m s. n. m.",
      profile: "Frutas tropicales, panela, chocolate con leche",
      roast: "Medio",
      method: "Chemex / Goteo",
      description:
        "Originario del corredor oriental en Olancho. Presenta un perfil aromático complejo y un cuerpo redondo muy apreciado por paladares clásicos."
    },
    {
      id: "el-paraiso",
      name: "El Paraíso",
      altitude: "1,000 – 1,400 m s. n. m.",
      profile: "Cítricos suaves, nuez, caramelo tostado",
      roast: "Medio-oscuro",
      method: "Espresso / Moka",
      description:
        "Taza equilibrada, dulce y consistente. Su perfil achocolatado y amable armoniza con repostería horneada y paninis de la casa."
    }
  ],

  categories: [
    "Todos",
    "Café y Métodos",
    "Bebidas Frías",
    "Desayunos",
    "Paninis y Entradas",
    "Cortes Gourmet",
    "Repostería"
  ],

  menuItems: [
    {
      id: "espresso-doble",
      name: "Espresso Doble Institucional",
      category: "Café y Métodos",
      price: "L. 55",
      tag: "Tueste en casa",
      featured: true,
      description: "Extracción doble calibrada con micro-lotes de temporada de Copán o Montecillos."
    },
    {
      id: "metodo-v60",
      name: "Método Filtrado V60 / Chemex",
      category: "Café y Métodos",
      price: "L. 85",
      tag: "Región a elección",
      featured: true,
      description: "Preparación manual en mesa para resaltar la claridad aromática de nuestras seis regiones."
    },
    {
      id: "capuchino-clasico",
      name: "Capuchino de Especialidad",
      category: "Café y Métodos",
      price: "L. 75",
      tag: "Barra de espresso",
      featured: false,
      description: "Espresso doble cubierto con leche vaporizada de microespuma fina y cacao hondureño."
    },
    {
      id: "latte-vainilla-cardamomo",
      name: "Latte Artesanal de la Casa",
      category: "Café y Métodos",
      price: "L. 85",
      tag: "Barra de espresso",
      featured: false,
      description: "Leche sedosa infusionada con reducción natural de vainilla o cardamomo sobre espresso."
    },
    {
      id: "cold-brew-naranja",
      name: "Cold Brew Cítrico de Altura",
      category: "Bebidas Frías",
      price: "L. 85",
      tag: "Extracción en frío 18h",
      featured: true,
      description: "Infusión en frío de grano de Opalaca servida sobre hielo cristalino y piel de naranja."
    },
    {
      id: "granizado-cafe",
      name: "Granizado de Espresso IHCAFE",
      category: "Bebidas Frías",
      price: "L. 95",
      tag: "Fríos de barra",
      featured: false,
      description: "Bebida frappé equilibrada con espresso recién extraído, crema ligera y cacao amargo."
    },
    {
      id: "smoothie-frutos",
      name: "Smoothie de Frutos Rojos o Mango",
      category: "Bebidas Frías",
      price: "L. 90",
      tag: "Fruta natural",
      featured: false,
      description: "Batido refrescante de fruta natural de temporada, sin jarabes artificiales."
    },
    {
      id: "desayuno-hondureno",
      name: "Desayuno Tradicional de Altura",
      category: "Desayunos",
      price: "L. 175",
      tag: "Mañanas",
      featured: true,
      description: "Huevos al gusto, frijoles molidos de la casa, plátano maduro, queso fresco, aguacate y tortillas."
    },
    {
      id: "tostada-aguacate-huevo",
      name: "Tostada Artesanal de Aguacate",
      category: "Desayunos",
      price: "L. 155",
      tag: "Pan de masa madre",
      featured: false,
      description: "Pan rústico tostado con aguacate majado, huevo pochado, semillas tostadas y aceite de oliva."
    },
    {
      id: "panini-pavo-pesto",
      name: "Panini de Pavo, Queso y Pesto",
      category: "Paninis y Entradas",
      price: "L. 165",
      tag: "Prensado al momento",
      featured: true,
      description: "Pechuga de pavo horneada, queso mozzarella fundido, tomate confitado y pesto de albahaca."
    },
    {
      id: "panini-res-caramelizada",
      name: "Panini de Res y Cebolla Caramelizada",
      category: "Paninis y Entradas",
      price: "L. 185",
      tag: "Prensado al momento",
      featured: false,
      description: "Láminas de res sazonadas, reducción balsámica, queso provolone y rúcula fresca."
    },
    {
      id: "tabla-para-picar",
      name: "Tabla Institucional para Picar",
      category: "Paninis y Entradas",
      price: "L. 290",
      tag: "Para compartir",
      featured: false,
      description: "Selección de quesos maduros, embutidos artesanales, pan tostado, aceitunas y dip de la casa."
    },
    {
      id: "corte-churrasco-cafe",
      name: "Corte Gourmet en Reducción de Café",
      category: "Cortes Gourmet",
      price: "L. 360",
      tag: "Cocina de autor",
      featured: true,
      description: "Corte de res sellado a la parrilla con glaseado sutil de espresso, vegetales asados y puré rústico."
    },
    {
      id: "filete-pollo-hierbas",
      name: "Pechuga Grillada a las Finas Hierbas",
      category: "Cortes Gourmet",
      price: "L. 245",
      tag: "Almuerzos",
      featured: false,
      description: "Pechuga jugosa marinada en hierbas aromáticas, acompañada de ensalada verde y papas al horno."
    },
    {
      id: "cheesecake-clasico",
      name: "Cheesecake Horneado de la Casa",
      category: "Repostería",
      price: "L. 110",
      tag: "Vitrina del día",
      featured: true,
      description: "Textura cremosa sobre base crujiente de galleta, servido natural o con coulis de frutos rojos."
    },
    {
      id: "tarta-chocolate-cafe",
      name: "Tarta de Chocolate Amargo y Espresso",
      category: "Repostería",
      price: "L. 105",
      tag: "Vitrina del día",
      featured: false,
      description: "Bizcocho húmedo de cacao hondureño con ganache ligero perfumado con espresso institucional."
    }
  ]
};
