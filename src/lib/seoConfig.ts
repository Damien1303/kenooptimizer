import type { PageSlug } from '../types/keno.ts';

export const SITE_ORIGIN = 'https://www.kenooptimizer.online';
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
  h1: string;
  intro: string;
  highlights: string[];
  relatedLinks: PageSlug[];
  isSoftwareTool: boolean;
  isArticle?: boolean;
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
  {
    q: 'Peut-on simuler un tirage à 20 h ou tester sa grille sur plusieurs années ?',
    a: 'Oui. Le Studio Flash simule un tirage quotidien de 16 boules avec Multiplicateur, l’Arène de duel confronte votre grille à un flash aléatoire et à une grille équilibrée sur 30 à 3 650 tirages (ou sur votre CSV FDJ) avec carte PNG partageable, et le Carnet sauvegarde jusqu’à 30 grilles localement.',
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
    a: 'Non. Keno Optimizer est un outil mathématique indépendant et non affilié à la Française des Jeux. Il sert uniquement à préparer, filtrer, réduire et analyser vos grilles avant export Ticket PNG, CSV ou PDF.',
  },
];

export const ARENA_FAQS: FaqEntry[] = [
  {
    q: 'Une stratégie de grille bat-elle vraiment le hasard au Keno ?',
    a: 'Non. Sur le long terme, votre grille, un flash aléatoire et une grille équilibrée partagent exactement la même espérance mathématique : k × 16 / 56 bons numéros par tirage. Le Laboratoire de Duel permet d’observer concrètement la variance et la convergence sur des centaines ou milliers de tirages.',
  },
  {
    q: 'Comment fonctionne le duel sur mon historique CSV ?',
    a: 'Si vous avez importé des tirages réels FDJ au format CSV depuis la page Statistiques, l’Arène peut rejouer chronologiquement chacun de ces tirages pour comparer votre grille, un flash aléatoire et une grille équilibrée sur des données historiques exactes.',
  },
  {
    q: 'Les résultats du Laboratoire garantissent-ils des gains en euros ?',
    a: 'Non. Le simulateur mesure uniquement des correspondances de numéros, des cotes hypergéométriques exactes (1 sur X) et le budget théorique engagé. Aucune prédiction ni promesse de gain n’est produite.',
  },
];

