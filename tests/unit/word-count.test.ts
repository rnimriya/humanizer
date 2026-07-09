import { describe, it, expect } from 'vitest';
import { countWords } from '../../lib/utils';

describe('Word Count', () => {
  it('should accurately count words in a standard sentence', () => {
    expect(countWords('This is a simple sentence.')).toBe(5);
  });

  it('should handle multiple spaces and newlines', () => {
    expect(countWords('This   has \n multiple \t spaces.')).toBe(4);
  });

  it('should return 0 for empty string', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('   \n  ')).toBe(0);
  });
});
