import { describe, it, expect } from 'vitest';
import { chunkText, mergeChunks } from '../../lib/humanize/chunker';

describe('Chunker', () => {
  it('should not split text under the chunk size limit', () => {
    const text = 'This is a short text.';
    const chunks = chunkText(text);
    expect(chunks.length).toBe(1);
    expect(chunks[0].text).toBe(text);
  });

  it('should correctly merge single chunks back to original', () => {
    const original = 'This is the original text.';
    const chunks = [original];
    expect(mergeChunks(chunks)).toBe(original);
  });
});
