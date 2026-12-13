import type { PageSlug } from '../types/keno.ts';

export const SITE_ORIGIN = 'https://kenooptimizer.online';
export const SITE_NAME = 'Keno Optimizer';
export const OG_IMAGE_URL = `${SITE_ORIGIN}/og-keno-optimizer.jpg`;

export interface FaqEntry {
  q: string;
  a: string;
}

export interface PageSeoMeta {
  slug: PageSlug;
  title: string;
  description: string;
  canonical: string;
  breadcrumbName: string;
  isSoftwareTool: boolean;
  sitemapPriority: string;
  faqs?: FaqEntry[];
}

export const HOME_FAQS: FaqEntry[] = [
  {
    q: 'Quelles sont les règles du nouveau Keno FDJ à 56 numéros ?',
    a: 'Vous choisissez entre 4 et 10 numéros parmi 56. Chaque soir à 20 h, 16 numéros gagnants sont tirés au sort. Les mises unitaires possibles sont 1 €, 2 €, 3 €, 5 € ou 10 €, avec une option Multiplicateur qui double la mise pour appliquer un coefficient x2, x3 ou x5.',
  },
  {
    q: 'À quoi sert un réducteur de grilles Keno ?',
    a: 'Un réducteur Keno permet de sélectionner un large ensemble de numéros (par exemple 18 ou 24 numéros) et d’en extraire un nombre limité de grilles bien réparties, en maximisant la couverture des paires tout en maîtrisant le budget par rapport au jeu intégral.',
  },
  {
    q: 'Les filtres avancés Keno augmentent-ils les probabilités de gain ?',
    a: 'Non. Chaque combinaison de k numéros possède exactement la même probabilité mathématique de correspondance lors d’un tirage aléatoire. Les filtres avancés servent à structurer vos grilles selon vos préférences de répartition et à éviter les configurations que vous ne souhaitez pas jouer.',
  },
  {
    q: 'D’où proviennent les statistiques Keno affichées sur Keno Optimizer ?',
    a: 'Aucune donnée fictive n’est générée. Les tableaux et graphiques statistiques reposent exclusivement sur les tirages historiques réels que vous importez manuellement via un fichier CSV conforme (format FDJ 56 numéros).',
  },
];

export const PROBABILITES_FAQS: FaqEntry[] = [
  {
    q: 'Combien existe-t-il de tirages possibles au nouveau Keno à 56 numéros ?',
    a: 'Comme 16 numéros sont tirés sans remise parmi 56, il existe exactement C(56, 16) = 41 648 951 840 265 tirages possibles équiprobables.',
  },
  {
    q: 'Quelle est la probabilité qu’un numéro sorte lors d’un tirage Keno ?',
    a: 'Chaque numéro compris entre 1 et 56 possède exactement 16 chances sur 56 d’être tiré, soit environ 28,57 % à chaque tirage indépendant.',
  },
  {
    q: 'Les statistiques historiques permettent-elles de prévoir le prochain tirage ?',
    a: 'Non. Chaque tirage est indépendant des précédents : l’historique des tirages Keno décrit uniquement le passé et ne confère aucun avantage prédictif pour les tirages futurs.',
  },
];

export const GUIDE_FAQS: FaqEntry[] = [
  {
    q: 'Comment fonctionne l’option Multiplicateur du nouveau Keno ?',
    a: 'Activer l’option Multiplicateur double votre mise unitaire (par exemple 2 € deviennent 4 € par grille). Lors du tirage de 20 h, un coefficient x2, x3 ou x5 est tiré au sort et s’applique aux gains éventuels.',
  },
  {
    q: 'Keno Optimizer permet-il de valider ou payer des grilles en ligne ?',
    a: 'Non. Keno Optimizer est un outil mathématique indépendant et non affilié à la Française des Jeux. Il sert uniquement à préparer, filtrer, réduire et analyser vos grilles avant export CSV ou PDF.',
  },
];

