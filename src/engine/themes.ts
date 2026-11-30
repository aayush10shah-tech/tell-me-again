// The twelve life themes an interview can cover. Each one becomes a quilt patch.
// `anchors` are embedded by the on-device sentence model to recognise the theme in an answer;
// `keywords` are the fallback (and a second vote) when the model has not loaded.
// All questions are written for this project.

export interface Theme {
  id: string;
  label: string;
  color: string; // patch fabric
  pattern: 'stripe' | 'dot' | 'check' | 'plain' | 'cross' | 'wave';
  keywords: string[];
  anchors: string[];
  questions: string[];
  gentle?: boolean; // questions that can touch painful memories
}

export const THEMES: Theme[] = [
  {
    id: 'childhood', label: 'Childhood', color: '#d9a441', pattern: 'dot',
    keywords: ['kid', 'child', 'little', 'young', 'boy', 'girl', 'play', 'played', 'toy', 'toys', 'games', 'tree', 'climb', 'baby', 'grew up'],
    anchors: ['When I was a little kid we used to play outside all day.', 'My earliest memory from childhood is of my bedroom and my toys.'],
    questions: [
      'What is the very first thing you can remember?',
      'What games did you play as a kid, and who did you play them with?',
      'What were you scared of when you were little?',
      'What did you get in trouble for as a child?',
      'What did you want to be when you grew up?',
      'Did you have a favourite hiding place?',
      'What was a normal Saturday like when you were ten?',
      'Who was your best friend as a kid, and what were they like?',
      'What toy or object did you treasure most?',
      'What chores did you have to do at home?',
      'Were you a well-behaved kid? Be honest.',
      'What smell takes you straight back to being a child?',
    ],
  },
  {
    id: 'family', label: 'Family', color: '#b5523b', pattern: 'check',
    keywords: ['mother', 'father', 'mom', 'mum', 'dad', 'brother', 'sister', 'grandmother', 'grandfather', 'parents', 'uncle', 'aunt', 'cousin', 'family', 'siblings'],
    anchors: ['My mother and father worked hard to raise all of us children.', 'My brothers and sisters and cousins were always around the house.'],
    questions: [
      'What were your parents like when you were young?',
      'What did you learn from your mother?',
      'What did you learn from your father?',
      'What do you know about your own grandparents?',
      'Who in the family made everyone laugh?',
      'What was a family argument you still remember?',
      'Which relative do you think I am most like?',
      'How did your family celebrate good news?',
      'What is a story about our family that I might not know?',
      'Is there a family saying or joke that has been passed down?',
      'What did dinner time look like in your house?',
      'How are you like your parents, and how are you different?',
    ],
  },
  {
    id: 'home', label: 'Home', color: '#6b8f71', pattern: 'stripe',
    keywords: ['house', 'home', 'street', 'town', 'village', 'city', 'neighborhood', 'neighbourhood', 'farm', 'apartment', 'kitchen', 'yard', 'river', 'sea', 'beach', 'market'],
    anchors: ['The house I grew up in was on a small street near the market.', 'Our town had a river and everybody knew each other.'],
    questions: [
      'Describe the house you grew up in, room by room.',
      'What did your street sound like in the morning?',
      'Who were your neighbours?',
      'What was the best place in your town to spend an afternoon?',
      'If I could visit your hometown back then, what should I see first?',
      'What did your town smell like?',
      'Where did people go to buy food?',
      'Is the place you grew up still the same today?',
      'What was the weather like where you grew up?',
      'Which room in your childhood home do you miss?',
    ],
  },
  {
    id: 'journeys', label: 'Journeys', color: '#3f6c8f', pattern: 'wave',
    keywords: ['moved', 'move', 'left', 'leave', 'came', 'immigrated', 'boat', 'ship', 'plane', 'train', 'travel', 'country', 'america', 'border', 'visa', 'abroad', 'journey'],
    anchors: ['We left our country and came to America on a boat.', 'I moved to a new city where I did not know anyone.'],
    questions: [
      'Have you ever moved somewhere completely new? What was it like?',
      'What did you pack when you left home?',
      'What surprised you most about the new place?',
      'What did you miss most about where you came from?',
      'Who helped you when you first arrived?',
      'What was the longest trip you ever took?',
      'Was there a moment you knew you were staying for good?',
      'What words or habits did you have to learn?',
      'If you could go back for one day, where would you go?',
      'How did you get letters or news from home?',
    ],
  },
  {
    id: 'school', label: 'School', color: '#8a6fa8', pattern: 'plain',
    keywords: ['school', 'teacher', 'class', 'classroom', 'homework', 'exam', 'test', 'student', 'college', 'university', 'learned', 'subject', 'principal', 'grade'],
    anchors: ['At school my teacher was very strict and we had a lot of homework.', 'I went to college and studied hard for my exams.'],
    questions: [
      'What was your school like?',
      'Which teacher do you still remember, and why?',
      'What was your best subject? Your worst?',
      'How did you get to school every day?',
      'What did kids eat for lunch at your school?',
      'Did you ever get in trouble at school?',
      'What did you learn outside of school that mattered more?',
      'Did you finish school? What happened after?',
      'What would surprise me about how school worked back then?',
    ],
  },
  {
    id: 'work', label: 'Work', color: '#7d7a4f', pattern: 'cross',
    keywords: ['job', 'work', 'worked', 'boss', 'factory', 'office', 'shop', 'store', 'paid', 'money', 'business', 'career', 'mill', 'fishing', 'nurse', 'army', 'shift'],
    anchors: ['My first job was in a factory and I was paid very little money.', 'I worked long shifts and my boss was tough on everyone.'],
    questions: [
      'What was your very first job?',
      'How much did you get paid, and what did you spend it on?',
      'What work are you proudest of?',
      'Who was the best or worst boss you ever had?',
      'What was a hard day at work like?',
      'If you could have done any job, what would it be?',
      'What skill took you longest to learn?',
      'What did your parents do for work?',
      'What advice would you give me about work?',
    ],
  },
  {
    id: 'love', label: 'Love', color: '#c97b84', pattern: 'dot',
    keywords: ['love', 'married', 'wedding', 'husband', 'wife', 'dance', 'dancing', 'date', 'boyfriend', 'girlfriend', 'friend', 'friends', 'met', 'kiss', 'romance'],
    anchors: ['That is how I met your grandmother, at a dance, and we got married.', 'My best friends and I did everything together.'],
    questions: [
      'How did you meet the people you loved most?',
      'What was your wedding day like?',
      'What did people do on a date back then?',
      'Who has been your truest friend?',
      'How did you know you were in love?',
      'What is the secret to a friendship that lasts?',
      'Is there someone you lost touch with that you think about?',
      'What was the most romantic thing anyone did for you?',
    ],
  },
  {
    id: 'fun', label: 'Fun', color: '#e07a3f', pattern: 'stripe',
    keywords: ['music', 'song', 'songs', 'sing', 'radio', 'movie', 'movies', 'cinema', 'dance', 'party', 'sport', 'football', 'soccer', 'band', 'record', 'fun', 'holiday', 'vacation'],
    anchors: ['We listened to music on the radio and went to the movies on Saturdays.', 'We had parties and danced to our favourite songs.'],
    questions: [
      'What song takes you straight back to being young?',
      'What did you do for fun on the weekend?',
      'What was the first film you saw in a cinema?',
      'Did you play any sports or instruments?',
      'What was the best party you ever went to?',
      'What did your parents think of your music?',
      'What made you laugh the hardest when you were young?',
      'Where was the best holiday you ever had?',
    ],
  },
  {
    id: 'hardship', label: 'Hard times', color: '#5a5560', pattern: 'plain', gentle: true,
    keywords: ['war', 'hard', 'difficult', 'poor', 'hungry', 'sick', 'illness', 'died', 'death', 'lost', 'scared', 'afraid', 'struggle', 'cried', 'hospital', 'fire', 'flood'],
    anchors: ['Those were hard years, we were poor and sometimes hungry.', 'When my father died it was the most difficult time of my life.'],
    questions: [
      'What was the hardest time in your life, if you are willing to share?',
      'What helped you get through difficult days?',
      'Who did you lean on when things were hard?',
      'What did hard times teach you?',
      'Was there a time you were really afraid?',
      'How did your family get by when money was short?',
      'Is there something you went through that you wish more people understood?',
    ],
  },
  {
    id: 'traditions', label: 'Traditions', color: '#a8743a', pattern: 'check',
    keywords: ['cook', 'cooking', 'recipe', 'food', 'bread', 'soup', 'feast', 'christmas', 'eid', 'diwali', 'easter', 'church', 'temple', 'mosque', 'prayer', 'festival', 'tradition', 'birthday', 'holiday'],
    anchors: ['Every holiday my mother cooked the same recipe for the whole family.', 'We went to church and celebrated the festival with a big meal.'],
    questions: [
      'What food reminds you of home?',
      'Can you teach me a family recipe, step by step?',
      'Which holiday mattered most in your house, and how did you celebrate?',
      'What traditions do you hope our family keeps?',
      'What did a birthday look like when you were young?',
      'What role did faith or belief play in your life?',
      'Which dish were you known for?',
      'What did your family do every single year without fail?',
    ],
  },
  {
    id: 'history', label: 'History', color: '#4d6a5e', pattern: 'cross',
    keywords: ['president', 'news', 'television', 'tv', 'moon', 'election', 'protest', 'government', 'history', 'computer', 'phone', 'telephone', 'internet', 'invented', 'changed', 'remember when'],
    anchors: ['I remember watching the news on television when it happened, everyone was talking about it.', 'The world changed so much, we did not have phones or computers back then.'],
    questions: [
      'What is the biggest change you have seen in your lifetime?',
      'What news event do you remember exactly where you were for?',
      'When did your family get its first telephone? Its first television?',
      'What technology amazed you the first time you saw it?',
      'What was better about the world back then? What was worse?',
      'What did people argue about when you were young?',
      'What do you think my generation gets wrong about yours?',
    ],
  },
  {
    id: 'wisdom', label: 'Wisdom', color: '#2f4a6b', pattern: 'wave',
    keywords: ['advice', 'learned', 'lesson', 'regret', 'proud', 'wish', 'important', 'happiness', 'happy', 'meaning', 'believe', 'should', 'always', 'never'],
    anchors: ['The most important lesson I learned is to be kind and work hard.', 'If I could give you one piece of advice, it would be this.'],
    questions: [
      'What are you most proud of?',
      'What is the best advice anyone ever gave you?',
      'What would you tell your sixteen-year-old self?',
      'Is there anything you wish you had done differently?',
      'What do you hope people remember about you?',
      'What makes a good life?',
      'What do you want me to know that I have not asked about?',
      'What are you still curious about?',
    ],
  },
];

export const THEME_BY_ID: Record<string, Theme> = Object.fromEntries(THEMES.map((t) => [t.id, t]));
export const QUESTION_COUNT = THEMES.reduce((n, t) => n + t.questions.length, 0);
