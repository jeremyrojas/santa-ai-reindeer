import { calculateResult } from '../scoring-system';

describe('All Reindeer Pattern Validation', () => {
  test('Pure A pattern should give DASHER', () => {
    const result = calculateResult({1:'A',2:'A',3:'A',4:'A',5:'A',6:'A',7:'A'});
    expect(result).toBe('DASHER');
  });

  test('Pure B pattern should give PRANCER', () => {
    const result = calculateResult({1:'B',2:'B',3:'B',4:'B',5:'B',6:'B',7:'B'});
    expect(result).toBe('PRANCER');
  });

  test('Pure C pattern should give DANCER', () => {
    const result = calculateResult({1:'C',2:'C',3:'C',4:'C',5:'C',6:'C',7:'C'});
    expect(result).toBe('DANCER');
  });

  test('Pure D pattern should give DONNER (BUG FIX VALIDATION)', () => {
    const result = calculateResult({1:'D',2:'D',3:'D',4:'D',5:'D',6:'D',7:'D'});
    expect(result).toBe('DONNER');
  });

  test('A+C pattern should give BLITZEN', () => {
    const result = calculateResult({1:'A',2:'C',3:'C',4:'A',5:'B',6:'A',7:'A'});
    expect(result).toBe('BLITZEN');
  });

  test('A+D pattern should give VIXEN', () => {
    const result = calculateResult({1:'A',2:'D',3:'A',4:'D',5:'A',6:'D',7:'A'});
    expect(result).toBe('VIXEN');
  });

  test('B+C pattern should give RUDOLPH', () => {
    const result = calculateResult({1:'B',2:'C',3:'B',4:'B',5:'B',6:'B',7:'B'});
    expect(result).toBe('RUDOLPH');
  });

  test('Early C + late A pattern should give CUPID', () => {
    const result = calculateResult({1:'C',2:'C',3:'C',4:'A',5:'C',6:'C',7:'C'});
    expect(result).toBe('CUPID');
  });

  test('Mixed pattern with Q5:A should give COMET', () => {
    const result = calculateResult({1:'C',2:'B',3:'D',4:'A',5:'A',6:'A',7:'B'});
    expect(result).toBe('COMET');
  });
});


