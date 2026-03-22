import type { CopyRequest, GeneratedCopy } from "./types";

// Simulates a delay like a real API call
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const templates = {
  luxury: {
    en: {
      headlines: [
        "Experience Unparalleled Luxury Living",
        "Where Elegance Meets Exclusivity",
        "The Pinnacle of Refined Living",
        "Ultra-Luxury. Incomparable Views.",
      ],
      bodies: [
        "{title} — {beds}-bedroom masterpiece starting at {price}. Private amenities and world-class finishes await.",
        "Rare opportunity in {location}. {type} offering {beds} beds, {features}. Inquire for private showing.",
        "Discover {title} — an exclusive {type} in {location}. {beds} bedrooms, curated interiors, {feature1} and more.",
      ],
      ctas: [
        "Schedule a Private Tour",
        "Request Exclusive Details",
        "Speak with Our Specialist",
      ],
    },
    es: {
      headlines: [
        "El Lujo que Mereces está Aquí",
        "Exclusividad sin Igual en {location}",
        "La Cima del Estilo de Vida",
      ],
      bodies: [
        "{title} — {beds} habitaciones desde {price}. Acabados de primer nivel y amenidades privadas.",
        "Oportunidad exclusiva en {location}. {type} de {beds} cuartos con {features}.",
      ],
      ctas: ["Solicitar Visita Privada", "Más Información", "Habla con un Experto"],
    },
    pt: {
      headlines: [
        "Luxo Incomparável em {location}",
        "Viva o Extraordinário",
        "Uma Residência Para Poucos Privilegiados",
      ],
      bodies: [
        "{title} — {beds} quartos a partir de {price}. Acabamentos de altíssimo nível e localização privilegiada.",
        "Oportunidade única em {location}. {type} de {beds} quartos com {features}.",
      ],
      ctas: ["Agendar Visita Exclusiva", "Solicitar Informações", "Falar com Especialista"],
    },
  },
  modern: {
    en: {
      headlines: [
        "Modern Design Meets Prime Location",
        "Your New Urban Sanctuary",
        "Bold Architecture. Smart Living.",
      ],
      bodies: [
        "{title} — brand-new {type} with {beds} beds and cutting-edge design in {location}.",
        "Live differently. {title} redefines modern living with {features} in the heart of {location}.",
      ],
      ctas: ["Book a Tour", "See Floor Plans", "Get Pricing"],
    },
    es: {
      headlines: [
        "Diseño Moderno. Ubicación Premium.",
        "Tu Nuevo Hogar Urbano",
        "Arquitectura Audaz en {location}",
      ],
      bodies: [
        "{title} — {type} de {beds} cuartos con diseño vanguardista en {location}.",
      ],
      ctas: ["Ver el Proyecto", "Solicitar Planos", "Consultar Precios"],
    },
    pt: {
      headlines: ["Design Moderno. Localização Perfeita.", "Seu Lar no Coração da Cidade"],
      bodies: [
        "{title} — {type} de {beds} quartos com design contemporâneo em {location}.",
      ],
      ctas: ["Agendar Visita", "Ver Planta", "Consultar Preços"],
    },
  },
  family: {
    en: {
      headlines: [
        "The Perfect Home for Your Growing Family",
        "Space, Comfort & Community",
        "Where Memories Are Made",
      ],
      bodies: [
        "{title} — a spacious {beds}-bedroom {type} in family-friendly {location}. {features}.",
        "Make {location} home. {title} offers {beds} beds, great schools nearby, and {feature1}.",
      ],
      ctas: ["Schedule a Visit", "Learn More", "Talk to an Agent"],
    },
    es: {
      headlines: ["El Hogar Ideal para tu Familia", "Espacio, Confort y Comunidad"],
      bodies: [
        "{title} — {type} de {beds} cuartos en {location}. Ideal para familias.",
      ],
      ctas: ["Agendar Visita", "Más Información"],
    },
    pt: {
      headlines: ["O Lar Perfeito para sua Família", "Espaço e Conforto em {location}"],
      bodies: [
        "{title} — {type} de {beds} quartos em {location}. Ideal para famílias.",
      ],
      ctas: ["Agendar Visita", "Saiba Mais"],
    },
  },
  investment: {
    en: {
      headlines: [
        "High-Yield Investment Opportunity",
        "Smart Money Moves to {location}",
        "Your Portfolio's Next Power Move",
      ],
      bodies: [
        "{title} — {beds}-bed {type} in high-demand {location} market. Strong rental yield and appreciation potential.",
        "Investment-grade property in {location}. {title}: {beds} beds at {price}. Prime ROI opportunity.",
      ],
      ctas: ["Get ROI Analysis", "Speak with an Advisor", "Download Investment Report"],
    },
    es: {
      headlines: ["Inversión Inteligente en {location}", "Alta Rentabilidad Garantizada"],
      bodies: [
        "{title} — {type} de {beds} cuartos en {location}. Alto potencial de valorización.",
      ],
      ctas: ["Solicitar Análisis de Rentabilidad", "Hablar con Asesor"],
    },
    pt: {
      headlines: ["Investimento Sólido em {location}", "Alta Rentabilidade no Mercado Premium"],
      bodies: [
        "{title} — {type} de {beds} quartos em {location}. Excelente potencial de valorização.",
      ],
      ctas: ["Solicitar Análise de Retorno", "Falar com Consultor"],
    },
  },
};

