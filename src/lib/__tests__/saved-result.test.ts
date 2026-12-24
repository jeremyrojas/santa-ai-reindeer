import { isReindeerId, parseSavedResult, reindeerPath } from '../saved-result';

describe('saved result', () => {
  test('reads back a result and its runner-up', () => {
    expect(parseSavedResult('DONNER,DANCER')).toEqual({ result: 'DONNER', runnerUp: 'DANCER' });
  });

  test.each([null, '', 'DONNER', 'DONNER,SANTA', 'toString,DANCER'])('ignores %p', stored => {
    expect(parseSavedResult(stored)).toBeNull();
  });

  test('only accepts real reindeer', () => {
    expect(isReindeerId('RUDOLPH')).toBe(true);
    expect(isReindeerId('constructor')).toBe(false);
    expect(isReindeerId(undefined)).toBe(false);
  });

  test('keeps the address that people already shared', () => {
    expect(reindeerPath('DANCER')).toBe('/result/dancer');
  });
});
