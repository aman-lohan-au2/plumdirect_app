/**
 * The review questions, each scored 1 to 10.
 *
 * Matches REVIEW_QUESTIONS in plumbdirect_backend/src/constants/rules.ts.
 * Change one, change both.
 */
export type ReviewQuestion = { id: string; title: string; prompt: string; low: string; high: string };

export const REVIEW_QUESTIONS: ReviewQuestion[] = [
  {
    id: 'quality',
    title: 'Quality of work',
    prompt: 'How happy are you with the finished job?',
    low: 'Poor',
    high: 'Excellent',
  },
  {
    id: 'reliability',
    title: 'Punctuality and reliability',
    prompt: 'Did they turn up and finish when they said they would?',
    low: 'Late or no-show',
    high: 'Spot on',
  },
  {
    id: 'tidiness',
    title: 'Tidiness and hygiene',
    prompt: 'Did they keep your home clean, cover floors and clear up after?',
    low: 'Left a mess',
    high: 'Spotless',
  },
  {
    id: 'professionalism',
    title: 'Behaviour and communication',
    prompt: 'Were they polite, respectful and clear about what they were doing?',
    low: 'Rude or unclear',
    high: 'Very professional',
  },
  {
    id: 'value',
    title: 'Value for money',
    prompt: 'Was the price fair, and did it match what you agreed?',
    low: 'Overcharged',
    high: 'Great value',
  },
];

/** Minimum length of the written part of a review. */
export const REVIEW_MIN_TEXT = 30;
