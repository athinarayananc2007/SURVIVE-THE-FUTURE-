import React from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { AppShell } from './components/layout/AppShell';
import { ToastHost } from './components/common/ToastHost';
import { LandingPage } from './pages/LandingPage';
import { NewLifePage } from './pages/NewLifePage';
import { CharacterCreationPage } from './pages/CharacterCreationPage';
import { WorldPlayPage } from './pages/WorldPlayPage';
import { EndingPage } from './pages/EndingPage';
import { FinalReportPage } from './pages/FinalReportPage';

const RouterView: React.FC = () => {
  const { game, section } = useGame();

  if (section === 'landing') return <LandingPage />;
  if (section === 'new_life') return <NewLifePage />;
  if (section === 'create') return <CharacterCreationPage />;

  if (!game) {
    return <LandingPage />;
  }

  if (section === 'ending') {
    return (
      <AppShell>
        <EndingPage />
      </AppShell>
    );
  }

  if (section === 'report' && game.completed) {
    return (
      <AppShell>
        <FinalReportPage />
      </AppShell>
    );
  }

  return <WorldPlayPage />;
};

export const App: React.FC = () => {
  return (
    <GameProvider>
      <RouterView />
      <ToastHost />
    </GameProvider>
  );
};

export default App;
