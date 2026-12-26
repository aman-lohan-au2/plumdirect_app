import { CATEGORIES, URGENCY_QUESTION } from '../src/constants/categories';
import { REVIEW_MIN_TEXT, REVIEW_QUESTIONS } from '../src/constants/reviewQuestions';
import * as rules from '../../plumbdirect_backend/src/constants/rules';

jest.mock('lucide-react-native', () => new Proxy({}, { get: () => () => null }));

// The app and the API keep their own copies of these lists; they must agree.
describe('app constants match the backend rules', () => {
  test('categories', () => {
    expect(CATEGORIES.map((c) => c.id).sort()).toEqual(Object.keys(rules.CATEGORIES).sort());
    for (const c of CATEGORIES) expect(c.name).toBe(rules.CATEGORIES[c.id].name);
  });

  test('urgencies', () => {
    expect(URGENCY_QUESTION.options.map((o) => o.value)).toEqual([...rules.URGENCIES]);
  });

  test('review questions', () => {
    expect(REVIEW_QUESTIONS.map((q) => q.id)).toEqual([...rules.REVIEW_QUESTIONS]);
    expect(REVIEW_MIN_TEXT).toBe(rules.REVIEW_RULES.minTextLength);
  });
});
