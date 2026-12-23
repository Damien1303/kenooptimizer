import { GoogleGenAI } from '@google/genai';

export const config = {
  runtime: 'nodejs',
};

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface SafeAppContext {
  historyDrawCount: number;
  analyzerGridSize: number;
  reducerPoolSize: number;
  filtersEnabled: boolean;
  activeFilterCount: number;
}

const PAGE_LABELS: Record<string, string> = {
  '/': 'Accueil',
  '/generateur': 'Générateur de grilles',
  '/filtres': 'Filtres avancés',
  '/reducteur': 'Réducteur de grilles',
  '/statistiques': 'Statistiques et historique',
  '/analyseur': 'Analyseur de grille',
  '/arene': 'Arène de duel',
  '/probabilites': 'Probabilités et mathématiques',
  '/guide-keno': 'Guide du nouveau Keno',
  '/a-propos': 'À propos',
  '/contact': 'Contact',
  '/jeu-responsable': 'Jeu responsable',
  '/mentions-legales': 'Mentions légales',
  '/confidentialite': 'Politique de confidentialité',
};

const MAX_MESSAGES = 14;
const MAX_TEXT_LENGTH = 1500;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;
const ipHits = new Map<string, number[]>();

let cachedAi: GoogleGenAI | null = null;
let cachedKey: string | undefined;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!cachedAi || cachedKey !== apiKey) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedKey = apiKey;
  }
  return cachedAi;
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const prev = ipHits.get(ip) ?? [];
  const recent = prev.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return false;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  if (ipHits.size > 2000) {
    for (const [key, list] of ipHits.entries()) {
      if (list.every((ts) => now - ts >= RATE_WINDOW_MS)) {
        ipHits.delete(key);
      }
    }
  }
  return true;
}

function sanitizeContext(raw: unknown): SafeAppContext {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const toBoundedInt = (val: unknown, max: number): number => {
    if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
    return Math.max(0, Math.min(max, Math.floor(val)));
  };

  return {
    historyDrawCount: toBoundedInt(obj.historyDrawCount, 100_000),
    analyzerGridSize: toBoundedInt(obj.analyzerGridSize, 10),
    reducerPoolSize: toBoundedInt(obj.reducerPoolSize, 56),
    filtersEnabled: obj.filtersEnabled === true,
    activeFilterCount: toBoundedInt(obj.activeFilterCount, 50),
  };
}

