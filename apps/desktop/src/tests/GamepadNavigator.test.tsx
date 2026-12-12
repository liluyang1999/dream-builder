import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { INITIAL_GAME_PROGRESS } from '../game/gameProgress';
import type { GamepadLike } from '../game/playerInput';
import { GamepadNavigator } from '../interaction/GamepadNavigator';
import { useAppStore } from '../state/store';
import { GameMenu } from '../ui/GameMenu';

let poll: FrameRequestCallback | null;
let pressed: number[];

function tick(buttons: number[] = []) {
  pressed = buttons;
  act(() => poll?.(0));
}

beforeEach(() => {
  poll = null;
  pressed = [];
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    poll = callback;
    return 1;
  });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  const gamepadNavigator = Object.create(navigator) as Navigator;
  Object.defineProperty(gamepadNavigator, 'getGamepads', {
    value: (): GamepadLike[] => [
      {
        connected: true,
        axes: [0, 0],
        buttons: Array.from({ length: 16 }, (_, index) => ({
          pressed: pressed.includes(index),
          value: Number(pressed.includes(index)),
        })),
      },
    ],
  });
  vi.stubGlobal('navigator', gamepadNavigator);
  useAppStore.setState({
    sessionMode: 'playing',
    settingsOpen: false,
    creditsOpen: false,
    helpOpen: false,
    progress: INITIAL_GAME_PROGRESS,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('gamepad modal navigation', () => {
  test('opens and resumes the pause menu once per Menu press', () => {
    render(
      <>
        <GamepadNavigator />
        <GameMenu onNewGame={vi.fn()} onOpenHelp={vi.fn()} onQuit={vi.fn()} />
      </>,
    );
    tick([9]);
    expect(screen.getByRole('dialog').textContent).toContain('旅程暂停');
    tick([9]);
    expect(useAppStore.getState().sessionMode).toBe('paused');
    tick();
    tick([9]);
    expect(useAppStore.getState().sessionMode).toBe('playing');
  });

  test.each(['playing', 'paused'] as const)(
    'keeps an existing dialog in control while the session is %s',
    (sessionMode) => {
      useAppStore.setState({ sessionMode });
      const confirm = vi.fn();
      render(
        <>
          <GamepadNavigator />
          <div role="dialog" aria-modal="true">
            <button type="button" onClick={confirm}>
              对话框操作
            </button>
          </div>
        </>,
      );
      screen.getByRole('button').focus();
      tick([9, 0]);
      expect(useAppStore.getState().sessionMode).toBe(sessionMode);
      expect(confirm).not.toHaveBeenCalled();
      tick();
      tick([0]);
      expect(confirm).toHaveBeenCalledOnce();
    },
  );

  test('does not confirm a stale pause-menu action in the frame that resumes play', () => {
    useAppStore.setState({ sessionMode: 'paused' });
    const quit = vi.fn();
    render(
      <>
        <GamepadNavigator />
        <GameMenu onNewGame={vi.fn()} onOpenHelp={vi.fn()} onQuit={quit} />
      </>,
    );
    screen.getByRole('button', { name: '退出游戏' }).focus();
    tick([9, 0]);
    expect(useAppStore.getState().sessionMode).toBe('playing');
    expect(quit).not.toHaveBeenCalled();
  });

  test('keeps a new-game confirmation open when Menu and A arrive together', () => {
    useAppStore.setState({ sessionMode: 'paused' });
    const confirm = vi.fn();
    render(
      <>
        <GamepadNavigator />
        <div
          role="alertdialog"
          aria-modal="true"
          className="game-menu__panel game-menu__panel--confirm"
        >
          <button type="button" onClick={confirm}>
            开始新旅程
          </button>
        </div>
      </>,
    );
    screen.getByRole('button').focus();
    tick([9, 0]);
    expect(useAppStore.getState().sessionMode).toBe('paused');
    expect(confirm).not.toHaveBeenCalled();
    tick();
    tick([0]);
    expect(confirm).toHaveBeenCalledOnce();
  });
});
