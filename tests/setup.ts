import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => cleanup());

Element.prototype.scrollIntoView = vi.fn();
class IO {
  observe() {}
  unobserve() {}
  disconnect() {}
}
// @ts-expect-error jsdom lacks IntersectionObserver
globalThis.IntersectionObserver = IO;