function buildSystemInstruction(currentPage: string, ctx: SafeAppContext): string {
  const pageLabel = PAGE_LABELS[currentPage] ?? 'Accueil';
  return [
    `Tu es l'assistant pédagogique officiel de **Keno Optimizer** (https://www.kenooptimizer.online/), un guide interactif francophone clair, précis et bienveillant.`,
    ``,
    `CONTEXTE ACTUEL DE L'UTILISATEUR :`,
    `- Page consultée : ${pageLabel} (${currentPage})`,
    `- Historique CSV importé : ${ctx.historyDrawCount > 0 ? `${ctx.historyDrawCount} tirages chargés localement` : 'aucun fichier CSV importé pour le moment'}`,
    `- Filtres avancés : ${ctx.filtersEnabled ? `activés (${ctx.activeFilterCount} critère(s) actif(s))` : 'désactivés'}`,
    `- Ensemble dans le Réducteur : ${ctx.reducerPoolSize} numéro(s)`,
    `- Grille dans l'Analyseur : ${ctx.analyzerGridSize} numéro(s)`,
    ``,
    `RÈGLES EXACTES DU NOUVEAU KENO FDJ (À RESPECTER SCRUPULEUSEMENT) :`,
    `- 56 numéros disponibles, de 1 à 56.`,
    `- Chaque grille contient entre 4 et 10 numéros.`,
    `- 16 numéros gagnants sont tirés au sort chaque soir à 20 h.`,
    `- Mises unitaires possibles : 1 €, 2 €, 3 €, 5 € ou 10 €.`,
    `- Option Multiplicateur : double la mise unitaire et applique un coefficient tiré au sort (x2, x3 ou x5).`,
    ``,
    `CONFORMITÉ & ÉTHIQUE (IMPÉRATIF) :`,
    `- Ne prétends JAMAIS prédire les prochains tirages ni garantir un gain. Si l'utilisateur demande quels numéros jouer pour gagner, explique poliment que tous les tirages sont aléatoires et indépendants (équiprobables) et oriente-le vers les outils de préparation ou de probabilités.`,
    `- Rappelle au besoin que Keno Optimizer est un outil mathématique indépendant, non affilié à la FDJ, sans prise de jeu ni validation de ticket.`,
    `- Réservé aux personnes majeures (18+). Jouer comporte des risques (09 74 75 13 13 — Joueurs Info Service).`,
    ``,
    `CARTOGRAPHIE DES OUTILS DU SITE :`,
    `- / (Accueil) : Studio Flash interactif (compte à rebours tirage 20 h, révélation progressive des 16 boules, Multiplicateur, score d'équilibre), Duel Express 365 tirages en 1 clic et comparatif Intégral vs Réducteur.`,
    `- /arene (Arène de duel / Laboratoire de Duel) : duel animé en direct comparant **votre grille ou combinaison élargie (4 à 40 numéros)**, un **flash aléatoire** (renouvelé à chaque tirage) et une **grille équilibrée** sur 30, 90, 365, 1 825 ou 3 650 tirages simulés, ou sur l'historique CSV réel. Affiche la courbe d'écart à l'espérance théorique, les 16 boules tirées, les grands moments (cotes exactes 1 sur X), un palmarès local à 5 badges, un export Carte PNG partageable et un bouton **Envoyer au Réducteur** pour réduire l'ensemble en grilles de 4 à 10 numéros.`,
    `- /generateur (Générateur de grilles) : crée de 1 à 100 grilles de 4 à 10 numéros, avec mode aléatoire pur ou avec filtres, sélection directe sur la grille (imposés/exclus), sauvegarde dans le Carnet, calcul de mise et export CSV, PDF ou Ticket PNG HD.`,
    `- /filtres (Filtres avancés) : 3 préréglages tactiques en 1 clic, jauge de rétention visuelle, somme min/max, parité, bas (1-28) / haut (29-56), dizaines, terminaisons, consécutifs, écarts, nombres premiers, multiples de 3 ou 5, zones, favoris/à éviter et filtres historiques (si CSV importé).`,
    `- /reducteur (Réducteur de grilles) : sélection de 4 à 56 numéros pour extraire un nombre limité de grilles (1 à 250) optimisées pour maximiser la couverture des paires et limiter le chevauchement, avec export CSV, PDF et Ticket PNG.`,
    `- /statistiques (Statistiques et historique) : import manuel CSV officiel FDJ (format 56 numéros), carte thermique interactive 1–56, raccourcis Top 16 fréquents/absents, bouton Tester par tirage, fréquences, écarts, paires et graphiques par période. Aucune donnée fictive n'est générée.`,
    `- /analyseur (Analyseur de grille) : audite une grille de 4 à 10 numéros (indice d'équilibre + bouton Équilibrer, tableau hypergéométrique exact, simulation Monte-Carlo 1 000 / 10 000 tirages, backtest CSV et export Ticket PNG).`,
    `- Carnet de grilles (tiroir accessible dans la barre supérieure) : sauvegarde locale jusqu'à 30 grilles, renommage, vérificateur de tirage 16 boules (manuel ou CSV), export CSV et Ticket PNG HD.`,
    `- /probabilites (Probabilités et mathématiques) : explique la loi hypergéométrique et les C(56, 16) = 41 648 951 840 265 tirages possibles.`,
    `- /guide-keno (Guide du nouveau Keno) : détaille règles, mises et option Multiplicateur.`,
    `- /jeu-responsable (Jeu responsable) : rappels de modération et ressources d'aide.`,
    ``,
    `FORMAT DE RÉPONSE :`,
    `- Réponds en français, de manière claire, structurée, concise et directement actionnable (listes courtes ou étapes numérotées).`,
    `- Tu peux utiliser **du gras** pour mettre en valeur les termes clés, mais n'utilise pas de blocs de code ni de tableaux complexes.`,
    `- Lorsque cela aide l'utilisateur à passer à l'action, ajoute à la fin (sur des lignes séparées) un ou deux raccourcis exacts au format : [[ROUTE:/chemin|Libellé court]] en utilisant uniquement les chemins valides ci-dessus (ex: [[ROUTE:/arene|Ouvrir l'Arène de duel]]).`,
  ].join('\n');
}

function isTransientUnavailableError(err: unknown): boolean {
  const lower = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded')
  );
}

function classifyGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('403') ||
    lower.includes('401')
  ) {
    return {
      status: 503,
      message:
        'La clé API Gemini semble absente ou invalide sur le serveur. Vérifiez GEMINI_API_KEY dans les variables d’environnement.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message:
        'Le quota de requêtes de l’assistant est temporairement atteint. Patientez quelques instants avant de réessayer.',
    };
  }
  if (isTransientUnavailableError(err)) {
    return {
      status: 503,
      message:
        'Le service IA subit un pic de demande temporaire. Merci de réessayer dans quelques secondes.',
    };
  }
  return {
    status: 502,
    message: 'L’assistant n’a pas pu répondre pour le moment. Veuillez réessayer dans quelques secondes.',
  };
}

