import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import { OnboardingHint, resetOnboardingHint } from '../ui/OnboardingHint';

describe('OnboardingHint', () => {
  beforeEach(() => localStorage.clear());

  test('skips the camera with Escape, except when the input method owns the key', () => {
    const states: boolean[] = [];
    render(<OnboardingHint onVisibilityChange={(visible) => states.push(visible)} />);
    fireEvent.keyDown(window, { key: 'Escape', isComposing: true });
    expect(screen.getByRole('dialog', { name: '欢迎' })).toBeTruthy();
    expect(states).toEqual([true]);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(states).toEqual([true, false]);
  });

  test('can be reset between fresh-player observations', () => {
    localStorage.setItem('dream-builder.onboarded.v2', '1');
    resetOnboardingHint();
    render(<OnboardingHint />);

    expect(screen.getByRole('dialog', { name: '欢迎' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '开始探索' })).toBe(document.activeElement);
    fireEvent.click(screen.getByRole('button', { name: '开始探索' }));
    expect(screen.queryByRole('dialog', { name: '欢迎' })).toBeNull();
    expect(localStorage.getItem('dream-builder.onboarded.v2')).toBe('1');
  });
});
