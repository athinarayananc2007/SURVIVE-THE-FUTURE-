import { LifeEventDef } from '../types/game';

export const LIFE_EVENTS: LifeEventDef[] = [
  // ===========================================================================
  // STAGE 1: CHILDHOOD (Age 0–12) — 7 events
  // ===========================================================================
  {
    id: 'child_science_fair',
    stageId: 'childhood',
    title: 'The School Science Competition',
    category: 'Education Evolution',
    description:
      'Your school announces a regional science fair. You have never entered a competition before, and you have just two weekends to prepare.',
    choices: [
      {
        id: 'build_solar_model',
        label: 'Build an ambitious solar experiment',
        summary: 'Spend your weekends researching, testing, and refining a working model.',
        outcomeText:
          'Your prototype works on demo day and wins curious applause from judges and teachers. You realize how rewarding structured experimentation feels.',
        attributeChanges: { knowledge: 7, creativity: 5, confidence: 5, energy: -8 },
        skillXp: { problem_solving: 40 },
        fundsDelta: 90,
        tags: ['science_curious', 'early_builder'],
        delayedConsequence: {
          triggerAfterTurns: 4,
          title: 'Early Science Reputation Pays Off',
          description: 'A mentor remembers your curiosity from the fair and invites you to a teen robotics workshop.',
          attributeChanges: { technicalSkills: 6, confidence: 4 },
          unlockOpportunity: 'Youth Robotics Invitation',
        },
      },
      {
        id: 'partner_with_friend',
        label: 'Team up with a classmate',
        summary: 'Split the research and presentation so both of you learn together.',
        outcomeText:
          'Sharing ideas makes the project genuinely fun. You learn how to explain your thoughts clearly while listening to someone else’s approach.',
        attributeChanges: { communication: 8, confidence: 4, knowledge: 4, energy: -4 },
        skillXp: { comm_skill: 35, teamwork: 35 },
        tags: ['collaborator'],
      },
      {
        id: 'observe_and_rest',
        label: 'Skip competing and attend as a visitor',
        summary: 'Keep your weekends relaxed and study what older students build.',
        outcomeText:
          'You return rested with a notebook full of observations and zero burnout—though you wonder what it would have felt like to stand at the table.',
        attributeChanges: { energy: 8, adaptability: 3, knowledge: 3 },
      },
    ],
  },
  {
    id: 'child_discover_computers',
    stageId: 'childhood',
    title: 'An Old Computer Appears at Home',
    category: 'Technology Revolution',
    description:
      'A relative gifts your family a slightly outdated desktop computer. Most kids use it for games, but a small coding tutorial icon catches your eye.',
    choices: [
      {
        id: 'learn_basics',
        label: 'Open the coding tutorial and experiment',
        summary: 'Spend evenings figuring out how simple instructions create animations.',
        outcomeText:
          'The first time your screen reacts to code you typed yourself, the world clicks open like a puzzle box.',
        attributeChanges: { technicalSkills: 9, knowledge: 4, creativity: 3, energy: -5 },
        skillXp: { prog_fundamentals: 55 },
        tags: ['tech_spark'],
        delayedConsequence: {
          triggerAfterTurns: 5,
          title: 'Early Digital Intuition',
          description: 'Years of casual tinkering make new technical subjects feel strangely intuitive.',
          attributeChanges: { technicalSkills: 6, adaptability: 5 },
        },
      },
      {
        id: 'digital_art',
        label: 'Explore drawing & storytelling software',
        summary: 'Use the computer to design posters, comics, and visual stories.',
        outcomeText:
          'Your imagination pours onto the screen. Friends start asking you to design covers for school projects.',
        attributeChanges: { creativity: 9, communication: 3, confidence: 3, energy: -4 },
        skillXp: { creativity_skill: 50 },
        tags: ['creative_spark'],
      },
      {
        id: 'play_with_friends',
        label: 'Host multiplayer game nights',
        summary: 'Turn the computer into a hangout spot for neighborhood friends.',
        outcomeText:
          'Laughter fills the room. You strengthen friendships and discover how group energy makes ordinary days memorable.',
        attributeChanges: { communication: 6, energy: 7, confidence: 4 },
        tags: ['social_core'],
      },
    ],
  },
  {
    id: 'child_group_activity',
    stageId: 'childhood',
    title: 'Invitation to a Neighborhood Project',
    category: 'Social Changes',
    description:
      'A close friend invites you to help organize a small weekend charity book drive for the local library.',
    choices: [
      {
        id: 'lead_coordination',
        label: 'Offer to coordinate flyers and schedule',
        summary: 'Step up slightly outside your comfort zone to organize everyone.',
        outcomeText:
          'Despite a few nervous moments knocking on doors, the group collects over 120 books. You realize people trust calm organizers.',
        attributeChanges: { communication: 7, confidence: 7, energy: -6 },
        skillXp: { comm_skill: 40, leadership: 25 },
        tags: ['community_spirit'],
      },
      {
        id: 'help_with_sorting',
        label: 'Join quietly and sort the collections',
        summary: 'Support the mission without taking the spotlight.',
        outcomeText:
          'You catalog books by topic and discover three biographies that completely change how you see inventors and explorers.',
        attributeChanges: { knowledge: 6, adaptability: 3, energy: -2 },
        tags: ['steady_helper'],
      },
      {
        id: 'decline_for_hobby',
        label: 'Focus on your personal hobby instead',
        summary: 'Protect quiet solo time to recharge and practice on your own.',
        outcomeText:
          'You enjoy an unhurried weekend making steady progress on your own interests and return to Monday feeling sharp.',
        attributeChanges: { energy: 10, creativity: 4 },
      },
    ],
  },
  {
    id: 'child_teacher_challenge',
    stageId: 'childhood',
    title: 'A Teacher Notices Your Potential',
    category: 'Education Evolution',
    description:
      'After class, your teacher suggests trying an advanced reading and logic club outside your usual comfort zone.',
    choices: [
      {
        id: 'join_advanced_club',
        label: 'Accept the challenge right away',
        summary: 'Commit to harder material and ask plenty of questions.',
        outcomeText:
          'The first two weeks feel tough, but soon your thinking sharpens. Learning how to be comfortable with hard ideas becomes a superpower.',
        attributeChanges: { knowledge: 8, adaptability: 6, confidence: 3, energy: -6 },
        skillXp: { critical_thinking: 40 },
        tags: ['growth_mindset'],
      },
      {
        id: 'ask_for_project_track',
        label: 'Ask to combine reading with hands-on projects',
        summary: 'Propose building mini demonstrations for what the club learns.',
        outcomeText:
          'Your teacher grins and approves the idea. Soon other students copy your creative summaries.',
        attributeChanges: { creativity: 7, communication: 5, knowledge: 5, energy: -5 },
        skillXp: { creativity_skill: 35, comm_skill: 25 },
      },
      {
        id: 'stay_standard',
        label: 'Wait until next year when you feel ready',
        summary: 'Keep school manageable and protect playtime.',
        outcomeText:
          'You enjoy a balanced season with fewer pressures and steady grades, leaving room for later leaps.',
        attributeChanges: { energy: 9, financialStability: 2 },
      },
    ],
  },
  {
    id: 'child_allowance_lesson',
    stageId: 'childhood',
    title: 'Your First Saved Allowance',
    category: 'Economic Changes',
    description:
      'After weeks of chores and birthday gifts, you have accumulated a modest jar of coins. A shiny gadget and a family savings lesson compete for your attention.',
    choices: [
      {
        id: 'save_most',
        label: 'Save 70% in a starter account',
        summary: 'Practice patience and watch how small habits compound.',
        outcomeText:
          'It feels boring at first, but watching your balance grow gives you a surprisingly calm sense of independence.',
        attributeChanges: { financialStability: 9, confidence: 3 },
        fundsDelta: 120,
        skillXp: { financial_literacy: 55 },
        tags: ['early_saver'],
        delayedConsequence: {
          triggerAfterTurns: 6,
          title: 'Compound Habits',
          description: 'Your early saving discipline grows into a dependable reserve right when college costs arrive.',
          fundsDelta: 260,
          attributeChanges: { financialStability: 5 },
        },
      },
      {
        id: 'buy_learning_kit',
        label: 'Invest in a science & electronics kit',
        summary: 'Spend most of it on tools that spark curiosity.',
        outcomeText:
          'You spend happy hours wiring sensors and buzzing LEDs across your desk. Money spent on learning pays double.',
        attributeChanges: { technicalSkills: 7, creativity: 5, knowledge: 3 },
        fundsDelta: -40,
        skillXp: { prog_fundamentals: 30 },
      },
      {
        id: 'treat_friends',
        label: 'Buy snacks and enjoy the moment with friends',
        summary: 'Trade coins for shared laughter and memories.',
        outcomeText:
          'The afternoon turns into a cherished memory. You learn the value of generosity—and that jars empty faster than expected.',
        attributeChanges: { communication: 5, energy: 7, financialStability: -3 },
        fundsDelta: -30,
      },
    ],
  },
  {
    id: 'child_moving_classrooms',
    stageId: 'childhood',
    title: 'New School Term, Unfamiliar Faces',
    category: 'Personal Challenges',
    description:
      'Your classes reshuffle this year. None of your closest friends ended up in the same room, and everything feels unfamiliar.',
    choices: [
      {
        id: 'introduce_yourself',
        label: 'Introduce yourself to three new classmates',
        summary: 'Take the awkward first step before others do.',
        outcomeText:
          'One conversation turns into a lunch table, then a study buddy. You learn that confidence grows after action, not before.',
        attributeChanges: { confidence: 8, communication: 6, adaptability: 5, energy: -4 },
        tags: ['resilient_social'],
      },
      {
        id: 'adapt_quietly',
        label: 'Observe the room and find shared interests',
        summary: 'Notice who shares your curiosity before joining in.',
        outcomeText:
          'Within a month you discover a quiet circle fascinated by space and strategy games.',
        attributeChanges: { adaptability: 7, knowledge: 4, energy: 3 },
        skillXp: { adaptability_skill: 40 },
      },
      {
        id: 'focus_on_solo_excellence',
        label: 'Pour energy into classwork alone',
        summary: 'Stay independent and ace every assignment.',
        outcomeText:
          'Your grades climb to the top of the chart, though the classroom feels a bit quieter than before.',
        attributeChanges: { knowledge: 7, confidence: 3, communication: -2 },
      },
    ],
  },
  {
    id: 'child_curiosity_spark',
    stageId: 'childhood',
    title: 'An Unexpected Question About the Future',
    category: 'Innovation Era',
    description:
      'A documentary shows self-driving vehicles, smart homes, and new professions that did not exist ten years ago. You wonder what the world will look like when you grow up.',
    choices: [
      {
        id: 'sketch_inventions',
        label: 'Fill a notebook with future inventions',
        summary: 'Imagine tools that could solve problems in your town.',
        outcomeText:
          'You draw solar backpacks, language translators, and floating libraries—training your mind to see change as possibility.',
        attributeChanges: { creativity: 8, adaptability: 5, knowledge: 3 },
        skillXp: { creativity_skill: 40 },
      },
      {
        id: 'ask_adults_questions',
        label: 'Interview adults about how their work changed',
        summary: 'Compare yesterday’s skills with tomorrow’s realities.',
        outcomeText:
          'Everyone tells the same secret: the tools change constantly, so learning how to learn matters most.',
        attributeChanges: { adaptability: 8, communication: 5, knowledge: 4 },
        skillXp: { adaptability_skill: 40 },
        tags: ['future_aware'],
      },
      {
        id: 'stay_present',
        label: 'Play outside and enjoy being a kid',
        summary: 'Leave tomorrow’s worries for tomorrow.',
        outcomeText:
          'Fresh air resets your focus completely. Strong energy reserves give you room to sprint later.',
        attributeChanges: { energy: 12, confidence: 2 },
      },
    ],
  },

  // ===========================================================================
  // STAGE 2: TEENAGE LIFE (Age 13–18) — 7 events
  // ===========================================================================
  {
    id: 'teen_major_exam',
    stageId: 'teenage',
    title: 'High-Stakes Examination Season',
    category: 'Education Evolution',
    description:
      'A decisive national exam is three months away. Everyone is talking about rankings, and your sleep schedule is starting to fray.',
    choices: [
      {
        id: 'structured_schedule',
        label: 'Follow a paced study schedule with rest blocks',
        summary: 'Trade frantic cramming for consistent daily focus.',
        outcomeText:
          'You score solidly above expectations without burning out. Discipline and pacing prove far stronger than panic.',
        attributeChanges: { knowledge: 9, adaptability: 5, energy: -5, confidence: 5 },
        skillXp: { time_management: 55, critical_thinking: 30 },
        tags: ['disciplined'],
      },
      {
        id: 'all_out_cram',
        label: 'Push maximum hours every night',
        summary: 'Aim for the very top score at the expense of rest.',
        outcomeText:
          'You land an exceptional mark that catches admissions eyes, though exhaustion lingers for weeks afterward.',
        attributeChanges: { knowledge: 12, confidence: 6, energy: -16 },
        fundsDelta: 150,
        delayedConsequence: {
          triggerAfterTurns: 3,
          title: 'Academic Scholarship Recognition',
          description: 'Your strong examination score earns a modest merit grant entering higher education.',
          fundsDelta: 380,
          attributeChanges: { financialStability: 6 },
        },
      },
      {
        id: 'peer_study_group',
        label: 'Lead a collaborative study group',
        summary: 'Teach weak topics to friends to reinforce your own grasp.',
        outcomeText:
          'Explaining hard concepts aloud locks them in permanently, and your whole group climbs together.',
        attributeChanges: { communication: 8, knowledge: 7, energy: -6 },
        skillXp: { teamwork: 45, comm_skill: 35 },
      },
    ],
  },
  {
    id: 'teen_coding_competition',
    stageId: 'teenage',
    title: 'Regional Programming Competition',
    category: 'Competition Increase',
    description:
      'A weekend coding olympiad opens registration for students. The problems look intimidating, and experienced teams are signing up.',
    choices: [
      {
        id: 'enter_and_prepare',
        label: 'Enter and grind practice problems daily',
        summary: 'Embrace the steep learning curve head-on.',
        outcomeText:
          'You do not win first place, yet your algorithmic fluency jumps dramatically—and you realize you belong in the room.',
        attributeChanges: { technicalSkills: 10, adaptability: 5, confidence: 5, energy: -10 },
        skillXp: { prog_fundamentals: 60, dsa: 55 },
        fundsDelta: 120,
        tags: ['competitor'],
      },
      {
        id: 'build_creative_demo',
        label: 'Choose the open-ended innovation track',
        summary: 'Build a useful mini-app instead of solving timed puzzles.',
        outcomeText:
          'Judges love the clarity and human utility of your prototype. You leave energized by building things people can touch.',
        attributeChanges: { creativity: 9, technicalSkills: 7, communication: 4, energy: -8 },
        skillXp: { web_dev: 55, creativity_skill: 35 },
        unlockOpportunity: 'Teen Maker Showcase',
      },
      {
        id: 'skip_for_balance',
        label: 'Sit this one out and focus on coursework',
        summary: 'Avoid spreading yourself too thin during a busy month.',
        outcomeText:
          'Your grades stay crisp and your stress remains low. There will be bigger stages soon.',
        attributeChanges: { energy: 8, knowledge: 4, financialStability: 2 },
      },
    ],
  },
  {
    id: 'teen_new_skill_opportunity',
    stageId: 'teenage',
    title: 'Free Online Specialization Drops',
    category: 'Technology Revolution',
    description:
      'A top university releases free interactive courses on AI basics, design systems, and data analysis. Your evenings are suddenly full of options.',
    choices: [
      {
        id: 'dive_tech_data',
        label: 'Complete the coding & data track',
        summary: 'Build verifiable technical fundamentals early.',
        outcomeText:
          'By semester’s end you can query real datasets and script small automations—miles ahead of most classmates.',
        attributeChanges: { technicalSkills: 9, knowledge: 6, energy: -7 },
        skillXp: { prog_fundamentals: 45, databases: 45 },
      },
      {
        id: 'dive_design_comm',
        label: 'Study UX design and visual storytelling',
        summary: 'Learn how technology meets human clarity.',
        outcomeText:
          'You begin spotting confusing interfaces everywhere and start redesigning them just for practice.',
        attributeChanges: { creativity: 9, communication: 5, adaptability: 4, energy: -5 },
        skillXp: { creativity_skill: 55, web_dev: 30 },
      },
      {
        id: 'sample_everything',
        label: 'Sample modules across three fields',
        summary: 'Prioritize breadth to map out your real curiosity.',
        outcomeText:
          'Sampling keeps motivation high and sharpens your adaptability across disciplines.',
        attributeChanges: { adaptability: 8, knowledge: 5, creativity: 3 },
        skillXp: { adaptability_skill: 50 },
      },
    ],
  },
  {
    id: 'teen_balancing_responsibilities',
    stageId: 'teenage',
    title: 'Too Many Commitments at Once',
    category: 'Personal Challenges',
    description:
      'Between clubs, family expectations, part-time tutoring, and homework, every week feels overbooked. Something has to give.',
    choices: [
      {
        id: 'prioritize_and_say_no',
        label: 'Drop one commitment and set boundaries',
        summary: 'Protect focus and energy for what matters most.',
        outcomeText:
          'Saying no felt awkward for five minutes—then felt like breathing again. Your best work immediately improves.',
        attributeChanges: { energy: 10, adaptability: 5, confidence: 5 },
        skillXp: { time_management: 55, decision_making: 30 },
      },
      {
        id: 'keep_tutoring_income',
        label: 'Double down on tutoring for extra savings',
        summary: 'Build financial independence while helping younger students.',
        outcomeText:
          'Your wallet grows and explaining fundamentals reinforces your patience, even if weekends get tight.',
        attributeChanges: { financialStability: 8, communication: 5, energy: -9 },
        fundsDelta: 260,
        skillXp: { financial_literacy: 35, comm_skill: 25 },
      },
      {
        id: 'push_through_everything',
        label: 'Try to juggle every single obligation',
        summary: 'Refuse to disappoint anyone around you.',
        outcomeText:
          'You finish the term intact, though late nights drain your reserves and teach a clear lesson about limits.',
        attributeChanges: { confidence: 3, adaptability: 3, energy: -14 },
      },
    ],
  },
  {
    id: 'teen_ai_classroom_shift',
    stageId: 'teenage',
    title: 'AI Tools Arrive in the Classroom',
    category: 'Automation',
    description:
      'Classmates suddenly rely on new AI assistants to finish essays and code homework in minutes. Teachers debate whether to ban or integrate them.',
    choices: [
      {
        id: 'use_as_tutor',
        label: 'Use AI as a study partner while checking every fact',
        summary: 'Combine speed with deep personal understanding.',
        outcomeText:
          'You learn twice as fast without outsourcing your thinking. Teachers notice the sharpness of your reasoning.',
        attributeChanges: { adaptability: 9, technicalSkills: 6, knowledge: 5 },
        skillXp: { ai_ml: 35, critical_thinking: 40 },
        tags: ['ai_literate'],
      },
      {
        id: 'master_fundamentals_first',
        label: 'Write and code manually to lock in fundamentals',
        summary: 'Refuse shortcuts until the basics are second nature.',
        outcomeText:
          'When exams go offline, your mastery stands out unmistakably.',
        attributeChanges: { knowledge: 8, confidence: 6, technicalSkills: 4, energy: -5 },
        skillXp: { problem_solving: 50 },
      },
      {
        id: 'host_ethics_debate',
        label: 'Organize a student debate on AI ethics',
        summary: 'Explore how automation changes fairness and human skills.',
        outcomeText:
          'The auditorium buzzes with genuine curiosity. You emerge as a thoughtful voice on technology’s human side.',
        attributeChanges: { communication: 9, creativity: 5, confidence: 5 },
        skillXp: { comm_skill: 45, critical_thinking: 35 },
      },
    ],
  },
  {
    id: 'teen_side_gig',
    stageId: 'teenage',
    title: 'Your First Real Client Request',
    category: 'New Opportunities',
    description:
      'A local café owner asks if you can redesign their menu page and online presence for a fair beginner fee.',
    choices: [
      {
        id: 'accept_and_deliver',
        label: 'Deliver a polished site & learn client skills',
        summary: 'Treat it professionally with clear milestones.',
        outcomeText:
          'Your first earned invoice hits your account—along with two referrals from happy neighbors.',
        attributeChanges: { financialStability: 7, technicalSkills: 6, confidence: 7, energy: -7 },
        fundsDelta: 340,
        skillXp: { web_dev: 50, comm_skill: 30 },
        tags: ['early_earner'],
        delayedConsequence: {
          triggerAfterTurns: 4,
          title: 'Portfolio Momentum',
          description: 'Your early client work helps you stand out during internship screening.',
          fundsDelta: 400,
          attributeChanges: { confidence: 5, financialStability: 4 },
        },
      },
      {
        id: 'pitch_creative_rebrand',
        label: 'Pitch a bold visual identity concept',
        summary: 'Go beyond the brief to showcase originality.',
        outcomeText:
          'The owner is thrilled with your creativity. Your confidence as a designer climbs fast.',
        attributeChanges: { creativity: 10, communication: 5, confidence: 5, energy: -6 },
        fundsDelta: 280,
        skillXp: { creativity_skill: 55 },
      },
      {
        id: 'decline_for_exam_prep',
        label: 'Pass politely to keep evenings open',
        summary: 'Protect study focus for upcoming applications.',
        outcomeText:
          'The café owner appreciates your honesty, and you stay locked in on your academic goals.',
        attributeChanges: { knowledge: 5, energy: 6 },
      },
    ],
  },
  {
    id: 'teen_career_crossroads',
    stageId: 'teenage',
    title: 'Choosing What Comes After School',
    category: 'Education Evolution',
    description:
      'Family, friends, and mentors all offer different advice about what field is “safe” for the next ten years. No one can predict the market with certainty.',
    choices: [
      {
        id: 'follow_curiosity_and_skills',
        label: 'Align your path with adaptable core skills',
        summary: 'Blend what excites you with durable problem-solving foundations.',
        outcomeText:
          'You enter your next chapter with conviction rather than fear—ready to pivot as industries evolve.',
        attributeChanges: { adaptability: 8, confidence: 7, knowledge: 4 },
        skillXp: { decision_making: 45 },
        tags: ['intentional_path'],
      },
      {
        id: 'research_future_industries',
        label: 'Analyze five-year industry trends deeply',
        summary: 'Look at automation risk, demand, and skill overlap.',
        outcomeText:
          'Data calms the noise. You identify three overlapping career tracks that stay resilient across eras.',
        attributeChanges: { knowledge: 8, financialStability: 5, adaptability: 4 },
        skillXp: { critical_thinking: 45 },
      },
      {
        id: 'chase_bold_passion',
        label: 'Commit wholeheartedly to your creative dream',
        summary: 'Bet on originality over convention.',
        outcomeText:
          'Some skeptics raise eyebrows, yet your sense of purpose feels electric and unmistakably yours.',
        attributeChanges: { creativity: 10, confidence: 8, financialStability: -3 },
        tags: ['bold_creator'],
      },
    ],
  },

  // ===========================================================================
  // STAGE 3: HIGHER EDUCATION (Age 18–23) — 7 events
  // ===========================================================================
  {
    id: 'he_emerging_tech_wave',
    stageId: 'higher_ed',
    title: 'A New Technology Sweeps Campus',
    category: 'Technology Revolution',
    description:
      'Half the labs on campus pivot overnight toward a breakout framework and AI-assisted development workflow. Traditional syllabi have not caught up yet.',
    choices: [
      {
        id: 'master_the_wave',
        label: 'Spend a month mastering the new stack',
        summary: 'Build a small open demo showcasing what it enables.',
        outcomeText:
          'Your GitHub repository gains attention from peers and a visiting engineer. Staying ahead of the syllabus pays off.',
        attributeChanges: { technicalSkills: 11, adaptability: 7, energy: -9 },
        skillXp: { ai_ml: 50, cloud_computing: 45 },
        tags: ['early_adopter'],
      },
      {
        id: 'bridge_old_and_new',
        label: 'Write a clear guide comparing old vs. new tools',
        summary: 'Synthesize hype into practical trade-offs.',
        outcomeText:
          'Classmates bookmark your breakdown, and professors cite it in discussion. Clarity beats noise every time.',
        attributeChanges: { knowledge: 8, communication: 7, adaptability: 4 },
        skillXp: { critical_thinking: 45, comm_skill: 40 },
      },
      {
        id: 'wait_until_stable',
        label: 'Wait to see if the hype survives a year',
        summary: 'Stay focused on timeless algorithms and theory.',
        outcomeText:
          'Your theoretical foundations stay rock solid while you avoid chasing short-lived trends.',
        attributeChanges: { knowledge: 6, energy: 6 },
        skillXp: { dsa: 45 },
      },
    ],
  },
  {
    id: 'he_internship_opening',
    stageId: 'higher_ed',
    title: 'Competitive Internship Announced',
    category: 'New Opportunities',
    description:
      'A respected technology company announces ten paid summer internships—with thousands of applicants worldwide.',
    choices: [
      {
        id: 'tailor_portfolio_apply',
        label: 'Build a tailored project and apply strategically',
        summary: 'Demonstrate proof of work instead of sending a generic CV.',
        outcomeText:
          'Your focused demo clears the technical screen. You land a paid internship that transforms your resume and bank balance.',
        attributeChanges: { technicalSkills: 8, confidence: 8, financialStability: 8, energy: -10 },
        fundsDelta: 950,
        skillXp: { web_dev: 40, problem_solving: 40 },
        unlockOpportunity: 'Return Offer Track',
        tags: ['internship_alumni'],
        delayedConsequence: {
          triggerAfterTurns: 4,
          title: 'Former Manager Referral',
          description: 'Your summer internship manager forwards your profile for a senior-track role.',
          fundsDelta: 650,
          attributeChanges: { confidence: 5, financialStability: 5 },
        },
      },
      {
        id: 'network_with_alumni',
        label: 'Reach out thoughtfully to alumni for feedback',
        summary: 'Refine your pitch and learn what teams actually need.',
        outcomeText:
          'Two mock interviews reveal exact blind spots—and introduce you to mentors who remember your preparation.',
        attributeChanges: { communication: 9, adaptability: 6, confidence: 5, energy: -6 },
        fundsDelta: 450,
        skillXp: { comm_skill: 45, teamwork: 35 },
      },
      {
        id: 'join_campus_research',
        label: 'Choose a campus research assistantship instead',
        summary: 'Trade higher pay for deep inquiry and publication potential.',
        outcomeText:
          'You co-author an early lab note and discover the thrill of pushing an unanswered question forward.',
        attributeChanges: { knowledge: 11, creativity: 5, financialStability: 2, energy: -6 },
        fundsDelta: 400,
        skillXp: { critical_thinking: 55 },
      },
    ],
  },
  {
    id: 'he_capstone_team_conflict',
    stageId: 'higher_ed',
    title: 'Your Capstone Team Hits Friction',
    category: 'Personal Challenges',
    description:
      'Midway through a major team project, two members disagree fiercely on scope while another misses deadlines.',
    choices: [
      {
        id: 'facilitate_alignment',
        label: 'Facilitate a calm reset and clear ownership',
        summary: 'Define realistic milestones everyone signs onto.',
        outcomeText:
          'Tension dissolves once expectations are visible. The team delivers a cohesive prototype that wins top marks.',
        attributeChanges: { communication: 9, confidence: 7, adaptability: 5, energy: -7 },
        skillXp: { leadership: 55, teamwork: 50 },
        tags: ['calm_leader'],
      },
      {
        id: 'cover_technical_gap',
        label: 'Take over the toughest modules personally',
        summary: 'Guarantee delivery through pure technical execution.',
        outcomeText:
          'The demo runs flawlessly on presentation day—though your energy meter takes a noticeable hit.',
        attributeChanges: { technicalSkills: 9, confidence: 4, energy: -14 },
        skillXp: { prog_fundamentals: 45, web_dev: 35 },
      },
      {
        id: 'simplify_scope',
        label: 'Cut scope in half to protect quality & sleep',
        summary: 'Ship something smaller that genuinely works.',
        outcomeText:
          'Judges actually praise the focus and polish of your slimmed-down demo.',
        attributeChanges: { adaptability: 7, energy: 4, financialStability: 2 },
        skillXp: { decision_making: 45 },
      },
    ],
  },
  {
    id: 'he_industry_shifts_requirements',
    stageId: 'higher_ed',
    title: 'Entry-Level Hiring Bars Shift Overnight',
    category: 'Industry Transformation',
    description:
      'Employers announce they now expect cloud deployment, security awareness, and real user metrics even from new graduates.',
    choices: [
      {
        id: 'upskill_cloud_security',
        label: 'Take an intensive cloud & security sprint',
        summary: 'Invest tuition savings directly into market-critical skills.',
        outcomeText:
          'Deploying live services with proper monitoring elevates you from classroom coder to job-ready engineer.',
        attributeChanges: { technicalSkills: 10, adaptability: 6, energy: -8 },
        fundsDelta: -300,
        skillXp: { cloud_computing: 60, cybersecurity: 45 },
      },
      {
        id: 'audit_and_pivot',
        label: 'Talk to five professionals and refine your focus',
        summary: 'Avoid guessing blindly about what matters.',
        outcomeText:
          'You drop two low-leverage electives and double down on high-signal skills that actually get hired.',
        attributeChanges: { adaptability: 8, communication: 6, financialStability: 3 },
        skillXp: { decision_making: 45 },
      },
      {
        id: 'explore_startup_path',
        label: 'Explore launching your own indie product',
        summary: 'Bypass rigid job checklists by creating value directly.',
        outcomeText:
          'Your first mini-product draws 200 curious users—teaching marketing, UX, and grit faster than any syllabus.',
        attributeChanges: { creativity: 9, confidence: 7, financialStability: -2, energy: -9 },
        fundsDelta: 220,
        skillXp: { financial_literacy: 35, creativity_skill: 45 },
        tags: ['founder_spark'],
      },
    ],
  },
  {
    id: 'he_education_expenses',
    stageId: 'higher_ed',
    title: 'Tuition & Living Cost Crunch',
    category: 'Economic Changes',
    description:
      'Inflation nudges campus housing and textbook prices higher. You need a calm plan to cover the semester without derailing your studies.',
    choices: [
      {
        id: 'freelance_part_time',
        label: 'Take on part-time technical freelancing',
        summary: 'Earn real income while building portfolio experience.',
        outcomeText:
          'Managing real deadlines sharpens both your craft and your cash flow—though free weekends shrink.',
        attributeChanges: { financialStability: 9, technicalSkills: 5, energy: -10 },
        fundsDelta: 680,
        skillXp: { financial_literacy: 45, time_management: 35 },
      },
      {
        id: 'strict_budget_reset',
        label: 'Optimize spending and tap scholarship funds',
        summary: 'Tighten discretionary spending and apply for aid.',
        outcomeText:
          'A lean budget plus a modest department grant keeps you debt-free and focused on learning.',
        attributeChanges: { financialStability: 10, knowledge: 3, energy: 2 },
        fundsDelta: 420,
        skillXp: { resource_management: 50 },
      },
      {
        id: 'controlled_student_loan',
        label: 'Accept a small education loan to stay all-in on studies',
        summary: 'Protect study time now and repay steadily in career years.',
        outcomeText:
          'Relief hits immediately as you return full focus to your capstone and job prep—with a manageable obligation tracked in Finance.',
        attributeChanges: { knowledge: 6, energy: 8, financialStability: -4 },
        fundsDelta: 600,
        delayedConsequence: {
          triggerAfterTurns: 5,
          title: 'Education Loan Installment',
          description: 'A scheduled repayment clears cleanly from your professional earnings.',
          fundsDelta: -420,
          attributeChanges: { financialStability: 2 },
        },
      },
    ],
  },
  {
    id: 'he_hackathon_weekend',
    stageId: 'higher_ed',
    title: '48-Hour Global Virtual Hackathon',
    category: 'Innovation Era',
    description:
      'Teams from 40 countries join a themed hackathon focused on climate resilience and intelligent tools.',
    choices: [
      {
        id: 'ship_ai_solution',
        label: 'Lead an ambitious AI prototype sprint',
        summary: 'Push technical creativity to the edge of what is possible.',
        outcomeText:
          'Your prototype makes the finalist showcase! Even with tired eyes, you realize how fast you can turn ideas into software.',
        attributeChanges: { technicalSkills: 9, creativity: 8, adaptability: 6, energy: -13 },
        fundsDelta: 520,
        skillXp: { ai_ml: 55, teamwork: 40 },
        unlockOpportunity: 'Finalist Showcase Badge',
        tags: ['hackathon_finalist'],
      },
      {
        id: 'craft_pitch_and_ux',
        label: 'Own user research, UX, and final demo pitch',
        summary: 'Make sure judges feel the human impact instantly.',
        outcomeText:
          'Your three-minute pitch wins Best Storytelling, turning heads across the sponsor chat.',
        attributeChanges: { communication: 10, creativity: 7, confidence: 6, energy: -9 },
        fundsDelta: 380,
        skillXp: { comm_skill: 55, creativity_skill: 40 },
      },
      {
        id: 'mentor_younger_team',
        label: 'Coach a first-year team through their first build',
        summary: 'Help newcomers ship cleanly and experience leadership.',
        outcomeText:
          'Seeing their eyes light up when the app finally deploys feels better than any trophy.',
        attributeChanges: { communication: 7, confidence: 7, adaptability: 4, energy: -5 },
        skillXp: { leadership: 50, teamwork: 45 },
      },
    ],
  },
  {
    id: 'he_graduation_crossroads',
    stageId: 'higher_ed',
    title: 'Graduation Week Horizon',
    category: 'Social Changes',
    description:
      'Tassels turn and group chats burst with farewell photos. Your next decade depends on how deliberately you transition from campus to the open market.',
    choices: [
      {
        id: 'polished_launch_plan',
        label: 'Execute a disciplined 90-day career launch',
        summary: 'Pair daily interview prep with targeted outreach.',
        outcomeText:
          'You leave campus with clarity, a crisp portfolio, and interviews lined up before the ink dries on your diploma.',
        attributeChanges: { confidence: 8, communication: 5, adaptability: 5 },
        skillXp: { decision_making: 40, dsa: 30 },
      },
      {
        id: 'short_recharge_sabbatical',
        label: 'Take a mindful reset before job hunting',
        summary: 'Recover energy and reflect on what kind of life you want.',
        outcomeText:
          'Two quiet weeks restore your vitality and sharpen your conviction about which cultures truly fit you.',
        attributeChanges: { energy: 16, adaptability: 5, creativity: 4 },
      },
      {
        id: 'build_independent_project',
        label: 'Ship a flagship capstone startup right away',
        summary: 'Turn your thesis into a live public beta.',
        outcomeText:
          'Early adopters test your idea within hours. Regardless of outcome, you are operating like a founder from day one.',
        attributeChanges: { creativity: 9, technicalSkills: 6, confidence: 6, energy: -8 },
        fundsDelta: 300,
        skillXp: { financial_literacy: 35 },
      },
    ],
  },

  // ===========================================================================
  // STAGE 4: ENTERING PROFESSIONAL LIFE (Age 23–30) — 7 events
  // ===========================================================================
  {
    id: 'ec_two_offers',
    stageId: 'early_career',
    title: 'Two Competing Career Offers',
    category: 'New Opportunities',
    description:
      'After intense interviews, two offers land in your inbox: a stable enterprise offering predictable pay, and a fast-moving startup promising steep ownership.',
    choices: [
      {
        id: 'join_stable_enterprise',
        label: 'Choose the stable enterprise role',
        summary: 'Secure strong base income, mentorship, and savings runway.',
        outcomeText:
          'Structured onboarding and steady paychecks give you room to build savings and master production-scale habits.',
        attributeChanges: { financialStability: 11, knowledge: 5, energy: 4 },
        fundsDelta: 900,
        skillXp: { resource_management: 40, comm_skill: 30 },
        tags: ['stability_first'],
      },
      {
        id: 'join_fast_startup',
        label: 'Join the high-growth startup',
        summary: 'Trade predictability for accelerated learning and upside.',
        outcomeText:
          'Six months inside the startup feels like two years of growth. You wear four hats and gain unmistakable adaptability.',
        attributeChanges: { adaptability: 10, technicalSkills: 8, creativity: 5, energy: -9 },
        fundsDelta: 650,
        skillXp: { decision_making: 50, web_dev: 40 },
        tags: ['high_growth_bet'],
        delayedConsequence: {
          triggerAfterTurns: 4,
          title: 'Startup Expansion Bonus',
          description: 'Your early ownership during the growth sprint converts into a crisp bonus payout.',
          fundsDelta: 1400,
          attributeChanges: { confidence: 6, financialStability: 7 },
        },
      },
      {
        id: 'negotiate_hybrid_terms',
        label: 'Negotiate learning budget & flexible growth terms',
        summary: 'Advocate calmly for both compensation and upskilling.',
        outcomeText:
          'Impressed by your professionalism, the hiring manager bumps your salary and funds annual certifications.',
        attributeChanges: { communication: 8, confidence: 8, financialStability: 7 },
        fundsDelta: 1100,
        skillXp: { comm_skill: 45, leadership: 30 },
      },
    ],
  },
  {
    id: 'ec_tough_interview',
    stageId: 'early_career',
    title: 'A Dream Role Demands Missing Skills',
    category: 'Competition Increase',
    description:
      'A coveted team invites you to a final technical round, but the brief leans heavily on distributed systems and applied AI you have only touched briefly.',
    choices: [
      {
        id: 'intensive_prep_week',
        label: 'Dedicate an intense week to targeted prep',
        summary: 'Close the core gap fast with mock walkthroughs.',
        outcomeText:
          'You communicate clearly about what you know and how you reason through unknowns. They respect your trajectory.',
        attributeChanges: { technicalSkills: 9, adaptability: 7, confidence: 6, energy: -11 },
        fundsDelta: 550,
        skillXp: { dsa: 45, cloud_computing: 45 },
      },
      {
        id: 'showcase_adjacent_depth',
        label: 'Reframe the interview around systems you shipped',
        summary: 'Lead with undeniable proof of rapid learning.',
        outcomeText:
          'The panel values honesty paired with outcomes and expands the conversation into a broader strategic role.',
        attributeChanges: { communication: 9, confidence: 7, creativity: 3 },
        fundsDelta: 350,
        skillXp: { comm_skill: 40, problem_solving: 35 },
      },
      {
        id: 'step_back_and_upskill',
        label: 'Defer six months to build deep mastery first',
        summary: 'Return prepared instead of rushing prematurely.',
        outcomeText:
          'Steady preparation avoids a confidence dip and sets up stronger offers down the road.',
        attributeChanges: { knowledge: 8, adaptability: 4, energy: 5 },
        skillXp: { ai_ml: 45, dsa: 40 },
      },
    ],
  },
  {
    id: 'ec_company_new_tech',
    stageId: 'early_career',
    title: 'Your Company Adopts Automation Workflows',
    category: 'Automation',
    description:
      'Leadership deploys new AI-driven workflows across every department. Rumors swirl about which routine roles will shrink—and which will expand.',
    choices: [
      {
        id: 'become_internal_champion',
        label: 'Master the tools and teach your team',
        summary: 'Position yourself as the bridge between people and automation.',
        outcomeText:
          'Within two months leadership puts you in charge of onboarding other teams. Disruption becomes your promotion catalyst.',
        attributeChanges: { adaptability: 10, technicalSkills: 7, communication: 6, confidence: 6 },
        fundsDelta: 750,
        skillXp: { ai_ml: 55, leadership: 45 },
        unlockOpportunity: 'Automation Lead Spotlight',
        tags: ['change_champion'],
      },
      {
        id: 'keep_current_habits',
        label: 'Stick strictly to your existing workflow',
        summary: 'Protect familiar quality standards while others experiment.',
        outcomeText:
          'Your reliability earns respect for now, though you sense the gap between early adopters and holdouts widening.',
        attributeChanges: { energy: 5, adaptability: -4, financialStability: -2 },
        delayedConsequence: {
          triggerAfterTurns: 4,
          title: 'Workflow Restructuring Friction',
          description: 'Departments phase out legacy tools, forcing a sudden scramble to modernize your toolkit.',
          attributeChanges: { adaptability: 4, energy: -8, financialStability: -5 },
          fundsDelta: -320,
        },
      },
      {
        id: 'redesign_human_process',
        label: 'Propose how AI enhances your team’s creative edge',
        summary: 'Automate drudgery so colleagues focus on judgment and craft.',
        outcomeText:
          'Output improves 35% without sacrificing morale. You earn recognition as a thoughtful systems thinker.',
        attributeChanges: { creativity: 9, adaptability: 7, communication: 6 },
        fundsDelta: 580,
        skillXp: { decision_making: 45, creativity_skill: 40 },
      },
    ],
  },
  {
    id: 'ec_challenging_assignment',
    stageId: 'early_career',
    title: 'High-Visibility Rescue Assignment',
    category: 'Industry Transformation',
    description:
      'A flagship client project slips three weeks behind schedule. Executives quietly ask if you can help turn it around.',
    choices: [
      {
        id: 'take_ownership',
        label: 'Step forward and lead the turnaround plan',
        summary: 'Cut scope cleanly, communicate risks daily, and ship.',
        outcomeText:
          'Against the odds, the client signs off smiling. Your name enters every leadership review for the next two years.',
        attributeChanges: { confidence: 10, communication: 7, adaptability: 6, energy: -13 },
        fundsDelta: 850,
        skillXp: { leadership: 55, problem_solving: 50 },
        tags: ['trusted_closer'],
      },
      {
        id: 'co_lead_with_specialist',
        label: 'Pair with a senior specialist to stabilize architecture',
        summary: 'Solve the root technical cause sustainably.',
        outcomeText:
          'Together you eliminate the bottleneck permanently and learn senior-level debugging judgment.',
        attributeChanges: { technicalSkills: 9, knowledge: 6, energy: -7 },
        fundsDelta: 480,
        skillXp: { cloud_computing: 45, teamwork: 45 },
      },
      {
        id: 'decline_for_sustainability',
        label: 'Set honest bandwidth limits and advise from the side',
        summary: 'Avoid inheriting a burnout crisis unfairly.',
        outcomeText:
          'Your calm judgment preserves your health and earns quiet respect from peers who noticed the impossible deadline.',
        attributeChanges: { energy: 8, adaptability: 4, confidence: 2 },
        skillXp: { time_management: 45 },
      },
    ],
  },
  {
    id: 'ec_freelance_vs_fulltime',
    stageId: 'early_career',
    title: 'A Side Project Attracts Paying Users',
    category: 'Innovation Era',
    description:
      'A utility tool you built on weekends suddenly attracts steady traffic and three inquiries for custom licensing.',
    choices: [
      {
        id: 'grow_as_side_business',
        label: 'Keep your day job and scale weekends cleanly',
        summary: 'Compound dual income while keeping financial risk low.',
        outcomeText:
          'A lean subscription stream offsets living costs and accelerates your savings vault dramatically.',
        attributeChanges: { financialStability: 10, creativity: 6, technicalSkills: 5, energy: -9 },
        fundsDelta: 1200,
        skillXp: { financial_literacy: 50, web_dev: 35 },
        tags: ['side_builder'],
      },
      {
        id: 'open_source_for_reputation',
        label: 'Open-source the core to build global visibility',
        summary: 'Trade short-term cash for industry reach and network.',
        outcomeText:
          'Engineers across continents contribute patches, and conference organizers start reaching out.',
        attributeChanges: { communication: 8, confidence: 8, adaptability: 6, creativity: 5 },
        fundsDelta: 300,
        skillXp: { teamwork: 45, cloud_computing: 40 },
        unlockOpportunity: 'Open-Source Reputation',
      },
      {
        id: 'sell_early_license',
        label: 'Sell a simple license and bank the windfall',
        summary: 'Capture guaranteed value without ongoing support load.',
        outcomeText:
          'A tidy lump sum strengthens your emergency fund and teaches you how to price intellectual property.',
        attributeChanges: { financialStability: 11, confidence: 4 },
        fundsDelta: 1450,
        skillXp: { decision_making: 40 },
      },
    ],
  },
  {
    id: 'ec_network_circle',
    stageId: 'early_career',
    title: 'Building Your Professional Circle',
    category: 'Social Changes',
    description:
      'An invitation arrives for an invite-only summit of engineers, designers, founders, and researchers across your city.',
    choices: [
      {
        id: 'attend_and_contribute',
        label: 'Attend and give a lightning talk on lessons learned',
        summary: 'Meet peers by sharing genuine insight.',
        outcomeText:
          'Three meaningful friendships and a future co-founder contact emerge from a single five-minute talk.',
        attributeChanges: { communication: 10, confidence: 8, adaptability: 4, energy: -6 },
        skillXp: { comm_skill: 55, leadership: 35 },
        unlockOpportunity: 'Summit Peer Network',
      },
      {
        id: 'focus_on_deep_one_on_ones',
        label: 'Skip the stage and have three deep conversations',
        summary: 'Quality relationships over wide small talk.',
        outcomeText:
          'One seasoned mentor offers ongoing career advice that saves you years of trial and error.',
        attributeChanges: { knowledge: 7, communication: 6, adaptability: 5 },
        skillXp: { decision_making: 40 },
      },
      {
        id: 'save_travel_cost',
        label: 'Skip the summit and save your weekend',
        summary: 'Keep expenses lean and recharge at home.',
        outcomeText:
          'You stay fresh and disciplined with your budget, ready for the next big sprint.',
        attributeChanges: { energy: 10, financialStability: 4 },
        fundsDelta: 180,
      },
    ],
  },
  {
    id: 'ec_market_cooloff',
    stageId: 'early_career',
    title: 'Sudden Hiring Freeze in Your Sector',
    category: 'Economic Changes',
    description:
      'Venture funding cools and headlines warn of tightening budgets. Teams are expected to do more with fewer hires.',
    choices: [
      {
        id: 'fortify_emergency_fund',
        label: 'Tighten budget and expand your safety reserve',
        summary: 'Buy peace of mind so you never make panic decisions.',
        outcomeText:
          'While peers scramble, a thicker savings cushion lets you negotiate from calm strength.',
        attributeChanges: { financialStability: 11, confidence: 4, energy: 2 },
        fundsDelta: 420,
        skillXp: { resource_management: 55, financial_literacy: 40 },
      },
      {
        id: 'cross_train_resilience',
        label: 'Cross-train in security and operations',
        summary: 'Make your skillset indispensable during lean cycles.',
        outcomeText:
          'Becoming versatile makes you the first person leaders protect when budgets tighten.',
        attributeChanges: { technicalSkills: 7, adaptability: 8, energy: -6 },
        skillXp: { cybersecurity: 50, adaptability_skill: 45 },
      },
      {
        id: 'explore_global_roles',
        label: 'Test remote opportunities in growing regions',
        summary: 'Look beyond a single local market.',
        outcomeText:
          'Global demand offsets local gloom—widening both your income ceiling and perspective.',
        attributeChanges: { adaptability: 9, communication: 5, financialStability: 5, energy: -6 },
        fundsDelta: 600,
      },
    ],
  },

  // ===========================================================================
  // STAGE 5: PROFESSIONAL & PERSONAL LIFE (Age 30–50) — 7 events
  // ===========================================================================
  {
    id: 'ml_industry_transformation',
    stageId: 'midlife',
    title: 'A Once-in-a-Decade Industry Reset',
    category: 'Industry Transformation',
    description:
      'Autonomous platforms rewrite half the workflows your industry depended on for fifteen years. Experienced peers split between resisting change and reinvention.',
    choices: [
      {
        id: 'reinvent_skillset',
        label: 'Commit a full season to strategic reinvention',
        summary: 'Pair hard-won judgment with frontier AI & systems tools.',
        outcomeText:
          'Seasoned intuition plus modern velocity proves nearly unbeatable. You emerge as a sought-after guide for the entire sector.',
        attributeChanges: { adaptability: 11, technicalSkills: 8, confidence: 6, energy: -10 },
        fundsDelta: 1100,
        skillXp: { ai_ml: 60, adaptability_skill: 55 },
        tags: ['reinvented_veteran'],
      },
      {
        id: 'launch_advisory_practice',
        label: 'Launch an independent advisory or boutique studio',
        summary: 'Help organizations navigate the transition calmly.',
        outcomeText:
          'Decision-makers pay gladly for clarity amidst noise. Your independence and income jump together.',
        attributeChanges: { creativity: 8, financialStability: 10, communication: 7, energy: -8 },
        fundsDelta: 1850,
        skillXp: { leadership: 50, decision_making: 50 },
        tags: ['independent_builder'],
      },
      {
        id: 'defend_legacy_niche',
        label: 'Specialize in maintaining legacy systems',
        summary: 'Serve critical organizations migrating slowly.',
        outcomeText:
          'Steady niche contracts keep revenues solid, though long-term growth options gradually narrow.',
        attributeChanges: { financialStability: 6, adaptability: -5, energy: 4 },
        fundsDelta: 900,
      },
    ],
  },
  {
    id: 'ml_leadership_offer',
    stageId: 'midlife',
    title: 'Opportunity to Lead a 25-Person Organization',
    category: 'New Opportunities',
    description:
      'Executive leadership asks you to step into a director-level role spanning product, engineering, and quarterly budgets.',
    choices: [
      {
        id: 'accept_and_empower',
        label: 'Accept and focus on coaching strong managers',
        summary: 'Shift from personal heroics to multiplying others.',
        outcomeText:
          'Retention soars and delivery stabilizes. You discover the quiet fulfillment of watching your team win.',
        attributeChanges: { communication: 10, confidence: 9, financialStability: 9, energy: -9 },
        fundsDelta: 1950,
        skillXp: { leadership: 75, resource_management: 45 },
        tags: ['org_leader'],
      },
      {
        id: 'propose_principal_track',
        label: 'Negotiate a principal individual-contributor track',
        summary: 'Keep deep technical & creative leverage without heavy admin.',
        outcomeText:
          'You stay close to craft while advising top initiatives—protecting both joy and impact.',
        attributeChanges: { technicalSkills: 9, creativity: 7, energy: 4, financialStability: 7 },
        fundsDelta: 1500,
        skillXp: { critical_thinking: 55, ai_ml: 35 },
      },
      {
        id: 'take_sabbatical_first',
        label: 'Request a short reset before committing',
        summary: 'Recharge energy and align with family priorities.',
        outcomeText:
          'Stepping back briefly restores clarity. You return grounded and decisive instead of running on fumes.',
        attributeChanges: { energy: 16, adaptability: 5, confidence: 4 },
      },
    ],
  },
  {
    id: 'ml_unexpected_expense',
    stageId: 'midlife',
    title: 'Unexpected Life & Household Shock',
    category: 'Personal Challenges',
    description:
      'A sudden home repair coincides with helping a close family member through an unexpected medical season. Plans bend immediately.',
    choices: [
      {
        id: 'absorb_with_reserves',
        label: 'Handle it calmly with disciplined reserve funds',
        summary: 'This is exactly why you built a cushion years ago.',
        outcomeText:
          'The expense hurts on paper, yet stress stays low because preparation held up under pressure.',
        attributeChanges: { financialStability: 5, confidence: 7, energy: -5 },
        fundsDelta: -1150,
        skillXp: { resource_management: 45 },
        tags: ['storm_tested'],
      },
      {
        id: 'rebalance_and_consult',
        label: 'Restructure monthly spending and pick up advisory work',
        summary: 'Protect long-term savings by tightening cashflow briefly.',
        outcomeText:
          'Within two quarters the balance recovers cleanly, proving adaptability beats luck.',
        attributeChanges: { adaptability: 8, financialStability: 6, energy: -9 },
        fundsDelta: -550,
        skillXp: { financial_literacy: 45 },
      },
      {
        id: 'pause_investments',
        label: 'Delay big purchases and ask family to share the plan',
        summary: 'Treat the moment openly as a shared team effort.',
        outcomeText:
          'Honest communication brings everyone closer. You realize wealth includes people who show up when needed.',
        attributeChanges: { communication: 8, adaptability: 5, financialStability: -3, energy: -4 },
        fundsDelta: -750,
      },
    ],
  },
  {
    id: 'ml_emerging_tech_decision',
    stageId: 'midlife',
    title: 'Should You Bet on a Frontier Technology?',
    category: 'Technology Revolution',
    description:
      'An emerging wave—autonomous agents and bio-computing interfaces—shows massive promise but uncertain regulation.',
    choices: [
      {
        id: 'run_disciplined_pilot',
        label: 'Run a small, capped pilot project',
        summary: 'Capture upside without risking your foundation.',
        outcomeText:
          'Your measured experiment reveals real productivity gains while avoiding reckless hype.',
        attributeChanges: { adaptability: 8, technicalSkills: 7, creativity: 5 },
        fundsDelta: 900,
        skillXp: { ai_ml: 50, decision_making: 50 },
      },
      {
        id: 'go_all_in_venture',
        label: 'Commit capital & reputation to lead the wave',
        summary: 'High conviction, asymmetric long-term reward.',
        outcomeText:
          'Early turbulence tests your nerves—yet positioning ahead of the curve builds serious innovation credibility.',
        attributeChanges: { creativity: 10, confidence: 9, adaptability: 8, energy: -12 },
        fundsDelta: 1750,
        skillXp: { leadership: 45, ai_ml: 55 },
        tags: ['frontier_pioneer'],
      },
      {
        id: 'wait_for_standards',
        label: 'Focus on ethics, governance, and standards',
        summary: 'Shape how the technology earns human trust.',
        outcomeText:
          'Organizations desperately need steady judgment on safety and reliability. Doors open across boards and panels.',
        attributeChanges: { knowledge: 8, communication: 7, confidence: 5 },
        fundsDelta: 750,
        skillXp: { cybersecurity: 45, critical_thinking: 50 },
      },
    ],
  },
  {
    id: 'ml_midlife_pivot',
    stageId: 'midlife',
    title: 'The Quiet Pull Toward a Career Pivot',
    category: 'Social Changes',
    description:
      'You are capable and respected in your current role, yet curiosity keeps pulling you toward a different field with fresh challenges.',
    choices: [
      {
        id: 'execute_staged_pivot',
        label: 'Transition gradually using transferable skills',
        summary: 'Keep income stable while testing your next chapter.',
        outcomeText:
          'You discover that decades of problem-solving translate faster than fear predicted. Work feels electric again.',
        attributeChanges: { adaptability: 10, creativity: 8, energy: 6, confidence: 6 },
        fundsDelta: 550,
        skillXp: { adaptability_skill: 60 },
        tags: ['brave_pivot'],
      },
      {
        id: 'double_down_mastery',
        label: 'Stay the course and deepen mastery to top 1%',
        summary: 'Compound decades of domain credibility.',
        outcomeText:
          'Compounding expertise yields rare leverage, steady wealth, and effortless respect across your field.',
        attributeChanges: { financialStability: 10, knowledge: 8, confidence: 6 },
        fundsDelta: 1650,
        skillXp: { resource_management: 45, leadership: 40 },
      },
      {
        id: 'mentor_inside_company',
        label: 'Redesign your role to focus on mentoring & strategy',
        summary: 'Refresh meaning without uprooting your ecosystem.',
        outcomeText:
          'Developing rising leaders brings back the spark immediately—while strengthening the entire organization.',
        attributeChanges: { communication: 9, energy: 7, confidence: 6 },
        fundsDelta: 850,
        skillXp: { leadership: 55, comm_skill: 45 },
      },
    ],
  },
  {
    id: 'ml_economic_cycle',
    stageId: 'midlife',
    title: 'Global Market Swings Test Your Strategy',
    category: 'Economic Changes',
    description:
      'A sharp downturn rattles public confidence, wiping out overleveraged ventures while rewarding patient balance sheets.',
    choices: [
      {
        id: 'rebalance_calmly',
        label: 'Stay calm, rebalance savings, and cut waste',
        summary: 'Ignore panic headlines and protect optionality.',
        outcomeText:
          'Your disciplined strategy shields your household and positions you strongly when recovery begins.',
        attributeChanges: { financialStability: 12, confidence: 6, adaptability: 4 },
        fundsDelta: 1100,
        skillXp: { financial_literacy: 55, resource_management: 50 },
      },
      {
        id: 'invest_counter_cyclically',
        label: 'Invest modestly in learning and undervalued talent',
        summary: 'Build capabilities while competitors freeze.',
        outcomeText:
          'When markets rebound, your upgraded team and skills capture outsized opportunity.',
        attributeChanges: { adaptability: 8, technicalSkills: 6, creativity: 5, energy: -6 },
        fundsDelta: 700,
        skillXp: { decision_making: 55 },
      },
      {
        id: 'help_community_navigate',
        label: 'Share practical planning workshops with peers',
        summary: 'Turn financial calm into community resilience.',
        outcomeText:
          'Dozens of families thank you for steady guidance during an anxious year.',
        attributeChanges: { communication: 9, confidence: 6, knowledge: 4 },
        fundsDelta: 300,
        skillXp: { comm_skill: 45, leadership: 40 },
      },
    ],
  },
  {
    id: 'ml_health_energy_wakeup',
    stageId: 'midlife',
    title: 'The Pace Reminder',
    category: 'Personal Challenges',
    description:
      'A routine checkup reminds you that decades of late nights carry a silent cost. Protecting your future requires protecting your energy.',
    choices: [
      {
        id: 'rebuild_daily_rhythm',
        label: 'Commit to sleep, movement, and protected evenings',
        summary: 'Treat energy as your most valuable compounding asset.',
        outcomeText:
          'Within weeks your focus clears, mood steadies, and decision quality improves across every room you enter.',
        attributeChanges: { energy: 22, adaptability: 5, confidence: 5 },
        skillXp: { time_management: 55 },
      },
      {
        id: 'delegate_more',
        label: 'Delegate operational load to trusted colleagues',
        summary: 'Free space while empowering the next tier of leaders.',
        outcomeText:
          'Your team rises to the trust—and you reclaim hours you had not seen in years.',
        attributeChanges: { energy: 14, communication: 6, confidence: 4 },
        skillXp: { leadership: 50, teamwork: 45 },
      },
      {
        id: 'push_through_quarter',
        label: 'Promise to slow down after the next big launch',
        summary: 'Chase short-term momentum one more cycle.',
        outcomeText:
          'The launch hits target, though nagging fatigue warns you not to postpone balance forever.',
        attributeChanges: { financialStability: 5, energy: -10, confidence: 2 },
        fundsDelta: 900,
      },
    ],
  },

  // ===========================================================================
  // STAGE 6: LATER LIFE (Age 50+) — 7 events
  // ===========================================================================
  {
    id: 'll_mentor_next_gen',
    stageId: 'later_life',
    title: 'Invitation to Mentor Emerging Builders',
    category: 'Social Changes',
    description:
      'A university incubator invites you to mentor young founders and first-generation graduates navigating an unrecognizable job market.',
    choices: [
      {
        id: 'commit_as_mentor',
        label: 'Run monthly mentorship circles all year',
        summary: 'Share honest lessons, failures, and timeless principles.',
        outcomeText:
          'Three mentees launch thriving initiatives and credit your calm honesty during their hardest doubts. Your wisdom multiplies.',
        attributeChanges: { communication: 10, confidence: 8, energy: -4 },
        skillXp: { leadership: 55, comm_skill: 55 },
        tags: ['active_mentor'],
      },
      {
        id: 'fund_micro_grants',
        label: 'Sponsor small student innovation micro-grants',
        summary: 'Pair guidance with practical financial runway.',
        outcomeText:
          'Modest seed checks unlock bold projects that would otherwise never leave a notebook.',
        attributeChanges: { creativity: 6, confidence: 8, financialStability: -3 },
        fundsDelta: -450,
        skillXp: { decision_making: 40 },
        tags: ['patron_of_ideas'],
      },
      {
        id: 'publish_open_guide',
        label: 'Write an open handbook of lessons learned',
        summary: 'Scale your experience far beyond one room.',
        outcomeText:
          'Thousands of readers share your clear, unvarnished notes on adapting through decades of change.',
        attributeChanges: { knowledge: 8, creativity: 7, communication: 6 },
        fundsDelta: 550,
        skillXp: { comm_skill: 45, critical_thinking: 40 },
      },
    ],
  },
  {
    id: 'll_new_everyday_tech',
    stageId: 'later_life',
    title: 'Everyday Life Transforms Again',
    category: 'Technology Revolution',
    description:
      'Ambient AI companions, automated transit, and digital health tools become the default rhythm of daily life.',
    choices: [
      {
        id: 'embrace_with_curiosity',
        label: 'Learn the new tools like a curious beginner',
        summary: 'Refuse to let age shrink your appetite for discovery.',
        outcomeText:
          'Younger neighbors are delighted when you share tricks they had not noticed yet. Curiosity truly keeps you agile.',
        attributeChanges: { adaptability: 11, technicalSkills: 7, knowledge: 5, energy: 4 },
        skillXp: { adaptability_skill: 60, ai_ml: 35 },
        tags: ['eternal_student'],
      },
      {
        id: 'teach_tech_literacy',
        label: 'Host friendly tech-literacy sessions for peers',
        summary: 'Help older communities stay safe and confident online.',
        outcomeText:
          'You demystify digital safety and scams for dozens of neighbors, turning progress into shared dignity.',
        attributeChanges: { communication: 9, confidence: 8, adaptability: 5 },
        skillXp: { cybersecurity: 40, comm_skill: 50 },
        tags: ['active_mentor'],
      },
      {
        id: 'keep_selective_simplicity',
        label: 'Adopt what serves you and skip the noise',
        summary: 'Choose intentional simplicity and calm attention.',
        outcomeText:
          'You keep the tools that save hours and protect long afternoons free from notifications.',
        attributeChanges: { energy: 12, adaptability: 4, financialStability: 3 },
      },
    ],
  },
  {
    id: 'll_personal_legacy_project',
    stageId: 'later_life',
    title: 'A Personal Passion Project Calls',
    category: 'Innovation Era',
    description:
      'With fewer urgent deadlines dictating your calendar, you finally have room to build something purely for meaning and curiosity.',
    choices: [
      {
        id: 'create_creative_work',
        label: 'Build an ambitious creative or open-learning archive',
        summary: 'Pour decades of taste and insight into a lasting artifact.',
        outcomeText:
          'Finishing the work fills you with quiet pride. People across generations discover something genuinely useful in it.',
        attributeChanges: { creativity: 11, confidence: 8, knowledge: 5, energy: -4 },
        fundsDelta: 650,
        skillXp: { creativity_skill: 60 },
        tags: ['legacy_creator'],
      },
      {
        id: 'community_initiative',
        label: 'Launch a local resilience & skills initiative',
        summary: 'Connect retirees, students, and builders in one space.',
        outcomeText:
          'Your neighborhood hub becomes a beacon of shared learning and intergenerational trust.',
        attributeChanges: { communication: 10, adaptability: 6, confidence: 7 },
        skillXp: { leadership: 55, teamwork: 45 },
        tags: ['active_mentor'],
      },
      {
        id: 'explore_pure_research',
        label: 'Dive deep into a fascinating unsolved topic',
        summary: 'Learn for the pure joy of understanding.',
        outcomeText:
          'Every week feels fresh again as you map ideas without worrying about quarterly targets.',
        attributeChanges: { knowledge: 11, adaptability: 6, energy: 6 },
        skillXp: { critical_thinking: 55 },
      },
    ],
  },
  {
    id: 'll_financial_stewardship',
    stageId: 'later_life',
    title: 'Securing Peace of Mind & Stewardship',
    category: 'Economic Changes',
    description:
      'Economies continue shifting, and you reflect on how to balance security, generosity, and freedom in your later decades.',
    choices: [
      {
        id: 'fortify_low_risk_plan',
        label: 'Consolidate into a resilient, low-stress portfolio',
        summary: 'Prioritize calm sleep and long-term autonomy.',
        outcomeText:
          'Predictable reserves eliminate financial anxiety, freeing your attention for people and purpose.',
        attributeChanges: { financialStability: 12, energy: 8, confidence: 5 },
        fundsDelta: 1250,
        skillXp: { resource_management: 55 },
      },
      {
        id: 'support_family_and_charity',
        label: 'Share surplus thoughtfully with loved ones & causes',
        summary: 'Watch your impact while you are here to enjoy it.',
        outcomeText:
          'Seeing your support lift someone else’s launch chapter is the richest return you have ever earned.',
        attributeChanges: { communication: 8, confidence: 9, financialStability: 2 },
        fundsDelta: -600,
        tags: ['generous_legacy'],
      },
      {
        id: 'stay_active_advisor',
        label: 'Continue part-time board & advisory work',
        summary: 'Stay intellectually engaged while earning flexible income.',
        outcomeText:
          'Two advisory calls a week keep your mind razor sharp and your savings steadily growing.',
        attributeChanges: { knowledge: 6, financialStability: 9, confidence: 6 },
        fundsDelta: 1600,
        skillXp: { decision_making: 45 },
      },
    ],
  },
  {
    id: 'll_second_chance_learning',
    stageId: 'later_life',
    title: 'Returning to an Old Unfinished Dream',
    category: 'Personal Challenges',
    description:
      'Looking through an old notebook, you spot an ambition you set aside decades ago when life got busy.',
    choices: [
      {
        id: 'start_small_today',
        label: 'Give it an honest hour every morning',
        summary: 'Prove it is never too late for a new beginning.',
        outcomeText:
          'Progress feels sweeter without ego attached. You laugh at how light it feels to simply begin again.',
        attributeChanges: { creativity: 9, adaptability: 7, energy: 7, confidence: 6 },
        tags: ['fresh_chapter'],
      },
      {
        id: 'collaborate_with_young_partner',
        label: 'Partner with a young creator to bring it to life',
        summary: 'Blend your perspective with their energy and modern tools.',
        outcomeText:
          'Together you finish in months what neither could have built alone—and forge a treasured friendship.',
        attributeChanges: { communication: 8, creativity: 7, adaptability: 6 },
        fundsDelta: 480,
        tags: ['active_mentor'],
      },
      {
        id: 'honor_and_let_go',
        label: 'Appreciate the chapter and stay fully present',
        summary: 'Make peace with the roads not taken.',
        outcomeText:
          'Gratitude replaces restlessness. Every path held trade-offs, and your journey carried unmistakable meaning.',
        attributeChanges: { energy: 12, confidence: 6, adaptability: 4 },
      },
    ],
  },
  {
    id: 'll_public_reflection',
    stageId: 'later_life',
    title: 'Invited to Speak on “Surviving the Future”',
    category: 'Education Evolution',
    description:
      'A civic forum asks you to share your honest perspective on what helped you endure—and thrive—through decades of relentless change.',
    choices: [
      {
        id: 'emphasize_adaptability',
        label: 'Speak on staying humble, curious, and adaptable',
        summary: 'Share the mindset that carried you across eras.',
        outcomeText:
          'The audience listens in quiet stillness. Afterward, students line up to thank you for taking the fear out of the future.',
        attributeChanges: { adaptability: 8, communication: 9, confidence: 7 },
        skillXp: { comm_skill: 45 },
      },
      {
        id: 'emphasize_resilience',
        label: 'Share your toughest setbacks and how you restarted',
        summary: 'Normalize detours and the power of resilience.',
        outcomeText:
          'Your candor lands deeper than any polished success story. People leave braver than they arrived.',
        attributeChanges: { confidence: 8, communication: 8, adaptability: 6 },
        tags: ['honest_wisdom'],
      },
      {
        id: 'emphasize_stewardship',
        label: 'Speak on building durable craft, savings, and trust',
        summary: 'Highlight the quiet disciplines that endure.',
        outcomeText:
          'Founders and parents alike ask for copies of your notes on balancing ambition with stability.',
        attributeChanges: { financialStability: 6, knowledge: 7, confidence: 7 },
      },
    ],
  },
  {
    id: 'll_final_horizon',
    stageId: 'later_life',
    title: 'Evening on the Horizon',
    category: 'Innovation Era',
    description:
      'As the skyline outside glows with technologies unimaginable in your childhood, you pause to choose the final tone of your chapter.',
    choices: [
      {
        id: 'celebrate_connections',
        label: 'Gather friends, family, and mentees to celebrate',
        summary: 'Measure a life by the minds and hearts it lifted.',
        outcomeText:
          'Stories echo late into the evening. You realize the future is never just technology—it is the people who care enough to build it well.',
        attributeChanges: { communication: 8, confidence: 7, energy: 8 },
        tags: ['active_mentor'],
      },
      {
        id: 'record_time_capsule',
        label: 'Leave a letter and archive for future generations',
        summary: 'Pass along curiosity and steady encouragement.',
        outcomeText:
          'You seal a clear message: "The world never stops changing. Stay curious, stay kind, and keep adapting."',
        attributeChanges: { knowledge: 7, creativity: 7, adaptability: 6 },
      },
      {
        id: 'smile_at_whats_next',
        label: 'Begin sketching one more curious experiment',
        summary: 'Close the chapter with the same spark that opened it.',
        outcomeText:
          'A blank page waits on your desk, and a familiar grin returns. The learner inside you never aged a day.',
        attributeChanges: { creativity: 9, adaptability: 8, confidence: 6 },
      },
    ],
  },
];
