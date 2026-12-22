import { AchievementDef } from '../types/game';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_skill',
    title: 'First Skill Learned',
    description: 'Invest in your future by unlocking your very first skill level.',
    category: 'Skills',
    icon: 'Sparkles',
  },
  {
    id: 'first_project',
    title: 'First Project Completed',
    description: 'Turn theory into reality by completing your first real project.',
    category: 'Innovation',
    icon: 'Layers',
  },
  {
    id: 'knowledge_explorer',
    title: 'Knowledge Explorer',
    description: 'Reach 75 or higher Knowledge through curiosity and study.',
    category: 'Growth',
    icon: 'BookOpen',
  },
  {
    id: 'adaptability_master',
    title: 'Adaptability Master',
    description: 'Reach 75 or higher Adaptability in a constantly shifting world.',
    category: 'Growth',
    icon: 'RefreshCw',
  },
  {
    id: 'financially_responsible',
    title: 'Financially Responsible',
    description: 'Grow your total savings vault to ₡2,500 or reach Financial Stability 70+.',
    category: 'Finance',
    icon: 'Wallet',
  },
  {
    id: 'innovation_pioneer',
    title: 'Innovation Pioneer',
    description: 'Earn 50+ innovation points by completing ambitious projects or breakthroughs.',
    category: 'Innovation',
    icon: 'Cpu',
  },
  {
    id: 'career_milestone',
    title: 'Career Milestone',
    description: 'Advance to Tier 2 or higher in any professional career path.',
    category: 'Career',
    icon: 'Briefcase',
  },
  {
    id: 'lifelong_learner',
    title: 'Lifelong Learner',
    description: 'Unlock 6 or more total skill levels across your journey.',
    category: 'Skills',
    icon: 'GraduationCap',
  },
  {
    id: 'community_mentor',
    title: 'Community Mentor',
    description: 'Give back by mentoring younger generations or hosting a community workshop.',
    category: 'Legacy',
    icon: 'HeartHandshake',
  },
];

export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