export const PAGE_SEO_CONFIG: Record<PageSlug, PageSeoMeta> = {
  '/': {
    slug: '/',
    title: 'Keno Optimizer – Générateur et Réducteur de Grilles Keno',
    description:
      'Générez, filtrez et optimisez vos grilles Keno avec des outils gratuits : générateur, réducteur de combinaisons, statistiques et analyse mathématique.',
    canonical: `${SITE_ORIGIN}/`,
    breadcrumbName: 'Accueil',
    isSoftwareTool: true,
    sitemapPriority: '1.0',
    faqs: HOME_FAQS,
  },
  '/generateur': {
    slug: '/generateur',
    title: 'Générateur Keno Gratuit – Créer des Grilles de 4 à 10 Numéros',
    description:
      'Générez vos grilles Keno personnalisées avec notre générateur gratuit. Sélection aléatoire, numéros personnalisés et création de plusieurs grilles.',
    canonical: `${SITE_ORIGIN}/generateur`,
    breadcrumbName: 'Générateur de grilles',
    isSoftwareTool: true,
    sitemapPriority: '0.9',
  },
  '/filtres': {
    slug: '/filtres',
    title: 'Filtres Keno – Filtrer et Analyser les Combinaisons',
    description:
      'Utilisez des filtres avancés pour analyser les combinaisons Keno : sommes, pairs, impairs, dizaines, nombres premiers et numéros consécutifs.',
    canonical: `${SITE_ORIGIN}/filtres`,
    breadcrumbName: 'Filtres avancés',
    isSoftwareTool: true,
    sitemapPriority: '0.9',
  },
  '/reducteur': {
    slug: '/reducteur',
    title: 'Réducteur Keno – Réduire vos Combinaisons de Grilles',
    description:
      'Réduisez vos combinaisons Keno grâce à un outil mathématique de sélection, de diversité et d’analyse de couverture.',
    canonical: `${SITE_ORIGIN}/reducteur`,
    breadcrumbName: 'Réducteur de grilles',
    isSoftwareTool: true,
    sitemapPriority: '0.9',
  },
  '/statistiques': {
    slug: '/statistiques',
    title: 'Statistiques Keno – Historique et Fréquences des Numéros',
    description:
      'Consultez les statistiques Keno calculées à partir des tirages historiques importés : fréquences, répartitions, évolutions et paires.',
    canonical: `${SITE_ORIGIN}/statistiques`,
    breadcrumbName: 'Statistiques et historique',
    isSoftwareTool: true,
    sitemapPriority: '0.85',
  },
  '/analyseur': {
    slug: '/analyseur',
    title: 'Analyseur de Grille Keno – Analyse Mathématique',
    description:
      'Analysez vos grilles Keno : sommes, pairs, impairs, dizaines, écarts, nombres premiers et statistiques historiques.',
    canonical: `${SITE_ORIGIN}/analyseur`,
    breadcrumbName: 'Analyseur de grille',
    isSoftwareTool: true,
    sitemapPriority: '0.85',
  },
  '/probabilites': {
    slug: '/probabilites',
    title: 'Probabilités Keno – Comprendre les Combinaisons et les Chances',
    description:
      'Découvrez les probabilités du Keno, les combinaisons mathématiques et le fonctionnement du nouveau jeu avec notre guide pédagogique.',
    canonical: `${SITE_ORIGIN}/probabilites`,
    breadcrumbName: 'Probabilités et mathématiques',
    isSoftwareTool: false,
    sitemapPriority: '0.85',
    faqs: PROBABILITES_FAQS,
  },
  '/guide-keno': {
    slug: '/guide-keno',
    title: 'Guide du Nouveau Keno FDJ – Règles, Mises et Multiplicateur',
    description:
      'Découvrez les règles du nouveau Keno à 56 numéros : 16 numéros tirés à 20 h, grilles de 4 à 10 numéros, mises et option Multiplicateur.',
    canonical: `${SITE_ORIGIN}/guide-keno`,
    breadcrumbName: 'Guide du nouveau Keno',
    isSoftwareTool: false,
    sitemapPriority: '0.8',
    faqs: GUIDE_FAQS,
  },
  '/a-propos': {
    slug: '/a-propos',
    title: 'À Propos de Keno Optimizer – Méthodologie et Transparence',
    description:
      'Découvrez l’approche mathématique indépendante de Keno Optimizer : outils combinatoires pour le nouveau Keno sans prédictions ni fausses promesses.',
    canonical: `${SITE_ORIGIN}/a-propos`,
    breadcrumbName: 'À propos',
    isSoftwareTool: false,
    sitemapPriority: '0.6',
  },
  '/contact': {
    slug: '/contact',
    title: 'Contact – Keno Optimizer',
    description:
      'Contactez Keno Optimizer pour toute question sur le générateur, les filtres Keno, le réducteur de combinaisons ou l’import CSV.',
    canonical: `${SITE_ORIGIN}/contact`,
    breadcrumbName: 'Contact',
    isSoftwareTool: false,
    sitemapPriority: '0.5',
  },
  '/jeu-responsable': {
    slug: '/jeu-responsable',
    title: 'Jeu Responsable et Indépendance – Keno Optimizer',
    description:
      'Keno Optimizer est un outil indépendant non affilié à la FDJ. Rappel sur le hasard des tirages et les ressources d’aide pour un jeu responsable.',
    canonical: `${SITE_ORIGIN}/jeu-responsable`,
    breadcrumbName: 'Jeu responsable',
    isSoftwareTool: false,
    sitemapPriority: '0.6',
  },
  '/mentions-legales': {
    slug: '/mentions-legales',
    title: 'Mentions Légales – Keno Optimizer',
    description:
      'Mentions légales de Keno Optimizer : outil d’analyse mathématique indépendant, sans prise de jeu ni affiliation à la Française des Jeux.',
    canonical: `${SITE_ORIGIN}/mentions-legales`,
    breadcrumbName: 'Mentions légales',
    isSoftwareTool: false,
    sitemapPriority: '0.4',
  },
  '/confidentialite': {
    slug: '/confidentialite',
    title: 'Politique de Confidentialité – Keno Optimizer',
    description:
      'Politique de confidentialité de Keno Optimizer : traitement local dans le navigateur sans transfert serveur de vos fichiers CSV ou sélections.',
    canonical: `${SITE_ORIGIN}/confidentialite`,
    breadcrumbName: 'Politique de confidentialité',
    isSoftwareTool: false,
    sitemapPriority: '0.4',
  },
};