export const PAGE_SEO_CONFIG: Record<PageSlug, PageSeoMeta> = {
  '/': {
    slug: '/',
    title: 'Keno Optimizer – Générateur & Réducteur de Grilles Keno',
    description:
      'Préparez vos grilles Keno à 56 numéros : Arène de duel (365 à 3 650 tirages), générateur, réducteur, filtres, stats CSV et export PNG/PDF.',
    canonical: `${SITE_ORIGIN}/`,
    breadcrumbName: 'Accueil',
    h1: 'Préparez vos grilles Keno avec méthode.',
    intro:
      'Outil Keno en ligne indépendant pour le nouveau format à 56 numéros : générez, filtrez, réduisez et testez vos combinaisons Keno grâce à des calculs mathématiques exacts et sans aucune promesse de gain.',
    highlights: [
      'Générateur de grilles Keno gratuit de 1 à 100 grilles (4 à 10 numéros parmi 56).',
      'Réducteur de combinaisons Keno avec mesure de couverture des paires.',
      'Studio Flash quotidien à 20 h et Duel Express 365 tirages dans l’Arène.',
      'Analyse des tirages Keno via import manuel CSV officiel FDJ (carte thermique 1–56).',
    ],
    relatedLinks: [
      '/generateur',
      '/filtres',
      '/reducteur',
      '/statistiques',
      '/analyseur',
      '/arene',
      '/probabilites',
      '/guide-keno',
    ],
    isSoftwareTool: true,
    sitemapPriority: '1.0',
    faqs: HOME_FAQS,
  },
  '/generateur': {
    slug: '/generateur',
    title: 'Générateur Keno Gratuit – Grilles de 4 à 10 Numéros',
    description:
      'Générez de 1 à 100 grilles Keno parmi 56 numéros avec sélection manuelle, filtres mathématiques, sauvegarde dans votre carnet et export CSV ou Ticket PNG.',
    canonical: `${SITE_ORIGIN}/generateur`,
    breadcrumbName: 'Générateur de grilles',
    h1: 'Générateur de grilles Keno',
    intro:
      'Notre générateur Keno gratuit permet de produire de 1 à 100 grilles Keno uniques de 4 à 10 numéros parmi 56, avec sélection manuelle de numéros imposés, application optionnelle des filtres avancés et export CSV ou Ticket PNG.',
    highlights: [
      'Choix libre de la taille de grille (4 à 10 numéros) et de la quantité (1 à 100 grilles).',
      'Option anti-doublons et complétion automatique autour de vos numéros choisis manuellement.',
      'Affichage immédiat de la somme, parité pairs/impairs, répartition petits/grands et dizaines.',
      'Chaque tirage restant indépendant et équiprobable, la génération ne prédit aucun résultat.',
    ],
    relatedLinks: ['/filtres', '/reducteur', '/analyseur', '/arene', '/probabilites', '/guide-keno'],
    isSoftwareTool: true,
    sitemapPriority: '0.9',
  },
  '/filtres': {
    slug: '/filtres',
    title: 'Filtres Avancés Keno – Parité, Somme, Dizaines & Écarts',
    description:
      'Configurez vos filtres Keno sur mesure : somme, pairs/impairs, dizaines, nombres premiers, séquences consécutives et critères issus de vos tirages CSV.',
    canonical: `${SITE_ORIGIN}/filtres`,
    breadcrumbName: 'Filtres avancés',
    h1: 'Filtres avancés',
    intro:
      'Configurez vos filtres Keno sur mesure pour structurer vos combinaisons Keno selon la somme, la parité, les dizaines, les terminaisons, les écarts, les nombres premiers ou vos tirages historiques CSV importés.',
    highlights: [
      'Estimation en temps réel du nombre et du pourcentage de combinaisons conservées sur C(56, k).',
      'Trois profils tactiques préconfigurés en un clic (Équilibre classique, Haute dispersion, Premiers & unités).',
      'Numéros obligatoires, exclus, favoris et à éviter reliés directement au générateur et au réducteur.',
      'Les filtres organisent vos préférences de jeu sans modifier la probabilité mathématique de tirage.',
    ],
    relatedLinks: ['/generateur', '/reducteur', '/statistiques', '/probabilites'],
    isSoftwareTool: true,
    sitemapPriority: '0.9',
  },
  '/reducteur': {
    slug: '/reducteur',
    title: 'Réducteur de Grilles Keno – Couverture & Budget Optimisé',
    description:
      'Réduisez un ensemble de 4 à 56 numéros en un jeu optimisé pour couvrir un maximum de paires tout en maîtrisant votre budget. Export CSV, PDF et PNG.',
    canonical: `${SITE_ORIGIN}/reducteur`,
    breadcrumbName: 'Réducteur de grilles',
    h1: 'Réducteur de grilles Keno',
    intro:
      'Transformez un large ensemble de 4 à 56 numéros en un nombre maîtrisé de combinaisons Keno grâce à un algorithme glouton maximisant la couverture des paires tout en limitant le chevauchement entre grilles.',
    highlights: [
      'Comparaison transparente entre jeu intégral et système réduit avec mesure réelle de couverture.',
      'Réglage de la taille des grilles (4 à 10 numéros), de la quantité (1 à 250) et du chevauchement maximal.',
      'Export direct de vos grilles réduites au format CSV, PDF ou Ticket PNG haute définition.',
      'La réduction maîtrise le budget mais ne garantit aucun gain sans preuve combinatoire complète.',
    ],
    relatedLinks: ['/generateur', '/filtres', '/probabilites', '/analyseur'],
    isSoftwareTool: true,
    sitemapPriority: '0.9',
  },
  '/statistiques': {
    slug: '/statistiques',
    title: 'Statistiques Keno CSV – Carte Thermique & Fréquences 1–56',
    description:
      'Importez l’historique officiel FDJ au format CSV : carte thermique des 56 numéros, fréquences, écarts, paires fréquentes et courbes chronologiques.',
    canonical: `${SITE_ORIGIN}/statistiques`,
    breadcrumbName: 'Statistiques et historique',
    h1: 'Statistiques et historique des tirages Keno',
    intro:
      'Importez localement votre fichier CSV officiel FDJ (format 56 numéros) pour effectuer une analyse des tirages Keno : fréquences de sortie, écarts actuels et maximaux, carte thermique 1–56, paires fréquentes et courbes chronologiques.',
    highlights: [
      'Aucune donnée fictive : 100 % des statistiques Keno proviennent du fichier CSV importé dans votre navigateur.',
      'Carte thermique interactive des 56 numéros avec raccourcis Top 16 fréquents et absents.',
      'Bouton Tester sur chaque tirage CSV pour vérifier instantanément vos grilles sauvegardées.',
      'Les fréquences passées sont purement descriptives et ne prédisent aucun tirage futur.',
    ],
    relatedLinks: ['/analyseur', '/filtres', '/arene', '/probabilites'],
    isSoftwareTool: true,
    sitemapPriority: '0.85',
  },
  '/analyseur': {
    slug: '/analyseur',
    title: 'Analyseur de Grille Keno – Monte-Carlo & Backtest CSV',
    description:
      'Auditez une grille Keno de 4 à 10 numéros : indice d’équilibre, probabilités hypergéométriques exactes, simulation sur 10 000 tirages et backtest CSV.',
    canonical: `${SITE_ORIGIN}/analyseur`,
    breadcrumbName: 'Analyseur de grille',
    h1: 'Analyseur de grille Keno',
    intro:
      'Réalisez une analyse mathématique complète d’une grille Keno de 4 à 10 numéros : somme, parité, dizaines, écarts, probabilités hypergéométriques exactes, simulation Keno Monte-Carlo jusqu’à 10 000 tirages et backtest sur votre historique CSV.',
    highlights: [
      'Indice d’équilibre structurel sur 100 avec fonction Équilibrer en un clic.',
      'Tableau exact de la loi hypergéométrique et cotes 1 chance sur X pour chaque rang de correspondance.',
      'Simulation Keno Monte-Carlo sur 1 000 ou 10 000 tirages indépendants et backtest historique CSV.',
      'Outil informatif sans valeur prédictive : chaque combinaison reste équiprobable au tirage.',
    ],
    relatedLinks: ['/arene', '/statistiques', '/probabilites', '/generateur'],
    isSoftwareTool: true,
    sitemapPriority: '0.85',
  },
  '/arene': {
    slug: '/arene',
    title: 'Arène Keno – Duel de Grilles sur 365 à 3 650 Tirages',
    description:
      'Affrontez le hasard dans le Laboratoire de Duel Keno : testez une grille ou combinaison élargie (4 à 40 numéros) face à un flash aléatoire et envoyez-la au réducteur.',
    canonical: `${SITE_ORIGIN}/arene`,
    breadcrumbName: 'Arène de duel',
    h1: 'Laboratoire de Duel Keno',
    intro:
      'Testez votre grille ou une combinaison élargie de 4 à 40 numéros dans une simulation Keno interactive en direct : affrontez un flash aléatoire renouvelé à chaque tirage et une grille équilibrée de référence sur 30 à 3 650 tirages simulés ou sur votre historique CSV réel, puis envoyez votre sélection vers le réducteur.',
    highlights: [
      'Sélection souple de 4 à 40 numéros (raccourcis 10, 15, 20, 30, 40) avec transfert direct vers le Réducteur de grilles.',
      'Courbe comparative animée de l’écart cumulé à l’espérance mathématique (k × 16 / 56 bons/tirage).',
      'Bandeau en direct des 16 boules tirées, du Multiplicateur et des grands moments avec cotes exactes.',
      'Palmarès personnel sauvegardé en local avec 5 badges mathématiques et export Carte PNG partageable.',
      'Démonstration pédagogique de la variance aléatoire : aucune stratégie ne bat l’espérance théorique.',
    ],
    relatedLinks: ['/reducteur', '/analyseur', '/statistiques', '/probabilites', '/generateur'],
    isSoftwareTool: true,
    sitemapPriority: '0.9',
    faqs: ARENA_FAQS,
  },
  '/probabilites': {
    slug: '/probabilites',
    title: 'Probabilités Keno – Calculs Combinatoires & Loi Exacte',
    description:
      'Explorez les probabilités exactes du nouveau Keno (16 numéros parmi 56) : loi hypergéométrique, dénombrement C(56,k) et limites des systèmes réducteurs.',
    canonical: `${SITE_ORIGIN}/probabilites`,
    breadcrumbName: 'Probabilités et mathématiques',
    h1: 'Probabilités et mathématiques du nouveau Keno',
    intro:
      'Comprendre les probabilités Keno avec rigueur : loi hypergéométrique exacte P(X = j) = [C(k, j) × C(56 − k, 16 − j)] / C(56, 16), dénombrement des combinaisons Keno et C(56, 16) = 41 648 951 840 265 tirages équiprobables.',
    highlights: [
      'Calculateur interactif exact pour toutes les tailles de grille de 4 à 10 numéros.',
      'Chaque numéro entre 1 et 56 possède exactement 16 chances sur 56 (28,57 %) de sortir par tirage.',
      'Explication claire de la différence entre fréquence historique observée et probabilité théorique.',
      'Aucun système réducteur ou filtre ne permet de prédire les tirages indépendants.',
    ],
    relatedLinks: ['/statistiques', '/analyseur', '/reducteur', '/arene', '/guide-keno'],
    isSoftwareTool: false,
    isArticle: true,
    sitemapPriority: '0.85',
    faqs: PROBABILITES_FAQS,
  },
  '/guide-keno': {
    slug: '/guide-keno',
    title: 'Guide Nouveau Keno FDJ – Règles, Mises & Multiplicateur',
    description:
      'Toutes les règles du nouveau Keno à 56 numéros : 16 boules tirées chaque soir à 20 h, grilles de 4 à 10 numéros, mises de 1 à 10 € et Multiplicateur.',
    canonical: `${SITE_ORIGIN}/guide-keno`,
    breadcrumbName: 'Guide du nouveau Keno',
    h1: 'Guide complet du nouveau Keno (56 numéros)',
    intro:
      'Retrouvez toutes les règles officielles du nouveau Keno à 56 numéros : composition des grilles de 4 à 10 numéros, tirage quotidien unique à 20 h (16 numéros tirés), paliers de mises de 1 € à 10 € et fonctionnement de l’option Multiplicateur (x2, x3, x5).',
    highlights: [
      'Simulateur de coût de préparation selon le nombre de grilles, la mise unitaire et le Multiplicateur.',
      'Rappel indépendant : aucune prise de jeu ni paiement sur Keno Optimizer.',
      'Accès direct aux outils : générateur, filtres, réducteur, analyseur, statistiques et Arène de duel.',
      'Réservé aux majeurs (18+) · Joueurs Info Service : 09 74 75 13 13.',
    ],
    relatedLinks: ['/generateur', '/analyseur', '/statistiques', '/reducteur', '/filtres', '/probabilites', '/arene'],
    isSoftwareTool: false,
    isArticle: true,
    sitemapPriority: '0.8',
    faqs: GUIDE_FAQS,
  },
  '/a-propos': {
    slug: '/a-propos',
    title: 'À Propos de Keno Optimizer – Méthodologie & Transparence',
    description:
      'Découvrez la démarche indépendante et mathématique de Keno Optimizer pour préparer et analyser vos grilles sans prédictions ni promesses irréalistes.',
    canonical: `${SITE_ORIGIN}/a-propos`,
    breadcrumbName: 'À propos',
    h1: 'À propos de Keno Optimizer',
    intro:
      'Keno Optimizer est un outil Keno en ligne indépendant dédié à la préparation méthodique, au calcul combinatoire et à l’analyse statistique locale de fichiers CSV, sans prédictions ni affiliation FDJ.',
    highlights: [
      'Calculs exacts exécutés localement dans votre navigateur.',
      'Transparence totale sur le hasard indépendant et la loi hypergéométrique.',
    ],
    relatedLinks: ['/generateur', '/probabilites', '/jeu-responsable', '/contact'],
    isSoftwareTool: false,
    sitemapPriority: '0.6',
  },
  '/contact': {
    slug: '/contact',
    title: 'Contact Keno Optimizer – Assistance & Suggestions',
    description:
      'Contactez l’équipe Keno Optimizer pour toute question technique sur le générateur, les filtres avancés, le réducteur ou l’import de fichiers CSV FDJ.',
    canonical: `${SITE_ORIGIN}/contact`,
    breadcrumbName: 'Contact',
    h1: 'Contact',
    intro:
      'Une question technique sur le générateur de grilles Keno, les filtres avancés, le réducteur, l’Arène de duel ou l’import CSV ? Retrouvez nos informations de contact et d’assistance.',
    highlights: [
      'Signalement de bugs techniques ou de compatibilité CSV FDJ.',
      'Aucune demande de conseil de jeu ou de prédiction de numéros.',
    ],
    relatedLinks: ['/a-propos', '/guide-keno', '/jeu-responsable'],
    isSoftwareTool: false,
    sitemapPriority: '0.5',
  },
  '/jeu-responsable': {
    slug: '/jeu-responsable',
    title: 'Jeu Responsable (18+) & Indépendance – Keno Optimizer',
    description:
      'Keno Optimizer est un atelier indépendant non affilié à la FDJ. Rappels sur l’aléa des tirages et ressources d’aide Joueurs Info Service (09 74 75 13 13).',
    canonical: `${SITE_ORIGIN}/jeu-responsable`,
    breadcrumbName: 'Jeu responsable',
    h1: 'Jeu responsable (18+)',
    intro:
      'Le Keno est un jeu de hasard comportant des risques : endettement, isolement, dépendance. Site réservé aux personnes majeures (18+). Pour toute aide, appelez Joueurs Info Service au 09 74 75 13 13 (appel non surtaxé).',
    highlights: [
      'Aucun outil mathématique ne garantit de gain ni ne prédit les tirages.',
      'Outil indépendant non affilié à la Française des Jeux.',
    ],
    relatedLinks: ['/probabilites', '/guide-keno', '/mentions-legales'],
    isSoftwareTool: false,
    sitemapPriority: '0.6',
  },
  '/mentions-legales': {
    slug: '/mentions-legales',
    title: 'Mentions Légales – Keno Optimizer',
    description:
      'Consultez les mentions légales de Keno Optimizer : plateforme mathématique indépendante, sans validation de mise ni affiliation à la Française des Jeux.',
    canonical: `${SITE_ORIGIN}/mentions-legales`,
    breadcrumbName: 'Mentions légales',
    h1: 'Mentions légales',
    intro:
      'Informations légales, cadre d’utilisation et absence d’affiliation à la Française des Jeux pour la plateforme Keno Optimizer (https://www.kenooptimizer.online/).',
    highlights: [
      'Service purement informatif et mathématique, sans prise de jeu ni paiement.',
      'Site réservé aux personnes majeures (18+).',
    ],
    relatedLinks: ['/confidentialite', '/jeu-responsable', '/contact'],
    isSoftwareTool: false,
    sitemapPriority: '0.4',
  },
  '/confidentialite': {
    slug: '/confidentialite',
    title: 'Politique de Confidentialité – Keno Optimizer',
    description:
      'Politique de confidentialité de Keno Optimizer : calculs et import CSV exécutés localement dans votre navigateur sans stockage serveur de vos grilles.',
    canonical: `${SITE_ORIGIN}/confidentialite`,
    breadcrumbName: 'Politique de confidentialité',
    h1: 'Politique de confidentialité',
    intro:
      'Les calculs combinatoires, vos grilles sauvegardées dans le Carnet et l’import de fichiers CSV sont traités localement dans votre navigateur sans stockage serveur.',
    highlights: [
      'Aucune revente de données personnelles et gestion transparente des préférences cookies.',
      'Conformité RGPD et conservation locale révocable à tout moment.',
    ],
    relatedLinks: ['/mentions-legales', '/jeu-responsable', '/contact'],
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
      '@type': ['WebApplication', 'SoftwareApplication'],
      '@id': `${SITE_ORIGIN}/#software`,
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Web',
      browserRequirements: 'JavaScript',
      inLanguage: 'fr-FR',
      isAccessibleForFree: true,
      description:
        'Suite mathématique en ligne de préparation, filtrage, réduction, duel multi-tirages (Arène), simulation Monte-Carlo et analyse statistique CSV de grilles pour le nouveau Keno à 56 numéros.',
      featureList: [
        'Studio Flash interactif avec simulation de tirage à 20 h boule par boule',
        'Duel Express 365 tirages et Laboratoire de Duel (30 à 3 650 tirages ou CSV FDJ)',
        'Générateur de 1 à 100 grilles Keno de 4 à 10 numéros',
        'Filtres mathématiques avancés (somme, parité, dizaines, écarts, nombres premiers)',
        'Réducteur combinatoire glouton avec mesure de couverture des paires',
        'Simulateur Monte-Carlo 10 000 tirages et backtest historique CSV',
        'Carnet local (30 grilles), carte thermique 1–56 et export PNG HD, CSV et PDF',
      ],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    });
  }

  if (meta.isArticle) {
    graph.push({
      '@type': 'Article',
      '@id': `${meta.canonical}#article`,
      headline: meta.h1,
      name: meta.title,
      description: meta.description,
      inLanguage: 'fr-FR',
      mainEntityOfPage: { '@id': `${meta.canonical}#webpage` },
      image: {
        '@type': 'ImageObject',
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
      },
      author: { '@id': `${SITE_ORIGIN}/#organization` },
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    });
  }

  if (slug === '/reducteur') {
    graph.push({
      '@type': 'HowTo',
      '@id': `${meta.canonical}#howto`,
      name: 'Comment réduire vos combinaisons Keno en grilles optimisées',
      description:
        'Préparez un ensemble de numéros favoris et générez un nombre maîtrisé de grilles Keno optimisées pour la couverture des paires.',
      inLanguage: 'fr-FR',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Sélectionner votre ensemble de numéros',
          text: 'Choisissez entre 4 et 56 numéros sur le tableau interactif (par exemple 16 ou 20 numéros favoris).',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Régler la taille et le budget de grilles',
          text: 'Définissez le nombre de numéros par grille (4 à 10), la quantité de grilles souhaitées et le chevauchement maximal.',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Lancer la réduction et exporter vos grilles',
          text: 'Analysez la couverture des paires obtenue puis exportez vos grilles au format CSV, PDF ou Ticket PNG.',
        },
      ],
    });
  }

  if (slug === '/arene') {
    graph.push({
      '@type': 'HowTo',
      '@id': `${meta.canonical}#howto`,
      name: 'Comment lancer un duel de grilles Keno sur 365 à 3 650 tirages',
      description:
        'Comparez votre grille à un flash aléatoire et à une grille équilibrée sur des tirages simulés ou sur votre historique CSV FDJ.',
      inLanguage: 'fr-FR',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Composer ou charger votre grille',
          text: 'Sélectionnez entre 4 et 10 numéros parmi 56, importez une grille depuis l’Analyseur ou le Carnet, ou cliquez sur Équilibrer.',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Choisir la source et l’horizon de simulation',
          text: 'Lancez un duel sur 30, 90, 365, 1 825 ou 3 650 tirages simulés, ou rejouez chronologiquement votre fichier CSV officiel FDJ.',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Analyser la variance et exporter votre carte PNG',
          text: 'Observez les courbes d’écart à l’espérance, les cotes hypergéométriques exactes des grands moments, vos badges locaux et téléchargez la carte récapitulative PNG.',
        },
      ],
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

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(val: string): string {
  return val.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Semantic pre-rendered HTML inside #root with ZERO nested <div> elements so the
// replacement regex stays 100% idempotent even when re-run at SSR time.
// Replaced instantaneously on client boot via createRoot(...).render(<App />).
function buildPrerenderedRootFallbackHtml(slug: PageSlug): string {
  const meta = PAGE_SEO_CONFIG[slug];
  const primaryLinks: PageSlug[] = [
    '/',
    '/generateur',
    '/filtres',
    '/reducteur',
    '/statistiques',
    '/analyseur',
    '/arene',
    '/probabilites',
    '/guide-keno',
  ];

  const navItems = primaryLinks
    .map((p) => `<a href="${p}">${escapeHtmlText(PAGE_SEO_CONFIG[p].breadcrumbName)}</a>`)
    .join(' · ');

  const highlightsHtml = meta.highlights
    .map((item) => `<li>${escapeHtmlText(item)}</li>`)
    .join('');

  const relatedHtml = meta.relatedLinks
    .map((p) => `<li><a href="${p}">${escapeHtmlText(PAGE_SEO_CONFIG[p].title)}</a></li>`)
    .join('');

  const faqsHtml =
    meta.faqs && meta.faqs.length > 0
      ? `<section><h2>Questions fréquentes</h2>${meta.faqs
          .map((f) => `<article><h3>${escapeHtmlText(f.q)}</h3><p>${escapeHtmlText(f.a)}</p></article>`)
          .join('')}</section>`
      : '';

  return [
    `<header><nav aria-label="Navigation principale">${navItems}</nav></header>`,
    `<main>`,
    `<h1>${escapeHtmlText(meta.h1)}</h1>`,
    `<p>${escapeHtmlText(meta.intro)}</p>`,
    `<section><h2>Fonctionnalités et principes</h2><ul>${highlightsHtml}</ul></section>`,
    faqsHtml,
    `<section><h2>Pages liées sur Keno Optimizer</h2><ul>${relatedHtml}</ul></section>`,
    `</main>`,
    `<footer><p>Site réservé aux personnes majeures (18+). Jouer comporte des risques : 09 74 75 13 13 — Joueurs Info Service. Outil indépendant non affilié à la FDJ.</p><nav aria-label="Informations légales"><a href="/a-propos">À propos</a> · <a href="/contact">Contact</a> · <a href="/jeu-responsable">Jeu responsable</a> · <a href="/mentions-legales">Mentions légales</a> · <a href="/confidentialite">Confidentialité</a></nav></footer>`,
  ].join('');
}

export function injectRouteSeoIntoHtml(html: string, slug: PageSlug, isNotFound = false): string {
  const meta = PAGE_SEO_CONFIG[slug];
  const jsonLd = buildSchemaGraphJsonLd(slug);
  const robotsValue = isNotFound ? 'noindex, follow' : 'index, follow';

  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlText(meta.title)}</title>`);
  out = out.replace(
    /<meta\s+name="description"[\s\S]*?\/?>/i,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
  );
  out = out.replace(
    /<meta\s+name="robots"[\s\S]*?\/?>/i,
    `<meta name="robots" content="${robotsValue}" />`,
  );
  out = out.replace(
    /<link\s+rel="canonical"[\s\S]*?\/?>/i,
    `<link rel="canonical" href="${escapeAttr(meta.canonical)}" />`,
  );
  out = out.replace(
    /<link\s+rel="alternate"\s+hreflang="fr"[\s\S]*?\/?>/i,
    `<link rel="alternate" hreflang="fr" href="${escapeAttr(meta.canonical)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:url"[\s\S]*?\/?>/i,
    `<meta property="og:url" content="${escapeAttr(meta.canonical)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:title"[\s\S]*?\/?>/i,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:description"[\s\S]*?\/?>/i,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:image"[\s\S]*?\/?>/i,
    `<meta property="og:image" content="${escapeAttr(OG_IMAGE_URL)}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:url"[\s\S]*?\/?>/i,
    `<meta name="twitter:url" content="${escapeAttr(meta.canonical)}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/?>/i,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/?>/i,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/?>/i,
    `<meta name="twitter:image" content="${escapeAttr(OG_IMAGE_URL)}" />`,
  );
  out = out.replace(
    /<script\s+type="application\/ld\+json"\s+id="keno-seo-jsonld">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json" id="keno-seo-jsonld">${jsonLd}</script>`,
  );
  out = out.replace(
    /<div id="root">[\s\S]*?<\/div>/i,
    `<div id="root">${buildPrerenderedRootFallbackHtml(slug)}</div>`,
  );

  return out;
}

export function buildSitemapXml(lastmod = new Date().toISOString().slice(0, 10)): string {
  const urls = Object.values(PAGE_SEO_CONFIG)
    .map(
      (meta) =>
        `  <url>\n    <loc>${meta.canonical}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${Number(meta.sitemapPriority) >= 0.8 ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${meta.sitemapPriority}</priority>\n  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
