import { QUESTIONS } from '../quiz-content';
import { buildAnswerData, getDevice, getSource, trackQuizStarted } from '../quiz-analytics';

describe('quiz analytics', () => {
  test('every answer is saved with its full wording and reindeer', () => {
    QUESTIONS.forEach((q, i) =>
      q.options.forEach((o) => {
        expect(buildAnswerData(q.id, o.id)).toEqual({
          question_number: i + 1,
          question_text: q.text,
          answer_letter: o.id,
          answer_text: o.text,
          answer_reindeer: o.primary,
        });
      })
    );
  });

  test('wording fits the 300 characters the database keeps', () => {
    QUESTIONS.forEach((q) => {
      [q.text, ...q.options.map((o) => o.text)].forEach((text) => expect(text.length).toBeLessThanOrEqual(300));
    });
  });

  test('ignores answers that are not on the quiz', () => {
    expect(buildAnswerData(1, 'Z')).toBeNull();
    expect(buildAnswerData(99, 'A')).toBeNull();
  });

  test('tells phones, tablets and computers apart', () => {
    expect(getDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 20_0 like Mac OS X) Mobile/15E148', 5)).toBe('phone');
    expect(getDevice('Mozilla/5.0 (Linux; Android 16; Pixel 10) Chrome/140 Mobile Safari', 5)).toBe('phone');
    expect(getDevice('Mozilla/5.0 (Linux; Android 16; SM-X900) Chrome/140 Safari', 5)).toBe('tablet');
    expect(getDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe('tablet');
    expect(getDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe('computer');
    expect(getDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 10)).toBe('computer');
  });

  test('keeps only the name of the referring site', () => {
    expect(getSource('https://www.reddit.com/r/x?user=me', 'www.aireindeerquiz.com')).toBe('reddit.com');
    expect(getSource('https://www.aireindeerquiz.com/reindeer', 'www.aireindeerquiz.com')).toBe('this site');
    expect(getSource('', 'www.aireindeerquiz.com')).toBe('direct');
  });

  test('a browser that blocks tracking never breaks the quiz', () => {
    // No navigator.sendBeacon exists in this test environment
    expect(() => trackQuizStarted()).not.toThrow();
  });
});
