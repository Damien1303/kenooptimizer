import React, { useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { AdSlot } from '@/src/components/AdSlot';
import { useKeno } from '@/src/context/KenoContext';

export const AProposPage: React.FC = () => {
  const { navigate } = useKeno();

  return (
    <div className="space-y-8 max-w-4xl">
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white">
          À propos de Keno Optimizer
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Keno Optimizer est une suite d&apos;outils mathématiques et statistiques dédiée à la
          préparation structurée de grilles pour le nouveau Keno à 56 numéros.
        </p>
      </header>

      <section className="glass-surface rounded-2xl p-6 sm:p-8 space-y-4 text-sm sm:text-base text-slate-300 leading-relaxed">
        <h2 className="text-xl font-display font-semibold text-white">
          Rigueur mathématique et transparence totale
        </h2>
        <p>
          Contrairement aux sites promettant des &laquo; numéros gagnants &raquo; ou des algorithmes
          prédictifs, Keno Optimizer repose sur un principe simple : tous les tirages sont
          aléatoires et indépendants. Aucune formule ne peut anticiper le tirage de 20 h.
        </p>
        <p>
          Nos outils se concentrent sur ce que les mathématiques permettent réellement : combiner
          des critères de structure (filtres), réduire un ensemble élargi de numéros tout en
          mesurant objectivement la couverture des paires, calculer les probabilités
          hypergéométriques exactes et analyser uniquement les historiques CSV que vous fournissez.
        </p>
        <div className="pt-2 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => navigate('/probabilites')}
            className="text-sm font-semibold text-teal-300 hover:text-teal-200 underline underline-offset-4 cursor-pointer"
          >
            Voir nos formules mathématiques
          </button>
          <button
            type="button"
            onClick={() => navigate('/jeu-responsable')}
            className="text-sm font-semibold text-[#E5C158] hover:text-[#F6DF96] underline underline-offset-4 cursor-pointer"
          >
            Consulter la page Jeu responsable
          </button>
        </div>
      </section>

      <AdSlot placement="editorial" />
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Question technique');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <header className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white">Contact</h1>
        <p className="text-sm sm:text-base text-slate-400">
          Une suggestion d&apos;outil, une remarque sur le format d&apos;import CSV ou une question
          sur nos calculs combinatoires ? Écrivez-nous ci-dessous.
        </p>
      </header>

      {submitted ? (
        <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 text-teal-300">
            <CheckCircle2 className="w-6 h-6 shrink-0" />
            <h2 className="text-lg font-display font-semibold text-white">
              Message préparé et enregistré localement
            </h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Merci {name}. Cet environnement fonctionnant intégralement côté navigateur sans serveur
            de messagerie externe, votre message n&apos;a pas été transmis à un serveur tiers. Pour
            nous joindre directement, vous pouvez également copier votre message vers votre client
            e-mail habituel.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setMessage('');
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-white/15 text-slate-200 hover:bg-white/[0.06] cursor-pointer"
          >
            Rédiger un autre message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300">
                Nom ou pseudonyme
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Votre nom"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-900/80 border border-white/12 text-sm text-white placeholder:text-slate-500"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="block text-xs font-medium text-slate-300">
                Adresse e-mail
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.fr"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-900/80 border border-white/12 text-sm text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-subject" className="block text-xs font-medium text-slate-300">
              Objet
            </label>
            <select
              id="contact-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-slate-900/80 border border-white/12 text-sm text-white"
            >
              <option value="Question technique">Question technique</option>
              <option value="Suggestion d'évolution">Suggestion d&apos;évolution</option>
              <option value="Signalement d'anomalie">Signalement d&apos;anomalie</option>
              <option value="Partenariat">Partenariat</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300">
              Message
            </label>
            <textarea
              id="contact-message"
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Décrivez votre demande..."
              className="w-full p-3.5 rounded-xl bg-slate-900/80 border border-white/12 text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-teal-400 to-teal-300 text-slate-950 hover:from-teal-300 hover:to-teal-200 transition-all cursor-pointer"
          >
            Envoyer le message
          </button>
        </form>
      )}
    </div>
  );
};

export const JeuResponsablePage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl">
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white">
          Jeu responsable &amp; Indépendance
        </h1>
        <p className="text-sm sm:text-base text-slate-400">
          Information essentielle sur le hasard, les limites statistiques et la prévention des
          risques.
        </p>
      </header>

      <section className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 text-[#E5C158] shrink-0 mt-0.5" />
          <p className="text-base sm:text-lg font-medium text-white leading-relaxed">
            « Keno Optimizer est un outil indépendant d&apos;analyse et de préparation de
            combinaisons. Il n&apos;est pas affilié à la Française des Jeux. Les tirages sont
            aléatoires et aucune méthode ne permet de prévoir les prochains résultats ou de garantir
            un gain. Les statistiques historiques ne prédisent pas les tirages futurs. »
          </p>
        </div>

        <div className="border-t border-white/[0.08] pt-5 space-y-3 text-sm sm:text-base text-slate-300 leading-relaxed">
          <p>
            <strong className="text-white">Rappel important :</strong> jouer comporte un risque de
            perte financière, d&apos;endettement et de dépendance. Le jeu doit toujours rester un
            divertissement occasionnel avec un budget strictement maîtrisé et fixé à l&apos;avance.
          </p>
          <p>
            Les jeux d&apos;argent sont interdits aux mineurs de moins de 18 ans.
          </p>
          <p className="text-slate-400 text-sm">
            Besoin d&apos;aide ou de conseils ? En France, vous pouvez contacter Joueurs Info
            Service au <span className="font-mono text-white">09 74 75 13 13</span> (appel non
            surtaxé) ou consulter le site officiel{' '}
            <span className="text-teal-300">joueurs-info-service.fr</span>.
          </p>
        </div>
      </section>
    </div>
  );
};

