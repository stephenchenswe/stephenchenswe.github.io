const { pick } = (() => {
const messages = {
  welcome: [
    'Welcome. Thank you for taking the time to explore my research.',
    'Glad you stopped by. I’d be happy to walk you through my work.',
    'Welcome. If a design choice catches your eye, feel free to ask about it.',
    'Thanks for visiting. You can ask me about the experiments behind each project.'
  ],
  salutation: [
    'Hello. It’s a pleasure to share my work with you.',
    'Good to meet you. What would you like to explore first?',
    'Hello! I’m glad you’re here. Is there a project you’d like to discuss?'
  ],
  research: [
    'What happens to a write if the system crashes halfway through? Ask me about VoltStore.',
    'Curious about a result? Ask me how I tested it.',
    'You can ask me about the path from a logic gate to a running program.',
    'I’d welcome your perspective on the tradeoffs behind these designs.'
  ],
  thanks: [
    'You’re welcome. I appreciate the thoughtful questions.',
    'My pleasure. Thank you for taking a closer look at the work.',
    'You’re very welcome. I’m glad we had a chance to discuss it.'
  ],
  farewell: [
    'Thank you for your time. I hope the rest of your day goes well.',
    'I enjoyed the conversation. Thanks for exploring my work.',
    'Thanks for your questions. I’d be glad to pick this up again.'
  ]
};
const last = new Map();
function pick(kind) {
  const choices = messages[kind].filter(s => s !== last.get(kind));
  const next = choices[Math.floor(Math.random() * choices.length)] || messages[kind][0];
  last.set(kind, next);
  return next;
}
  return { pick };
})();

export { pick };
export const lines = Object.freeze({
  welcome:
    'Hello, and welcome! I’m Stephen. I love exploring new ideas and learning from others. Thanks for visiting, and have a wonderful day!',
  shortWelcome: 'Welcome! I’m Stephen. Thanks for visiting!',
  return: 'Welcome back. Please continue exploring my work.',
  'social-02': 'Thanks for asking! I’m ready to help. How is your day going?',
  'social-04': 'Glad to hear that! What would you like to explore today?',
  'social-05':
    'I’m sorry to hear that. There’s no rush here. If you’d like, we can explore something at your own pace.',
  'social-06': 'Which part would you like to explore together?',
  'social-08':
    'I’m Stephen’s Library Engine. I can walk you through his projects, research interests, and the decisions behind his work.',
  'prompt-01': 'Which of these topics did you mean?',
  'prompt-02': 'Would you like to start with a project, a research question, or something about me?',
  'prompt-03': 'The project pages are still available. You can also try sending your question again.',
  'prompt-04': 'Please try again in a moment.',
  'prompt-05': 'Did you mean this?',
  intro:
    'Hello, and welcome! I’m Stephen. It’s a pleasure to meet you.\n\nI built the Library Engine to share the thinking behind my projects. Some of my favorite conversations begin when someone notices something I’ve missed. I’m glad you’re here.',
  lookup: 'Looking up the research notes…',
  pending: 'Preparing the local research assistant…',
  temporary: 'The local research assistant is temporarily unavailable. Please try again shortly.',
  yes: 'Yes',
  keep: 'Keep my wording'
});
export const states = Object.freeze({
  welcome: 'Welcome',
  listening: 'Listening',
  thinking: 'Thinking…',
  speaking: 'Here is what I found',
  happy: 'Happy to help',
  care: 'Here to help',
  curious: 'Let’s clarify',
  gratitude: 'Thank you',
  farewell: 'See you again',
  idle: 'Here to help'
});
export const suggest = term => `Did you mean “${term}”?`;

export function social(q) {
  const t = q
    .toLowerCase()
    .trim()
    .replace(/[,，]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[.!?。！？]+$/, '')
    .replace(/^(good morning|good afternoon|good evening) stephen$/, '$1');
  if (
    /^(hi|hello|hey|hello stephen|hi stephen|hey stephen|good morning|good afternoon|good evening|你好|您好|嗨)$/.test(
      t
    )
  )
    return ['welcome', pick('salutation')];
  if (/^(how are you|how are you doing|how.s it going|你好吗|你怎么样)$/.test(t))
    return ['happy', lines['social-02']];
  if (/^(thanks|thank you|thanks a lot|thank you so much|谢谢|谢谢你)$/.test(t))
    return ['gratitude', pick('thanks')];
  if (
    /^(good|great|fine|pretty good|i am (good|great|fine|happy|excited)|i.m (good|great|fine|happy|excited)|很好|我很好|我很开心)$/.test(
      t
    )
  )
    return ['happy', lines['social-04']];
  if (
    /^(not great|not good|bad|i(?: am|.m) (sad|stressed|tired|having a bad day|frustrated)|我很累|我很难过|我压力很大|我不开心)$/.test(
      t
    )
  )
    return ['care', lines['social-05']];
  if (/^(i(?: am|.m) confused|i don.t understand|i don.t get it|我不懂|我没看懂)$/.test(t))
    return ['curious', lines['social-06']];
  if (/^(bye|goodbye|see you|have a (good|nice|great|wonderful) day|再见)$/.test(t))
    return ['farewell', pick('farewell')];
  if (/^(who are you|what is loba|are you stephen|are you steven|你是谁|你是本人吗)$/.test(t))
    return ['happy', lines['social-08']];
  return null;
}
export const featuredQuestions = [
  'How does VoltStore recover after a crash?',
  'What research questions interest you?'
].map(label => ({ label, question: label }));
