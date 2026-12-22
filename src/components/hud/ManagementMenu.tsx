import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Briefcase,
  Compass,
  FileBarChart2,
  Globe2,
  GraduationCap,
  History,
  LayoutDashboard,
  Play,
  Save,
  Settings,
  Wallet,
  X,
} from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { NavSection } from '../../types/game';
import { DashboardPage } from '../../pages/DashboardPage';
import { LifeStagePage } from '../../pages/LifeStagePage';
import { SkillTreePage } from '../../pages/SkillTreePage';
import { LearningCenterPage } from '../../pages/LearningCenterPage';
import { CareerPage } from '../../pages/CareerPage';
import { FinancePage } from '../../pages/FinancePage';
import { WorldPage } from '../../pages/WorldPage';
import { HistoryPage } from '../../pages/HistoryPage';
import { AchievementsPage } from '../../pages/AchievementsPage';
import { SettingsPage } from '../../pages/SettingsPage';
import { FinalReportPage } from '../../pages/FinalReportPage';

interface ManagementMenuProps {
  activeTab: NavSection;
  onChangeTab: (tab: NavSection) => void;
  onResume: () => void;
}

const MENU_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'life', label: 'Life Stage', icon: Compass },
  { id: 'skills', label: 'Skills', icon: GraduationCap },
  { id: 'learning', label: 'Learning', icon: BookOpen },
  { id: 'career', label: 'Career', icon: Briefcase },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'world', label: 'World', icon: Globe2 },
  { id: 'history', label: 'History', icon: History },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const ManagementMenu: React.FC<ManagementMenuProps> = ({
  activeTab,
  onChangeTab,
  onResume,
}) => {
  const { game, saveNow } = useGame();
  if (!game) return null;

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <DashboardPage />;
      case 'life':
        return <LifeStagePage />;
      case 'skills':
        return <SkillTreePage />;
      case 'learning':
        return <LearningCenterPage />;
      case 'career':
        return <CareerPage />;
      case 'finance':
        return <FinancePage />;
      case 'world':
        return <WorldPage />;
      case 'history':
        return <HistoryPage />;
      case 'achievements':
        return <AchievementsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'report':
        return <FinalReportPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex flex-col bg-void/90 backdrop-blur-md"
    >
      {/* Top Bar */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-line-subtle bg-surface/90 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-brand-blue/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-blue-300">
            Paused
          </span>
          <p className="hidden font-display text-sm font-semibold tracking-wider text-white sm:block">
            SURVIVE THE FUTURE
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => saveNow()} className="btn-secondary px-3 py-1.5 text-xs">
            <Save className="h-3.5 w-3.5" /> Save
          </button>
          <button onClick={onResume} className="btn-primary px-4 py-1.5 text-xs">
            <Play className="h-3.5 w-3.5" /> Resume City
          </button>
          <button onClick={onResume} className="btn-ghost p-1.5" aria-label="Close pause menu">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Sidebar + Content */}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-line-subtle bg-surface/60 p-2 md:w-52 md:flex-col md:border-b-0 md:border-r md:p-3">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeTab(item.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-brand-blue/15 text-white ring-1 ring-inset ring-brand-blue/35'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
          {game.completed && (
            <button
              onClick={() => onChangeTab('report')}
              className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium ${
                activeTab === 'report'
                  ? 'bg-brand-violet/25 text-white'
                  : 'text-violet-300 hover:bg-brand-violet/10'
              }`}
            >
              <FileBarChart2 className="h-4 w-4 shrink-0" />
              Final Report
            </button>
          )}
        </nav>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto max-w-6xl">{renderContent()}</div>
        </div>
      </div>
    </motion.div>
  );
};
