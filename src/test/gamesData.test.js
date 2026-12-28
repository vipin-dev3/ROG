import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  INITIAL_GAMES,
  EMPTY_PLACEHOLDER_SLOTS,
  OPERATING_MODES,
  ROG_SYSTEM_SPECS,
  CONNECTED_DEVICES,
  AURA_EFFECTS
} from '../data/gamesData';

describe('gamesData catalog integrity', () => {
  it('contains 15 unique initialized games with valid ratings and local covers', () => {
    expect(INITIAL_GAMES).toHaveLength(15);

    const ids = new Set(INITIAL_GAMES.map((g) => g.id));
    expect(ids.size).toBe(INITIAL_GAMES.length);

    for (const game of INITIAL_GAMES) {
      expect(game.title).toBeTruthy();
      expect(game.rating).toBeGreaterThanOrEqual(1);
      expect(game.rating).toBeLessThanOrEqual(5);
      expect(game.hoursPlayed).toBeGreaterThanOrEqual(0);
      expect(['Playing', 'Completed', 'Wishlist', 'Backlog']).toContain(game.status);

      const relPath = game.coverImage.replace(/^\.\//, '');
      const fullPath = path.resolve(process.cwd(), 'public', relPath);
      expect(fs.existsSync(fullPath)).toBe(true);

      if (game.id === 'game-cyberpunk2077') {
        expect(game.status).toBe('Playing');
        expect(game.hoursPlayed).toBe(1.0);
      } else {
        expect(game.status).toBe('Completed');
        expect(game.rating).toBe(5);
        expect(game.completionPercentage).toBe(100);
      }
    }
  });

  it('defines 5 operating modes with required telemetry baselines', () => {
    expect(OPERATING_MODES.map((m) => m.id)).toEqual([
      'windows',
      'silent',
      'performance',
      'turbo',
      'manual'
    ]);

    for (const mode of OPERATING_MODES) {
      expect(mode.cpuClockMhz).toBeGreaterThan(0);
      expect(mode.tgpWatts).toBeGreaterThan(0);
      expect(mode.accentColor).toMatch(/^#/);
    }
  });

  it('exports system specs, devices, aura effects, and unallocated vault slots', () => {
    expect(ROG_SYSTEM_SPECS.modelName).toBe('ROG STRIX SCAR 16');
    expect(CONNECTED_DEVICES).toHaveLength(4);
    expect(AURA_EFFECTS.length).toBeGreaterThanOrEqual(5);
    expect(EMPTY_PLACEHOLDER_SLOTS).toHaveLength(3);
  });
});
