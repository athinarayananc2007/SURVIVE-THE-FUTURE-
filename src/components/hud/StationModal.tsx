import React from 'react';
import { motion } from 'framer-motion';
import {
  BatteryCharging,
  BookOpen,
  Briefcase,
  Cpu,
  GraduationCap,
  Layers,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { InteractiveStationDef } from '../../data/worldLayout';
import { useGame } from '../../context/GameContext';
import { LEARNING_ACTIVITIES, PROJECTS } from '../../data/skills';
import { SPECIALIZATIONS } from '../../data/lifeStages';
import { NavSection } from '../../types/game';
import { canStartProject } from '../../engine/progressionEngine';
import { formatCredits } from '../../utils/format';

interface StationModalProps {
  station: InteractiveStationDef;
  onClose: () => void;
  onOpenManagement: (tab: NavSection) => void;
}

export const StationModal: React.FC<StationModalProps> = ({
  station,
  onClose,
  onOpenManagement,
}) => {
  const {
    game,
    rest,
    runLearning,
    runProject,
    chooseSpecialization,
    promoteCareer,
    saveToVault,
    triggerAIEvent,
  } = useGame();

  if (!game) return null;

  const stageLearning = LEARNING_ACTIVITIES.filter((a) => a.stages.includes(game.stageId));
  const techLearning = stageLearning.filter((a) =>
    ['Programming', 'Emerging Technologies', 'Problem Solving', 'Creativity'].includes(a.category)
  );
  const studyLearning = stageLearning.filter((a) =>
    ['Basic Knowledge', 'Communication', 'Financial Literacy', 'Problem Solving'].includes(a.category)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 backdrop-blur-sm sm:items-center">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.2 }}
        className="panel-elevated w-full max-w-xl overflow-hidden border-line-strong"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line-subtle bg-white/[0.02] px-6 py-4">
          <div>
            <p className="label-caps" style={{ color: station.color }}>
              {station.district}
            </p>
            <h2 className="mt-0.5 font-display text-xl font-semibold text-white">
              {station.label}
            </h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5" aria-label="Close station">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-4 overflow-y-auto p-6">
          {/* Status bar */}
          <div className="flex items-center justify-between rounded-lg border border-line-subtle bg-surface px-4 py-2.5 text-xs">
            <span className="num text-teal-300">Energy: {game.attributes.energy}/100</span>
            <span className="num text-amber-300">Balance: {formatCredits(game.funds)}</span>
            <span className="num text-slate-300">Age: {Math.floor(game.age)}</span>
          </div>

          {/* HOME: Rest / Wake up */}
          {(station.kind === 'home_bed' || station.kind === 'cafe_recharge') && (
            <div className="space-y-3">
              <p className="text-sm text-slate-300">
                {station.kind === 'home_bed'
                  ? 'Sleep deeply to recover energy and reset for the next day of choices.'
                  : 'Grab a fresh espresso at Pulse Café and recharge your focus.'}
              </p>
              <button
                onClick={() => {
                  rest();
                  onClose();
                }}
                className="btn-primary w-full py-3"
              >
                <BatteryCharging className="h-4 w-4" />
                {station.kind === 'home_bed' ? 'Rest & Wake Up (+Energy)' : 'Recharge Energy (+Energy)'}
              </button>
            </div>
          )}

          {/* HOME: Computer */}
          {station.kind === 'home_computer' && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                onClick={() => onOpenManagement('overview')}
                className="panel p-4 text-left hover:border-brand-blue/50 hover:bg-surface-hover"
              >
                <p className="text-sm font-semibold text-white">Daily Schedule & Life</p>
                <p className="mt-1 text-xs text-slate-400">Open full Overview & events.</p>
              </button>
              <button
                onClick={() => onOpenManagement('skills')}
                className="panel p-4 text-left hover:border-brand-violet/50 hover:bg-surface-hover"
              >
                <p className="text-sm font-semibold text-white">Skill Tree</p>
                <p className="mt-1 text-xs text-slate-400">Upgrade core capabilities.</p>
              </button>
              <button
                onClick={() => {
                  void triggerAIEvent();
                  onOpenManagement('overview');
                }}
                className="panel p-4 text-left hover:border-brand-violet/50 hover:bg-surface-hover"
              >
                <p className="flex items-center gap-1.5 text-sm font-semibold text-violet-200">
                  <Sparkles className="h-4 w-4" /> Generate AI Event
                </p>
                <p className="mt-1 text-xs text-slate-400">Synthesize a dynamic challenge.</p>
              </button>
              <button
                onClick={() => onOpenManagement('finance')}
                className="panel p-4 text-left hover:border-amber-400/50 hover:bg-surface-hover"
              >
                <p className="text-sm font-semibold text-white">Savings & Budget</p>
                <p className="mt-1 text-xs text-slate-400">Manage credits & vault.</p>
              </button>
            </div>
          )}

          {/* SCHOOL / LIBRARY: Classes & Study */}
          {(station.kind === 'school_class' || station.kind === 'library_study') && (
            <div className="space-y-2.5">
              <p className="label-caps flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-teal-300" /> Available Learning Sessions
              </p>
              {(studyLearning.length > 0 ? studyLearning : stageLearning).map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line-subtle bg-surface p-3.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-white">{act.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{act.description}</p>
                    <p className="num mt-1 text-[10px] text-slate-500">
                      {formatCredits(act.cost)} · -{act.energyCost} Energy
                    </p>
                  </div>
                  <button
                    onClick={() => runLearning(act)}
                    disabled={game.funds < act.cost || game.attributes.energy < act.energyCost}
                    className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
                  >
                    Study
                  </button>
                </div>
              ))}
              <button
                onClick={() => onOpenManagement('learning')}
                className="btn-ghost w-full text-xs text-blue-300"
              >
                View Full Learning Center →
              </button>
            </div>
          )}

          {/* SCHOOL BOARD / COMMUNITY */}
          {(station.kind === 'school_board' || station.kind === 'community_bench') && (
            <div className="space-y-3">
              <p className="text-sm text-slate-300">
                {station.kind === 'school_board'
                  ? 'Review active competitions, life decisions, and stage progress.'
                  : 'Pause by the plaza fountain to reflect on evolving world eras and your journey.'}
              </p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => onOpenManagement('life')} className="btn-primary text-xs">
                  View Active Event & Stage
                </button>
                <button onClick={() => onOpenManagement('world')} className="btn-secondary text-xs">
                  World Evolution
                </button>
                <button onClick={() => onOpenManagement('history')} className="btn-secondary text-xs">
                  Life History
                </button>
              </div>
            </div>
          )}

          {/* TECH TRAINING CENTER */}
          {station.kind === 'training_terminal' && (
            <div className="space-y-3">
              <p className="label-caps flex items-center gap-1.5 text-violet-300">
                <Cpu className="h-3.5 w-3.5" /> Technical Labs & Challenges
              </p>
              {(techLearning.length > 0 ? techLearning : stageLearning).map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line-subtle bg-surface p-3.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-white">{act.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{act.description}</p>
                    <p className="num mt-1 text-[10px] text-slate-500">
                      {formatCredits(act.cost)} · -{act.energyCost} Energy
                    </p>
                  </div>
                  <button
                    onClick={() => runLearning(act)}
                    disabled={game.funds < act.cost || game.attributes.energy < act.energyCost}
                    className="btn-primary shrink-0 px-3 py-1.5 text-xs"
                  >
                    Train
                  </button>
                </div>
              ))}
              <button
                onClick={() => onOpenManagement('skills')}
                className="btn-secondary w-full text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-violet-300" /> Open Interactive Skill Tree
              </button>
            </div>
          )}

          {/* COLLEGE: Lecture & Specialization */}
          {station.kind === 'college_lecture' && (
            <div className="space-y-3">
              {game.stageId === 'higher_ed' && !game.character.specialization ? (
                <>
                  <p className="label-caps flex items-center gap-1.5 text-indigo-300">
                    <GraduationCap className="h-3.5 w-3.5" /> Declare Your Specialization
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {SPECIALIZATIONS.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => chooseSpecialization(s.id)}
                        className="rounded-xl border border-line-subtle bg-surface p-3 text-left hover:border-brand-violet/50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-white">{s.name}</span>
                          <span className="num text-[10px] text-amber-300">
                            {formatCredits(s.tuition)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-400">{s.description}</p>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-slate-300">
                    {game.character.specialization
                      ? `Declared specialization active. Continue sharpening skills or completing projects.`
                      : `Specialization unlocks in Higher Education (Age 18–23). Build foundational skills now!`}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => onOpenManagement('learning')} className="btn-primary text-xs">
                      Attend Classes & Projects
                    </button>
                    <button onClick={() => onOpenManagement('skills')} className="btn-secondary text-xs">
                      Skill Tree
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* COLLEGE: Projects & Hackathons */}
          {station.kind === 'college_projects' && (
            <div className="space-y-2.5">
              <p className="label-caps flex items-center gap-1.5 text-violet-300">
                <Layers className="h-3.5 w-3.5" /> Applied Projects & Hackathons
              </p>
              {PROJECTS.slice(0, 5).map((proj) => {
                const check = canStartProject(game, proj);
                const done = game.completedProjectIds.includes(proj.id);
                return (
                  <div
                    key={proj.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line-subtle bg-surface p-3.5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-white">{proj.title}</p>
                      <p className="num mt-0.5 text-[10px] text-slate-400">
                        Cost {formatCredits(proj.cost)} · Reward{' '}
                        <span className="text-amber-300">{formatCredits(proj.rewardFunds)}</span> · -
                        {proj.energyCost} ENG
                      </p>
                      {!done && !check.ok && (
                        <p className="mt-0.5 text-[10px] text-slate-500">{check.reason}</p>
                      )}
                    </div>
                    <button
                      onClick={() => runProject(proj)}
                      disabled={!check.ok}
                      className="btn-primary shrink-0 px-3 py-1.5 text-xs"
                    >
                      {done ? 'Done' : 'Launch'}
                    </button>
                  </div>
                );
              })}
              <button
                onClick={() => onOpenManagement('learning')}
                className="btn-ghost w-full text-xs text-blue-300"
              >
                See All 9 Projects →
              </button>
            </div>
          )}

          {/* CORPORATE OFFICE */}
          {(station.kind === 'office_work' || station.kind === 'office_career') && (
            <div className="space-y-3">
              {game.career ? (
                <div className="rounded-xl border border-brand-blue/35 bg-brand-blue/[0.06] p-4">
                  <p className="label-caps text-blue-300">Active Career · Tier {game.career.tierLevel}</p>
                  <p className="num mt-1 text-sm text-white">
                    Salary: {formatCredits(game.career.salary)} / cycle · Tenure:{' '}
                    {game.career.yearsInRole.toFixed(1)} yrs
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={promoteCareer} className="btn-primary px-3.5 py-2 text-xs">
                      <TrendingUp className="h-3.5 w-3.5" /> Apply for Promotion
                    </button>
                    <button
                      onClick={() => onOpenManagement('life')}
                      className="btn-secondary px-3.5 py-2 text-xs"
                    >
                      Take Work Decision / Event
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-300">
                  Explore open career paths aligned with your real skills, attributes, and world era.
                </p>
              )}
              <button
                onClick={() => onOpenManagement('career')}
                className="btn-secondary w-full text-xs"
              >
                <Briefcase className="h-3.5 w-3.5 text-emerald-300" />
                Open Career Opportunities Portal
              </button>
            </div>
          )}

          {/* SHOP & FINANCE */}
          {station.kind === 'shop_finance' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-line-subtle bg-surface p-3.5">
                  <p className="label-caps text-[10px]">Active Balance</p>
                  <p className="num mt-1 text-lg font-semibold text-amber-300">
                    {formatCredits(game.funds)}
                  </p>
                </div>
                <div className="rounded-xl border border-line-subtle bg-surface p-3.5">
                  <p className="label-caps text-[10px]">Savings Vault</p>
                  <p className="num mt-1 text-lg font-semibold text-emerald-300">
                    {formatCredits(game.savings)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => saveToVault(250)}
                  disabled={game.funds < 250}
                  className="btn-primary text-xs"
                >
                  Deposit ₡250 to Vault
                </button>
                <button
                  onClick={() => onOpenManagement('finance')}
                  className="btn-secondary text-xs"
                >
                  <Wallet className="h-3.5 w-3.5" /> Full Finance Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