export const MentionsLegalesPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl">
      <header className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white">
          Mentions légales
        </h1>
        <p className="text-sm text-slate-400">
          Informations relatives à l&apos;édition et au cadre d&apos;utilisation de Keno Optimizer.
        </p>
      </header>

      <section className="glass-surface rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-slate-300 leading-relaxed">
        <div className="space-y-2">
          <h2 className="text-lg font-display font-semibold text-white">1. Nature du service</h2>
          <p>
            Keno Optimizer est un outil logiciel en ligne dédié au calcul combinatoire, au filtrage
            et à l&apos;analyse statistique locale de fichiers CSV. Le site ne propose aucune prise
            de jeu, aucun pari, aucune transaction financière et aucune validation de bulletin.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-display font-semibold text-white">
            2. Absence d&apos;affiliation
          </h2>
          <p>
            Keno Optimizer est une plateforme indépendante. Elle n&apos;est ni éditée, ni
            sponsorisée, ni approuvée par la Française des Jeux (FDJ). Les noms et marques cités à
            titre descriptif restent la propriété exclusive de leurs détenteurs respectifs.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-display font-semibold text-white">
            3. Propriété intellectuelle &amp; Responsabilité
          </h2>
          <p>
            Les algorithmes, l&apos;interface graphique, le logo géométrique et les contenus
            éditoriaux de Keno Optimizer sont protégés. L&apos;utilisateur demeure seul responsable
            de l&apos;usage qu&apos;il fait des combinaisons préparées et exportées.
          </p>
        </div>
      </section>
    </div>
  );
};

export const ConfidentialitePage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl">
      <header className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white">
          Politique de confidentialité
        </h1>
        <p className="text-sm text-slate-400">
          Transparence sur le traitement de vos données et le stockage local dans votre navigateur.
        </p>
      </header>

      <section className="glass-surface rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-slate-300 leading-relaxed">
        <div className="space-y-2">
          <h2 className="text-lg font-display font-semibold text-white">
            1. Traitement 100 % local dans le navigateur
          </h2>
          <p>
            Tous les calculs (génération, filtrage, réduction, analyse de grille et lecture de
            fichiers CSV) s&apos;exécutent exclusivement dans votre navigateur. Vos fichiers CSV et
            vos sélections ne sont jamais envoyés vers un serveur externe.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-display font-semibold text-white">
            2. Stockage local (localStorage)
          </h2>
          <p>
            Afin de préserver vos filtres configurés et vos tirages CSV importés entre deux visites
            sur le même appareil, Keno Optimizer utilise le stockage local de votre navigateur.
            Vous pouvez effacer ces données à tout moment depuis l&apos;onglet Statistiques ou les
            paramètres de votre navigateur.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-display font-semibold text-white">
            3. Emplacements partenaires futurs
          </h2>
          <p>
            Des emplacements discrets sont réservés pour une éventuelle monétisation future. Aucun
            traceur publicitaire intrusif n&apos;est actif actuellement.
          </p>
        </div>
      </section>
    </div>
  );
};
