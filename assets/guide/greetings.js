const messages = {
  welcome: [
    'Welcome. Thank you for taking the time to explore my research.',
    'Glad you stopped by. I’d be happy to walk you through my work.',
    'Welcome. If a design choice catches your eye, feel free to ask about it.',
    'Thanks for visiting. You can ask me about the experiments behind each project.',
  ],
  salutation: [
    'Hello. It’s a pleasure to share my work with you.',
    'Good to meet you. What would you like to explore first?',
    'Hello! I’m glad you’re here. Is there a project you’d like to discuss?',
  ],
  research: [
    'What happens to a write if the system crashes halfway through? Ask me about VoltStore.',
    'Curious about a result? Ask me how I tested it.',
    'You can ask me about the path from a logic gate to a running program.',
    'I’d welcome your perspective on the tradeoffs behind these designs.',
  ],
  thanks: [
    'You’re welcome. I appreciate the thoughtful questions.',
    'My pleasure. Thank you for taking a closer look at the work.',
    'You’re very welcome. I’m glad we had a chance to discuss it.',
  ],
  farewell: [
    'Thank you for your time. I hope the rest of your day goes well.',
    'I enjoyed the conversation. Thanks for exploring my work.',
    'Thanks for your questions. I’d be glad to pick this up again.',
  ],
};
const last = new Map();
export function pick(kind) {
  const choices = messages[kind].filter((s) => s !== last.get(kind));
  const next = choices[Math.floor(Math.random() * choices.length)] || messages[kind][0];
  last.set(kind, next);
  return next;
}
