import { QUESTIONS } from '../quiz-content';
import { formatSeconds, percent, splitQuestions, toBars } from '../quiz-stats';

describe('quiz stats', () => {
  test('formats times and shares', () => {
    expect(formatSeconds(4.25)).toBe('4.3s');
    expect(formatSeconds(59.4)).toBe('59s');
    expect(formatSeconds(119.7)).toBe('2m 0s');
    expect(formatSeconds(null)).toBe('–');
    expect(percent(1, 3)).toBe('33%');
    expect(percent(0, 0)).toBe('–');
  });

  test('bars are named and sorted biggest first', () => {
    expect(toBars({ a: 1, b: 3 }, (key) => key.toUpperCase())).toEqual([
      { label: 'B', value: 3 },
      { label: 'A', value: 1 },
    ]);
  });

  test('keeps old question wording apart from the live quiz', () => {
    const stats = (text: string) => ({ number: 1, text, answered: 1, median_seconds: 1, options: [] });
    const { current, retired } = splitQuestions([stats(QUESTIONS[0].text), stats('Old wording')]);
    expect(current.map((q) => q.text)).toEqual([QUESTIONS[0].text]);
    expect(retired.map((q) => q.text)).toEqual(['Old wording']);
  });
});
