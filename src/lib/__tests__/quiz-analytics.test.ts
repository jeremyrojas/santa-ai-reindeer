import { track } from '@vercel/analytics';
import { QUESTIONS } from '../quiz-content';
import { rankReindeer } from '../scoring-system';
import { buildQuizFinishedData, QUIZ_FINISHED_EVENT, trackQuizFinished } from '../quiz-analytics';

jest.mock('@vercel/analytics', () => ({ track: jest.fn() }));

const answers = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options[q.id % 4].id]));
const ranking = rankReindeer(answers);

describe('quiz analytics', () => {
  test('records the result, the runner-up and the text of every answer', () => {
    const data = buildQuizFinishedData(answers, ranking);
    expect(data.Result).toBe(ranking[0]);
    expect(data['Runner-up']).toBe(ranking[1]);
    QUESTIONS.forEach((q) => expect(data[`Q${q.id}`]).toBe(q.options[q.id % 4].text));
    expect(Object.keys(data)).toHaveLength(QUESTIONS.length + 2);
  });

  test('answers stay distinct and within the 255 character limit', () => {
    QUESTIONS.forEach((q) => {
      expect(new Set(q.options.map((o) => o.text)).size).toBe(q.options.length);
      q.options.forEach((o) => expect(o.text.length).toBeLessThanOrEqual(255));
    });
  });

  test('skips unknown answers', () => {
    expect(buildQuizFinishedData({ 1: 'Z' }, ranking)).not.toHaveProperty('Q1');
  });

  test('sends one event, and a tracking failure never reaches the quiz', () => {
    trackQuizFinished(answers, ranking);
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith(QUIZ_FINISHED_EVENT, buildQuizFinishedData(answers, ranking));
    (track as jest.Mock).mockImplementationOnce(() => { throw new Error('blocked'); });
    expect(() => trackQuizFinished(answers, ranking)).not.toThrow();
  });
});