const hashtagSets = {
  luxury: ["#LuxuryRealEstate", "#LuxuryLiving", "#MiamiLuxury", "#FinestHomes", "#UltraLuxury"],
  modern: ["#ModernLiving", "#UrbanHome", "#NewDevelopment", "#MiamiRealEstate", "#DesignLiving"],
  family: ["#FamilyHome", "#RealEstate", "#HomeForSale", "#MiamiHomes", "#DreamHome"],
  investment: ["#RealEstateInvesting", "#PropertyInvestment", "#MiamiInvestment", "#ROI", "#LuxuryInvestment"],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? `[${key}]`);
}

export async function generateAdCopy(req: CopyRequest): Promise<GeneratedCopy> {
  await delay(1200 + Math.random() * 800);

  const lang = req.language ?? "en";
  const toneTemplates = templates[req.tone][lang] ?? templates[req.tone]["en"];

  const vars: Record<string, string> = {
    title: req.propertyTitle ?? "This Stunning Property",
    price: req.propertyPrice
      ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(req.propertyPrice)
      : "an exceptional price",
    type: req.propertyType ?? "property",
    beds: "4",
    location: req.location ?? "Miami",
    features: req.features?.slice(0, 3).join(", ") ?? "premium amenities",
    feature1: req.features?.[0] ?? "premium amenities",
  };

  const headline = fill(pick(toneTemplates.headlines), vars);
  const body = fill(pick(toneTemplates.bodies as string[]), vars);
  const cta = pick(toneTemplates.ctas);

  const allHashtags = hashtagSets[req.tone];
  const platformHashtags =
    req.platform === "instagram"
      ? ["#realestate", "#miami", "#property", "#forsale", "#homesofinstagram"]
      : ["#MiamiRealEstate", "#PropertyForSale"];

  const hashtags = [
    ...allHashtags.slice(0, 3),
    ...platformHashtags.slice(0, 2),
  ];

  return { headline, body, cta, hashtags };
}

// AI Property Search
export interface SearchQuery {
  query: string;
  minPrice?: number;
  maxPrice?: number;
  type?: string;
  minBeds?: number;
  exclusive?: boolean;
  luxury?: boolean;
}

import { mockProperties } from "./mock-data";
import type { Property } from "./types";

export async function searchPropertiesAI(query: SearchQuery): Promise<Property[]> {
  await delay(900 + Math.random() * 600);

  let results = [...mockProperties];

  // Filter by price
  if (query.minPrice) results = results.filter((p) => p.price >= query.minPrice!);
  if (query.maxPrice) results = results.filter((p) => p.price <= query.maxPrice!);

  // Filter by type
  if (query.type && query.type !== "all") {
    results = results.filter((p) => p.type === query.type);
  }

  // Filter by beds
  if (query.minBeds) results = results.filter((p) => p.bedrooms >= query.minBeds!);

  // Filter by exclusive / luxury
  if (query.exclusive) results = results.filter((p) => p.exclusive);
  if (query.luxury) results = results.filter((p) => p.luxury);

  // Natural language keyword matching (simulated AI)
  const lowerQuery = query.query.toLowerCase();
  const keywords = lowerQuery.split(/\s+/).filter((w) => w.length > 2);

  if (keywords.length > 0) {
    results = results.filter((p) => {
      const haystack = [
        p.title,
        p.description,
        p.location.neighborhood,
        p.location.city,
        p.type,
        ...p.features,
      ]
        .join(" ")
        .toLowerCase();
      return keywords.some((kw) => haystack.includes(kw));
    });
  }

  return results;
}
