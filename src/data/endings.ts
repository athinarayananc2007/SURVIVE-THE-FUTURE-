import { EndingDef, EndingId } from '../types/game';

export const ENDINGS: Record<EndingId, EndingDef> = {
  adaptable_achiever: {
    id: 'adaptable_achiever',
    title: 'THE ADAPTABLE ACHIEVER',
    subtitle: 'Steady mastery through every era of change.',
    summary:
      'You met every technological leap and market shift as an invitation to learn. By continually upgrading your habits and perspective, you turned uncertainty into momentum.',
    epilogue:
      'When younger people ask how you survived so many versions of the future, you give a simple answer: stay curious, travel light, and never stop being a beginner.',
    accent: '#4F8EF7',
  },
  independent_creator: {
    id: 'independent_creator',
    title: 'THE INDEPENDENT CREATOR',
    subtitle: 'You built your own table instead of waiting for a seat.',
    summary:
      'Guided by imagination and self-direction, you turned original ideas into tangible projects, creative ventures, and opportunities that reflected who you truly are.',
    epilogue:
      'Your portfolio of experiments, creations, and unconventional choices continues to inspire makers who value autonomy and craft.',
    accent: '#A78BFA',
  },
  experienced_professional: {
    id: 'experienced_professional',
    title: 'THE EXPERIENCED PROFESSIONAL',
    subtitle: 'A durable career grounded in trust, discipline, and wisdom.',
    summary:
      'Through thoughtful preparation, steady financial stewardship, and reliable leadership, you climbed high in your field and shared hard-won insight with those around you.',
    epilogue:
      'Colleagues remember your calm judgment during turbulent quarters as much as the milestones on your resume.',
    accent: '#34D399',
  },
  innovation_leader: {
    id: 'innovation_leader',
    title: 'THE INNOVATION LEADER',
    subtitle: 'Where knowledge, creativity, and adaptability converged.',
    summary:
      'You did not just adapt to the future—you helped design it. Combining deep technical fluency, originality, and strategic courage, you delivered work that shifted what seemed possible.',
    epilogue:
      'The systems, breakthroughs, and leaders you championed carry your fingerprint far into the decades ahead.',
    accent: '#38BDF8',
  },
  new_beginning: {
    id: 'new_beginning',
    title: 'THE NEW BEGINNING',
    subtitle: 'Resilience is measured by how you rise after a turn in the road.',
    summary:
      'Your path was rarely linear. You faced real setbacks, unexpected storms, and tough trade-offs—and every single time, you extracted the lesson and stepped forward into a fresh chapter.',
    epilogue:
      'Looking back, you realize survival was never about perfection. It was about keeping the courage to begin again.',
    accent: '#FBBF24',
  },
};

export const ENDING_LIST = Object.values(ENDINGS);
