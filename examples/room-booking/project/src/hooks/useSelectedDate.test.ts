import { beforeEach, describe, expect, it } from 'vitest';

import { readInitialDate } from './useSelectedDate';

const createStorage = () => {
  const items = new Map<string, string>();

  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
};

describe('readInitialDate', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'sessionStorage', { value: createStorage(), configurable: true });
  });

  it('저장한 날짜가 없으면 오늘을 돌려준다', () => {
    expect(readInitialDate('2026-03-10')).toBe('2026-03-10');
  });

  it('저장한 날짜가 지났으면 오늘을 돌려준다', () => {
    sessionStorage.setItem('room-booking:date', '2026-03-01');

    expect(readInitialDate('2026-03-10')).toBe('2026-03-10');
  });
});
