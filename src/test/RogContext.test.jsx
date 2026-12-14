import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { RogProvider } from '../context/RogContext';
import { useRog } from '../context/useRog';

const wrapper = ({ children }) => <RogProvider>{children}</RogProvider>;

describe('RogContext state management', () => {
  it('throws a clear error when useRog is called outside RogProvider', () => {
    expect(() => renderHook(() => useRog())).toThrow('useRog must be used within a RogProvider');
  });

  it('handles gateway authentication with persistence and logout', () => {
    const { result } = renderHook(() => useRog(), { wrapper });
    expect(result.current.isAuthenticated).toBe(false);

    let res;
    act(() => {
      res = result.current.login('wrong', 'creds');
    });
    expect(res.success).toBe(false);
    expect(result.current.isAuthenticated).toBe(false);

    act(() => {
      res = result.current.login('Dracula', 'Game', false);
    });
    expect(res.success).toBe(true);
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.currentUser).toBe('Dracula');
    expect(sessionStorage.getItem('rog_auth_token')).toBe('dracula_authorized');

    act(() => {
      result.current.logout();
    });
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.currentUser).toBeNull();
  });

  it('toggles themes and updates document root classes', () => {
    const { result } = renderHook(() => useRog(), { wrapper });
    expect(result.current.theme).toBe('dark');

    act(() => {
      result.current.toggleTheme();
    });
    expect(result.current.theme).toBe('light');
    expect(document.documentElement.classList.contains('theme-light')).toBe(true);

    act(() => {
      result.current.toggleTheme();
    });
    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.classList.contains('theme-dark')).toBe(true);
  });

  it('supports adding, updating, favoriting, logging hours, deleting, and resetting games', () => {
    const { result } = renderHook(() => useRog(), { wrapper });
    const initialCount = result.current.games.length;

    act(() => {
      result.current.addGame({
        title: 'Doom Eternal',
        genre: 'FPS / Shooter',
        platform: 'Steam',
        hoursPlayed: 12.5,
        status: 'Playing',
        tags: 'FPS, Soundtrack'
      });
    });

    expect(result.current.games).toHaveLength(initialCount + 1);
    const added = result.current.games[0];
    expect(added.title).toBe('Doom Eternal');
    expect(added.tags).toEqual(['FPS', 'Soundtrack']);

    act(() => {
      result.current.updateGame(added.id, { status: 'Completed', rating: 5 });
      result.current.toggleFavorite(added.id);
      result.current.logHours(added.id, 1.5);
    });

    const updated = result.current.games.find((g) => g.id === added.id);
    expect(updated.status).toBe('Completed');
    expect(updated.isFavorite).toBe(true);
    expect(updated.hoursPlayed).toBe(14.0);

    act(() => {
      result.current.deleteGame(added.id);
    });
    expect(result.current.games).toHaveLength(initialCount);

    act(() => {
      result.current.importLibrary([{ id: 'custom-1', title: 'Custom Title', hoursPlayed: 1 }]);
    });
    expect(result.current.games).toHaveLength(1);

    act(() => {
      result.current.resetDefaults();
    });
    expect(result.current.games).toHaveLength(initialCount);
  });

  it('updates and resets system hardware specs', () => {
    const { result } = renderHook(() => useRog(), { wrapper });

    act(() => {
      result.current.updateSystemSpecs({
        modelName: 'ROG ZEPHYRUS G16',
        cpu: { model: 'Intel Core Ultra 9 185H' }
      });
    });
    expect(result.current.systemSpecs.modelName).toBe('ROG ZEPHYRUS G16');
    expect(result.current.systemSpecs.cpu.model).toBe('Intel Core Ultra 9 185H');

    act(() => {
      result.current.resetSystemSpecs();
    });
    expect(result.current.systemSpecs.modelName).toBe('ROG STRIX SCAR 16');
  });
});
