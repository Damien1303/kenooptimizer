import React, { Suspense, lazy } from 'react';
import { Layout } from '@/src/components/Layout';
import { KenoProvider, useKeno } from '@/src/context/KenoContext';
import { HomePage } from '@/src/pages/HomePage';

const GenerateurPage = lazy(() =>
  import('@/src/pages/GenerateurPage').then((m) => ({ default: m.GenerateurPage })),
);
const FiltresPage = lazy(() =>
  import('@/src/pages/FiltresPage').then((m) => ({ default: m.FiltresPage })),
);
const ReducteurPage = lazy(() =>
  import('@/src/pages/ReducteurPage').then((m) => ({ default: m.ReducteurPage })),
);
const StatistiquesPage = lazy(() =>
  import('@/src/pages/StatistiquesPage').then((m) => ({ default: m.StatistiquesPage })),
);
const AnalyseurPage = lazy(() =>
  import('@/src/pages/AnalyseurPage').then((m) => ({ default: m.AnalyseurPage })),
);
const ProbabilitesPage = lazy(() =>
  import('@/src/pages/ProbabilitesPage').then((m) => ({ default: m.ProbabilitesPage })),
);
const GuideKenoPage = lazy(() =>
  import('@/src/pages/GuideKenoPage').then((m) => ({ default: m.GuideKenoPage })),
);
const AProposPage = lazy(() =>
  import('@/src/pages/EditorialPages').then((m) => ({ default: m.AProposPage })),
);
const ContactPage = lazy(() =>
  import('@/src/pages/EditorialPages').then((m) => ({ default: m.ContactPage })),
);
const MentionsLegalesPage = lazy(() =>
  import('@/src/pages/EditorialPages').then((m) => ({ default: m.MentionsLegalesPage })),
);
const JeuResponsablePage = lazy(() =>
  import('@/src/pages/EditorialPages').then((m) => ({ default: m.JeuResponsablePage })),
);
const ConfidentialitePage = lazy(() =>
  import('@/src/pages/EditorialPages').then((m) => ({ default: m.ConfidentialitePage })),
);

const RouteFallback: React.FC = () => (
  <div className="min-h-[420px] flex items-center justify-center text-sm text-slate-600 dark:text-slate-400">
    Chargement de l&apos;outil…
  </div>
);

const PageRouter: React.FC = () => {
  const { currentPage } = useKeno();

  if (currentPage === '/') {
    return <HomePage />;
  }

  return (
    <Suspense fallback={<RouteFallback />}>
      {currentPage === '/generateur' && <GenerateurPage />}
      {currentPage === '/filtres' && <FiltresPage />}
      {currentPage === '/reducteur' && <ReducteurPage />}
      {currentPage === '/statistiques' && <StatistiquesPage />}
      {currentPage === '/analyseur' && <AnalyseurPage />}
      {currentPage === '/probabilites' && <ProbabilitesPage />}
      {currentPage === '/guide-keno' && <GuideKenoPage />}
      {currentPage === '/a-propos' && <AProposPage />}
      {currentPage === '/contact' && <ContactPage />}
      {currentPage === '/mentions-legales' && <MentionsLegalesPage />}
      {currentPage === '/jeu-responsable' && <JeuResponsablePage />}
      {currentPage === '/confidentialite' && <ConfidentialitePage />}
    </Suspense>
  );
};

export default function App() {
  return (
    <KenoProvider>
      <Layout>
        <PageRouter />
      </Layout>
    </KenoProvider>
  );
}
