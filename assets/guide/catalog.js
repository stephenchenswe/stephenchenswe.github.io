import { research } from './research.js?v=777';
import { publications } from './publications.js?v=777';
import { personal } from './personal.js?v=777';

function record(entry, kind) {
  const authors = Array.isArray(entry.authors) ? entry.authors : [entry.authors].filter(Boolean);
  const details = [authors.join(', '), entry.venue, entry.year].filter(Boolean).join(' · ');
  const doi = String(entry.doi || '')
    .replace(/^https?:\/\/doi\.org\//i, '')
    .trim();
  const urls = [...(entry.urls || [])];
  if (/^10\.\d{4,9}\/\S+$/i.test(doi)) urls.push('https://doi.org/' + doi);
  return {
    ...entry,
    project: entry.project || (kind === 'paper' ? 'Publications' : 'Posts'),
    publication: true,
    kind,
    authors,
    details,
    doi,
    urls: [...new Set(urls)],
    keywords: [...(entry.keywords || []), ...authors, entry.year, entry.venue, doi, entry.series].filter(
      Boolean
    ),
    variants: [...new Set([...(entry.variants || []), ...(entry.aliases || [])])],
  };
}

const questions = [
  ...research.questions,
  ...publications.questions.map((entry) => record(entry, 'paper')),
  ...publications.posts.map((entry) => record(entry, 'post')),
];
const phrases = [...questions, ...personal].flatMap((item) => [
  ...new Set([item.title, ...(item.variants || [])]),
]);
window.PORTFOLIO_KNOWLEDGE = {
  meta: {
    ...research.meta,
    questions: questions.length + personal.length,
    personalQuestions: personal.length,
    questionVariants: phrases.length,
    distinctQuestionWording: new Set(phrases).size,
  },
  questions,
  personal,
};
