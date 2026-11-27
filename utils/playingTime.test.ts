import { describe, expect, it } from 'vitest';
import { formatPlayingTime, parsePlayingTimeMinutes } from './playingTime';

describe('playing time', () => {
  it('formats numeric database seconds as minutes and seconds', () => {
    expect(formatPlayingTime(596)).toBe('9:56');
  });

  it('preserves already formatted time strings', () => {
    expect(formatPlayingTime('9:56')).toBe('9:56');
  });

  it('converts numeric seconds to decimal minutes for aggregates', () => {
    expect(parsePlayingTimeMinutes(596)).toBe(596 / 60);
  });

  it('parses formatted strings as minutes for aggregates', () => {
    expect(parsePlayingTimeMinutes('9:56')).toBe(9 + 56 / 60);
  });
});
