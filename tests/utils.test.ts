import { describe, expect, it } from 'vitest';
import { compact, formatBytes, formatPrice, isHttpUrl, randomKey, whatsappLink } from '@/utils/format';

describe('format utils', () => {
  it('formatPrice', () => {
    expect(formatPrice(99)).toBe('$99');
    expect(formatPrice(99.5)).toBe('$99.50');
  });
  it('formatBytes', () => {
    expect(formatBytes(500)).toBe('500 B');
    expect(formatBytes(2048)).toBe('2 KB');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.0 MB');
  });
  it('whatsappLink strips non-digits', () => expect(whatsappLink('+92 300-1234567')).toBe('https://wa.me/923001234567'));
  it('isHttpUrl rejects dangerous schemes', () => {
    expect(isHttpUrl('https://a.com')).toBe(true);
    expect(isHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpUrl('not a url')).toBe(false);
  });
  it('compact drops empty values but keeps false and 0', () => expect(compact({ a: '', b: undefined, c: false, d: 0, e: 'x' })).toEqual({ c: false, d: 0, e: 'x' }));
  it('randomKey is long and unique', () => {
    expect(randomKey()).toHaveLength(36);
    expect(randomKey()).not.toBe(randomKey());
  });
});