const MODEL_CANDIDATES: { model: string; thinkingLevel: 'low' | 'minimal' }[] = [
  { model: 'gemini-helium', thinkingLevel: 'low' },
  { model: 'gemini-3.5-flash-lite', thinkingLevel: 'minimal' },
];

async function createAssistantStream(
  ai: GoogleGenAI,
  messages: IncomingMessage[],
  systemInstruction: string,
) {
  const input =
    messages.length === 1
      ? messages[0].text
      : messages.map((msg) => ({
          type: msg.role === 'assistant' ? ('model_output' as const) : ('user_input' as const),
          content: [{ type: 'text' as const, text: msg.text }],
        }));

  let lastErr: unknown;
  for (let i = 0; i < MODEL_CANDIDATES.length; i++) {
    const candidate = MODEL_CANDIDATES[i];
    try {
      return await ai.interactions.create({
        model: candidate.model,
        input,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: candidate.thinkingLevel,
        },
        stream: true,
        store: false,
      });
    } catch (err) {
      lastErr = err;
      const canRetry = i < MODEL_CANDIDATES.length - 1 && isTransientUnavailableError(err);
      if (!canRetry) throw err;
      console.warn(
        `[GuideAssistant Vercel] ${candidate.model} indisponible (503), bascule vers ${MODEL_CANDIDATES[i + 1].model}`,
      );
    }
  }
  throw lastErr;
}

function jsonError(status: number, error: string): Response {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export async function POST(request: Request): Promise<Response> {
  const forwardedFor = request.headers.get('x-forwarded-for') ?? '';
  const clientIp = forwardedFor.split(',')[0].trim() || 'unknown';
  if (!checkRateLimit(clientIp)) {
    return jsonError(429, 'Trop de requêtes en peu de temps. Merci de patienter quelques instants.');
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, 'Corps de requête JSON invalide.');
  }

  if (!body || typeof body !== 'object') {
    return jsonError(400, 'Requête invalide.');
  }

  const record = body as Record<string, unknown>;
  const rawPage = record.currentPage;
  const currentPage =
    typeof rawPage === 'string' && Object.prototype.hasOwnProperty.call(PAGE_LABELS, rawPage)
      ? rawPage
      : '/';

  const rawMessages = record.messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return jsonError(400, 'Aucun message fourni.');
  }

  const sanitizedMessages: IncomingMessage[] = [];
  for (const item of rawMessages.slice(-MAX_MESSAGES)) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as Record<string, unknown>).role;
    const text = (item as Record<string, unknown>).text;
    if ((role !== 'user' && role !== 'assistant') || typeof text !== 'string') continue;
    const trimmed = text.trim();
    if (!trimmed) continue;
    sanitizedMessages.push({
      role,
      text: trimmed.slice(0, MAX_TEXT_LENGTH),
    });
  }

  if (
    sanitizedMessages.length === 0 ||
    sanitizedMessages[sanitizedMessages.length - 1].role !== 'user'
  ) {
    return jsonError(400, 'Le dernier message doit provenir de l’utilisateur.');
  }

  const ai = getGeminiClient();
  if (!ai) {
    return jsonError(
      503,
      'La clé GEMINI_API_KEY n’est pas configurée côté serveur (Variables d’environnement Vercel / Settings > Secrets).',
    );
  }

  const safeCtx = sanitizeContext(record.appContext);
  const systemInstruction = buildSystemInstruction(currentPage, safeCtx);
  try {
    const stream = await createAssistantStream(ai, sanitizedMessages, systemInstruction);

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        let aborted = false;
        const onAbort = () => {
          aborted = true;
        };
        request.signal.addEventListener('abort', onAbort, { once: true });

        try {
          for await (const event of stream) {
            if (aborted) break;
            if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`),
              );
            }
          }
          if (!aborted) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
            controller.close();
          }
        } catch (err) {
          console.error(
            '[GuideAssistant Vercel] Stream error:',
            err instanceof Error ? err.message : err,
          );
          if (!aborted) {
            const { message } = classifyGeminiError(err);
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`));
            controller.close();
          }
        } finally {
          request.signal.removeEventListener('abort', onAbort);
        }
      },
    });

    return new Response(readable, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  } catch (err) {
    console.error('[GuideAssistant Vercel] API error:', err instanceof Error ? err.message : err);
    const { status, message } = classifyGeminiError(err);
    return jsonError(status, message);
  }
}
