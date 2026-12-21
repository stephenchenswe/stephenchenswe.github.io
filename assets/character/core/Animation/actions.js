import { presentation } from './presentation.js';

export const choices = [
  ['idle', 'At rest with notes'],
  ['wave', 'Wave hello'],
  ['outline', 'Trace an idea'],
  ['compare', 'Weigh two options'],
  ['read', 'Consult notes'],
  ['invite', 'Invite a question'],
  ['acknowledge', 'Thank the visitor'],
  ['insight', 'A moment of insight'],
  ...Object.entries(presentation).map(([id, motion]) => [id, motion.label])
];
export const duration = {
  wave: 3.5,
  outline: 3.9,
  compare: 4.1,
  read: 3.85,
  invite: 3.65,
  acknowledge: 3.05,
  insight: 3.45,
  ...Object.fromEntries(Object.entries(presentation).map(([id, motion]) => [id, motion.seconds]))
};
export const quiet = Object.keys(duration).filter((id) => id !== 'wave');
export const inConversation = {
  welcome: 'wave',
  speaking: 'outline',
  gratitude: 'acknowledge',
  farewell: 'wave',
  happy: 'invite',
  curious: 'insight',
  thinking: 'read'
};