export const VALID_PAGE_SLUGS = new Set<string>(Object.keys(PAGE_SEO_CONFIG));

export function normalizePageSlug(pathname: string): PageSlug {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (VALID_PAGE_SLUGS.has(clean)) return clean as PageSlug;
  return '/';
}

export function buildSchemaGraphJsonLd(slug: PageSlug): string {
  const meta = PAGE_SEO_CONFIG[slug];

  const breadcrumbItems =
    slug === '/'
      ? [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Accueil',
            item: `${SITE_ORIGIN}/`,
          },
        ]
      : [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Accueil',
            item: `${SITE_ORIGIN}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: meta.breadcrumbName,
            item: meta.canonical,
          },
        ];

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${SITE_ORIGIN}/#organization`,
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`,
      logo: {
        '@type': 'ImageObject',
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: SITE_NAME,
      inLanguage: 'fr-FR',
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${meta.canonical}#breadcrumb`,
      itemListElement: breadcrumbItems,
    },
    {
      '@type': 'WebPage',
      '@id': `${meta.canonical}#webpage`,
      url: meta.canonical,
      name: meta.title,
      description: meta.description,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      breadcrumb: { '@id': `${meta.canonical}#breadcrumb` },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
      },
    },
  ];

  if (meta.isSoftwareTool) {
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': `${SITE_ORIGIN}/#software`,
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Web',
      inLanguage: 'fr-FR',
      isAccessibleForFree: true,
      description:
        'Outil mathématique en ligne de préparation, filtrage, réduction et analyse statistique de grilles pour le nouveau Keno à 56 numéros.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    });
  }

  if (meta.faqs && meta.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${meta.canonical}#faq`,
      mainEntity: meta.faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
}
