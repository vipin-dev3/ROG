import { describe, it, expect, beforeEach } from 'vitest';
import {
  setMuted,
  getMuted,
  playUiClick,
  playModeSwitchSound,
  playGameLaunchSound,
  playAuthSuccessSound,
  playAuthErrorSound
} from '../utils/soundEffects';

describe('Web Audio soundEffects synthesizer', () => {
  beforeEach(() => {
    setMuted(false);
  });

  it('toggles mute state via setMuted and getMuted', () => {
    expect(getMuted()).toBe(false);
    setMuted(true);
    expect(getMuted()).toBe(true);
    setMuted(false);
    expect(getMuted()).toBe(false);
  });

  it('invokes Web Audio synth helpers safely when unmuted and muted', () => {
    expect(() => {
      playUiClick();
      playModeSwitchSound('turbo');
      playModeSwitchSound('silent');
      playModeSwitchSound('performance');
      playGameLaunchSound();
      playAuthSuccessSound();
      playAuthErrorSound();
    }).not.toThrow();

    setMuted(true);
    expect(() => {
      playUiClick();
      playModeSwitchSound('turbo');
      playGameLaunchSound();
      playAuthSuccessSound();
      playAuthErrorSound();
    }).not.toThrow();
  });
});
