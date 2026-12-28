import type { Launch } from '../types/domain';

export function isDemoLaunch(launchOrId: Launch | string | undefined | null): boolean {
  if (!launchOrId) return false;
  const id = typeof launchOrId === 'string' ? launchOrId : launchOrId.id;
  return id.startsWith('demo-');
}

/**
 * 3 complete demonstration properties displayed ONLY while the broker has
 * zero real published properties in Firestore. The moment the first real
 * property is created & published via /admin, these disappear automatically
 * across the entire public site.
 */
export function buildDemoLaunches(tenantId: string): Launch[] {
  return [
    {
      id: 'demo-residencial-aurora',
      tenantId,
      ownerUid: 'demo',
      slug: 'demo-residencial-aurora',
      code: 'DEMO-01',
      title: 'Residencial Aurora Park',
      developer: 'Demonstração · Linha Contemporânea',
      status: 'lancamento',
      category: 'apartamento',
      priceMin: 315000,
      priceMax: 425000,
      priceLabel: 'A partir de R$ 315.000 (Demonstrativo)',
      mcmvEligible: false,
      fgtsAccepted: true,
      entryFacilitated: true,
      deliveryForecast: '2028',
      city: 'Bairro Exemplo',
      neighborhood: 'Região Central',
      address: 'Endereço ilustrativo — configure o real no painel administrativo',
      showMap: false,
      areaMin: 56,
      areaMax: 74,
      bedrooms: 2,
      suites: 1,
      bathrooms: 2,
      parkingSpots: 1,
      description:
        'Exemplo completo de apresentação de lançamento vertical. Torre contemporânea com varandas amplas em concreto aparente e madeira, paisagismo tropical, hall com pé-direito duplo e plantas inteligentes de 2 dormitórios com suíte.\n\nEste imóvel é exibido exclusivamente para demonstração visual do portfólio e desaparece automaticamente assim que você publicar seu primeiro imóvel real no Painel Administrativo.',
      commercialCopy:
        'Arquitetura contemporânea, varanda gourmet integrada e lazer de condomínio clube com condições planejadas durante o período de obras. Possibilidade de compor renda familiar e utilizar o saldo do FGTS.',
      mcmvConditions:
        'Condições ilustrativas: entrada parcelada durante a obra e possibilidade de financiamento habitacional com uso do FGTS sujeito à análise de crédito.',
      differentials: [
        'Varanda gourmet com churrasqueira integrada',
        'Piscina adulto e infantil com deck molhado',
        'Academia equipada e espaço coworking',
        'Portaria com controle de acesso e delivery room',
        'Preparação para ponto de carro elétrico',
        'Esquadrias amplas com iluminação natural',
      ],
      mediaGallery: [
        {
          url: '/src/assets/images/demo_aurora_facade_1798308055655.jpg',
          roomLabel: 'Fachada',
          caption: 'Torre contemporânea com varandas arborizadas e hall em vidro',
          priorityOrder: 1,
        },
        {
          url: '/src/assets/images/demo_botanico_living_1798308055847.jpg',
          roomLabel: 'Living Integrado',
          caption: 'Sala ampla integrada à varanda gourmet e vista arborizada',
          priorityOrder: 2,
        },
        {
          url: '/src/assets/images/lazer_condominio_piscina_1795725925027.jpg',
          roomLabel: 'Área de Lazer',
          caption: 'Piscina e espaço convivência estilo condomínio clube',
          priorityOrder: 3,
        },
      ],
      floorPlans: [
        {
          url: '/src/assets/images/interior_ape_decorado_1795725924662.jpg',
          roomLabel: 'Decorado Tipo',
          caption: 'Sugestão ilustrativa de ambientação para unidade de 2 dormitórios',
          isFloorPlan: true,
        },
      ],
      seoTitle: 'Residencial Aurora Park — Imóvel de Demonstração',
      seoDescription:
        'Apresentação demonstrativa completa de lançamento residencial com varanda gourmet e lazer completo.',
      published: true,
      featured: true,
    },
    {
      id: 'demo-jardim-botanico-suites',
      tenantId,
      ownerUid: 'demo',
      slug: 'demo-jardim-botanico-suites',
      code: 'DEMO-02',
      title: 'Jardim Botânico Suítes',
      developer: 'Demonstração · Linha Boutique',
      status: 'em_obras',
      category: 'apartamento',
      priceMin: 485000,
      priceMax: 690000,
      priceLabel: 'A partir de R$ 485.000 (Demonstrativo)',
      mcmvEligible: false,
      fgtsAccepted: true,
      entryFacilitated: true,
      deliveryForecast: '2027',
      city: 'Bairro Exemplo',
      neighborhood: 'Alameda Verde',
      address: 'Endereço ilustrativo — configure o real no painel administrativo',
      showMap: false,
      areaMin: 78,
      areaMax: 112,
      bedrooms: 3,
      suites: 2,
      bathrooms: 3,
      parkingSpots: 2,
      description:
        'Exemplo completo de apartamento boutique de médio/alto padrão cercado por área verde. Sala panorâmica com esquadrias piso-teto, cozinha integrada, 2 vagas determinadas e acabamentos em carvalho e pedra natural.\n\nEste imóvel é exibido exclusivamente para demonstração visual do portfólio e desaparece automaticamente assim que você publicar seu primeiro imóvel real no Painel Administrativo.',
      commercialCopy:
        'Conforto acústico, luz natural em todos os ambientes e varanda voltada para a copa das árvores. Ideal para famílias que valorizam espaço, tranquilidade e valorização patrimonial.',
      mcmvConditions:
        'Condições ilustrativas: financiamento habitacional tradicional (SBPE) com uso permitido do FGTS conforme enquadramento bancário.',
      differentials: [
        'Living panorâmico piso-teto integrado ao terraço',
        'Duas suítes amplas com persiana integrada',
        '2 vagas de garagem com hobby box privativo',
        'Lounge gourmet com lareira externa e spa',
        'Isolamento acústico nas lajes e tubulações',
        'Localização arborizada próxima a parques',
      ],
      mediaGallery: [
        {
          url: '/src/assets/images/demo_botanico_living_1798308055847.jpg',
          roomLabel: 'Living & Varanda',
          caption: 'Integração fluida entre sala de estar, jantar e terraço gourmet',
          priorityOrder: 1,
        },
        {
          url: '/src/assets/images/interior_ape_decorado_1795725924662.jpg',
          roomLabel: 'Estar Íntimo',
          caption: 'Acabamentos neutros, madeira natural e projeto luminotécnico suave',
          priorityOrder: 2,
        },
        {
          url: '/src/assets/images/hero_gabilins_sp_1798486332465.jpg',
          roomLabel: 'Fachada Noturna',
          caption: 'Arquitetura em pedra escura, vidro piso-teto e espelho d’água iluminado',
          priorityOrder: 3,
        },
      ],
      floorPlans: [
        {
          url: '/src/assets/images/office_gabilins_editorial_1798486331353.jpg',
          roomLabel: 'Conceito Interior',
          caption: 'Referência editorial de paleta em nogueira, travertino e tons naturais',
          isFloorPlan: true,
        },
      ],
      seoTitle: 'Jardim Botânico Suítes — Imóvel de Demonstração',
      seoDescription:
        'Exemplo demonstrativo de apartamento boutique com living panorâmico, varanda gourmet e 2 suítes.',
      published: true,
      featured: true,
    },
    {
      id: 'demo-villa-solaris',
      tenantId,
      ownerUid: 'demo',
      slug: 'demo-villa-solaris',
      code: 'DEMO-03',
      title: 'Villa Solaris Residências',
      developer: 'Demonstração · Condomínio Fechado',
      status: 'pronto',
      category: 'condominio',
      priceMin: 890000,
      priceMax: 1180000,
      priceLabel: 'A partir de R$ 890.000 (Demonstrativo)',
      mcmvEligible: false,
      fgtsAccepted: true,
      entryFacilitated: false,
      deliveryForecast: 'Pronto',
      city: 'Bairro Exemplo',
      neighborhood: 'Condomínio Parque',
      address: 'Endereço ilustrativo — configure o real no painel administrativo',
      showMap: false,
      areaMin: 168,
      areaMax: 215,
      bedrooms: 3,
      suites: 3,
      bathrooms: 4,
      parkingSpots: 2,
      description:
        'Exemplo completo de casa contemporânea pronta para morar em condomínio fechado. Dois pavimentos com fachada em pedra natural, pergolado gourmet, jardim privativo, piscina aquecida e três suítes no pavimento superior.\n\nEste imóvel é exibido exclusivamente para demonstração visual do portfólio e desaparece automaticamente assim que você publicar seu primeiro imóvel real no Painel Administrativo.',
      commercialCopy:
        'Privacidade de casa com a segurança e infraestrutura de condomínio fechado. Pronta para visitação e financiamento bancário com entrega imediata.',
      mcmvConditions:
        'Condições ilustrativas: aceita financiamento bancário e composição de entrada conforme análise de crédito.',
      differentials: [
        '3 suítes plenas com varanda privativa',
        'Área externa com deck, pergolado e piscina',
        'Revestimento em pedra natural e esquadrias bronze',
        'Cozinha integrada ao espaço gourmet',
        'Infraestrutura para energia solar fotovoltaica',
        'Segurança 24h e área de lazer no condomínio',
      ],
      mediaGallery: [
        {
          url: '/src/assets/images/demo_solaris_house_1798308058894.jpg',
          roomLabel: 'Fachada & Piscina',
          caption: 'Residência contemporânea com pedra natural, deck iluminado e jardim',
          priorityOrder: 1,
        },
        {
          url: '/src/assets/images/lazer_condominio_piscina_1795725925027.jpg',
          roomLabel: 'Lazer Condomínio',
          caption: 'Piscina e convivência integrada ao paisagismo do condomínio',
          priorityOrder: 2,
        },
        {
          url: '/src/assets/images/demo_botanico_living_1798308055847.jpg',
          roomLabel: 'Sala Integrada',
          caption: 'Ambiente social iluminado e integrado à varanda externa',
          priorityOrder: 3,
        },
      ],
      floorPlans: [
        {
          url: '/src/assets/images/interior_ape_decorado_1795725924662.jpg',
          roomLabel: 'Ambiente Social',
          caption: 'Sugestão ilustrativa de acabamento e mobiliário contemporâneo',
          isFloorPlan: true,
        },
      ],
      seoTitle: 'Villa Solaris Residências — Imóvel de Demonstração',
      seoDescription:
        'Exemplo demonstrativo de casa contemporânea pronta para morar em condomínio fechado com piscina.',
      published: true,
      featured: true,
    },
  ];
}
