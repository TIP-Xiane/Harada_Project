// Original self-check statements inspired by self-reliance themes. Not Harada's 33 questions.
export const THEMES: { name: string; items: string[] }[] = [
  { name: 'Purpose', items: [
    'I can say what I am working toward in one sentence.', 'I know why my goal matters to me.', 'I know who else benefits if I succeed.',
    'My daily choices connect to a longer aim.', 'I set goals that are mine, not only what others expect.', 'I can picture clearly what success looks like.' ] },
  { name: 'Planning', items: [
    'I break big goals into actions I can do this week.', 'I give my goals a date.', 'I plan tomorrow before today ends.',
    'I think ahead about what could stop me.', 'I choose the most important task first.', 'I adjust my plan when facts change.' ] },
  { name: 'Habits', items: [
    'I keep small promises to myself.', 'I do my routines even when I do not feel like it.', 'I return quickly after missing a day.',
    'I keep my workspace and belongings in order.', 'I protect enough time for sleep and rest.', 'I start tasks without waiting to be told.', 'I finish what I start.' ] },
  { name: 'Reflection', items: [
    'I regularly look back at what went well.', 'I can name my mistakes without attacking myself.', 'I learn something from setbacks.',
    'I ask for feedback.', 'I act on feedback I agree with.', 'I notice how my mood affects my work.', 'I record my progress honestly.' ] },
  { name: 'Others', items: [
    'I ask for help when I need it.', 'I thank the people who support me.', 'I help others without being asked.',
    'I listen before I answer.', 'I greet people and make them feel welcome.', 'I take responsibility for my part when things go wrong.', 'People can rely on what I say.' ] },
]
export const QUESTIONS = THEMES.flatMap(t => t.items)

export const GOAL_STEPS: { title: string; help: string; fields: [string, string, string][] }[] = [
  { title: 'Goal and date', help: 'Make it specific enough that anyone could tell whether you reached it.', fields: [
    ['title', 'Main goal', 'Run a half marathon in under 2 hours'], ['deadline', 'Reach it by', ''], ['minimum', 'Minimum result you would still accept', ''], ['now', 'Where you are today', ''] ] },
  { title: 'Purpose', help: 'Harada looks at purpose from several sides: for you and for others, things you can see and things you feel.', fields: [
    ['selfTangible', 'What you gain that can be seen', 'A medal, better health results'], ['selfFeel', 'How you will feel', ''], ['othersTangible', 'What others get that can be seen', ''], ['othersFeel', 'How others will feel', ''] ] },
  { title: 'Obstacles', help: 'Name what is likely to get in the way, then decide your answer in advance.', fields: [
    ['obstacles', 'Likely obstacles', 'Rainy season, late shifts'], ['counter', 'What you will do about them', ''], ['support', 'Who can support you', ''] ] },
  { title: 'Milestones', help: 'Set checkpoints between today and the deadline.', fields: [
    ['m1', 'First milestone', ''], ['m2', 'Halfway', ''], ['m3', 'Final stretch', ''] ] },
]

export const EXAMPLE_GOAL = 'Half marathon under 2 hours'
export const EXAMPLE: [string, string[]][] = [
  ['Stamina', ['Easy run 3x a week', 'Long run on Sunday', 'Add 1 km weekly', 'Talk-pace runs', 'Swim on rest days', 'Log distance', 'Rest week monthly', 'Walk after dinner']],
  ['Speed', ['Intervals Tuesday', 'Tempo run Thursday', 'Hill repeats', 'Strides after runs', 'Practise race pace', 'Time trial monthly', 'Quick cadence', 'Warm up 10 min']],
  ['Strength', ['Squats', 'Lunges', 'Calf raises', 'Planks', 'Glute bridges', 'Single-leg balance', 'Gym twice a week', 'Progress slowly']],
  ['Recovery', ['Sleep by 10:30', 'Stretch after runs', 'Foam roll', 'One full rest day', 'Note any pain', 'Legs up 5 min', 'No screens late', 'See a physio if hurt']],
  ['Food', ['Eat breakfast', 'Drink water often', 'Vegetables daily', 'Protein each meal', 'Cook at home', 'Test race breakfast', 'Fuel long runs', 'Limit soft drinks']],
  ['Mind', ['Write in diary', 'Picture the finish', 'Cue word when tired', 'Notice small wins', 'Read about running', 'Breathe 5 min', 'Review weekly', 'Stay patient']],
  ['Gear', ['Fitted shoes', 'Track shoe mileage', 'Lay out kit at night', 'Rain jacket', 'Good socks', 'Charge watch', 'Anti-chafe balm', 'Test race outfit']],
  ['Support', ['Join a run club', 'Find a partner', 'Tell family my goal', 'Thank supporters', 'Ask a coach', 'Cheer for others', 'Sign up for race', 'Share progress']],
]

// What each theme's score means. The research supports the behaviour, not this questionnaire.
export const INSIGHTS: Record<string, { strong: string; growing: string; start: string; step: string; research: string; source: string; url: string }> = {
  Purpose: { strong: 'You know why you are doing this. Keep the reason visible.', growing: 'Your direction is there but not always clear. Rewrite your purpose in one sentence.', start: 'The goal may not feel like yours yet. Check that it matches what you care about.',
    step: 'Read my goal and why it matters', research: 'People pursuing goals that match their own values tend to put in more sustained effort and reach them more often.', source: 'Sheldon and Elliot, 1999', url: 'https://pubmed.ncbi.nlm.nih.gov/10101878/' },
  Planning: { strong: 'You turn intentions into plans. Keep deciding when and where in advance.', growing: 'You plan sometimes. Try writing one if-then plan for the hardest action.', start: 'Intentions may be staying as intentions. Decide when and where you will do one action.',
    step: 'Write one if-then plan for tomorrow', research: 'If-then plans showed a medium-to-large effect on reaching goals across 94 tests.', source: 'Gollwitzer and Sheeran, 2006', url: 'https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f' },
  Habits: { strong: 'Your routines are holding. Add new ones one at a time.', growing: 'Some routines stick. Tie the weaker ones to something you already do daily.', start: 'Start very small: one action, same cue, every day.',
    step: 'Do one small action right after breakfast', research: 'In one study a daily habit took 66 days on average to become automatic, ranging widely from 18 to 254. Missing one day did little harm.', source: 'Lally and colleagues, 2010', url: 'https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit' },
  Reflection: { strong: 'You look back and learn. Keep recording it.', growing: 'You reflect now and then. A short diary entry most days would help.', start: 'Progress is hard to see without a record. Tick routines and write two lines each night.',
    step: 'Write two lines in my diary', research: 'Across 138 experiments, prompting people to monitor progress helped them reach goals, more so when it was written down or reported.', source: 'Harkin and colleagues, 2016', url: 'https://www.apa.org/news/press/releases/2015/10/progress-goals' },
  Others: { strong: 'You support people and let them support you.', growing: 'There is room to involve others more. Tell one person about your goal.', start: 'You may be carrying this alone. Choose one person to ask or thank this week.',
    step: 'Do one helpful or thankful thing for someone', research: 'Acts of kindness give the person doing them a small-to-medium lift in well-being. This is about well-being, not goal success.', source: 'Curry and colleagues, 2018', url: 'https://repub.eur.nl/pub/105447' },
}
