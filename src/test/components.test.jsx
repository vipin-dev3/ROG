import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RogProvider } from '../context/RogContext';
import RogVLogo from '../components/common/RogVLogo';
import LibraryView from '../components/library/LibraryView';
import TelemetryView from '../components/telemetry/TelemetryView';
import SettingsView from '../components/settings/SettingsView';
import ProfileView from '../components/profile/ProfileView';
import AuraSyncView from '../components/aura/AuraSyncView';
import App from '../App';

function renderWithProvider(ui) {
  return render(<RogProvider>{ui}</RogProvider>);
}

describe('ROG Gaming Vault UI components', () => {
  beforeEach(() => {
    localStorage.setItem('rog_auth_token', 'dracula_authorized');
  });

  it('renders RogVLogo with light/dark contrast fills', () => {
    const { container, rerender } = render(<RogVLogo isLight={false} />);
    expect(container.querySelector('path[fill="#ffffff"]')).toBeInTheDocument();

    rerender(<RogVLogo isLight={true} />);
    expect(container.querySelector('path[fill="#0f172a"]')).toBeInTheDocument();
  });

  it('gates access on LoginPage and unlocks MainApp upon valid credentials', async () => {
    localStorage.removeItem('rog_auth_token');
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText(/ARMOURY GATEWAY/i)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/Enter identifier\.\.\./i), 'Dracula');
    await user.type(screen.getByPlaceholderText(/Enter passcode\.\.\./i), 'Wrong');
    await user.click(screen.getByRole('button', { name: /AUTHENTICATE & UNLOCK VAULT/i }));

    await waitFor(
      () => expect(screen.getByText(/ACCESS REJECTED/i)).toBeInTheDocument(),
      { timeout: 2000 }
    );

    const passInput = screen.getByPlaceholderText(/Enter passcode\.\.\./i);
    await user.clear(passInput);
    await user.type(passInput, 'Game');
    await user.click(screen.getByRole('button', { name: /AUTHENTICATE & UNLOCK VAULT/i }));

    await waitFor(
      () => expect(screen.getByText(/ROG STRIX SCAR 16/i)).toBeInTheDocument(),
      { timeout: 2000 }
    );
  });

  it('filters and searches games inside LibraryView', async () => {
    const user = userEvent.setup();
    renderWithProvider(<LibraryView />);

    expect(screen.getByText(/God of War/i)).toBeInTheDocument();
    expect(screen.getByText(/Cyberpunk 2077/i)).toBeInTheDocument();
    expect(screen.getByText(/Far Cry 5/i)).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Search vault by title, developer, or tag\.\.\./i);
    await user.type(searchInput, 'Cyberpunk');

    expect(screen.getByText(/Cyberpunk 2077/i)).toBeInTheDocument();
    expect(screen.queryByText(/God of War/i)).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.click(screen.getByRole('button', { name: /Recently Played/i }));

    expect(screen.getByText(/Cyberpunk 2077/i)).toBeInTheDocument();
    expect(screen.queryByText(/Far Cry 5/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/God of War/i)).not.toBeInTheDocument();
  });

  it('switches chart mode and pause state inside TelemetryView', () => {
    renderWithProvider(<TelemetryView />);

    expect(screen.getByText(/SYSTEM USAGE & HARDWARE TELEMETRY/i)).toBeInTheDocument();
    expect(screen.getByText(/POLLING AT 1000Hz/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /FREEZE/i }));
    expect(screen.getByText(/PAUSED/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Spectrum/i }));
    expect(screen.getByRole('button', { name: /Spectrum/i })).toHaveClass('bg-rog-red');
  });

  it('shows dynamic game count and toggles Moonlight White theme in SettingsView', () => {
    renderWithProvider(<SettingsView />);

    expect(screen.getByText(/across all 15 titles/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Moonlight White/i));
    expect(document.documentElement.classList.contains('theme-light')).toBe(true);
  });

  it('renders Digital Twin ProfileView and toggles district focus', () => {
    renderWithProvider(<ProfileView />);

    expect(screen.getByText(/DIGITAL TWIN MATRIX/i)).toBeInTheDocument();
    expect(screen.getByText('DRACULA')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^GPU$/i }));
    expect(screen.getAllByText(/GPU Generator Substation/i).length).toBeGreaterThanOrEqual(1);
  });

  it('changes Aura Sync lighting effect and palette color', () => {
    renderWithProvider(<AuraSyncView />);

    expect(screen.getByText(/AURA SYNC RGB LIGHTING CONTROL/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Strobing/i }));
    fireEvent.click(screen.getByText(/Cyber Cyan/i));

    expect(screen.getByText(/#00f0ff/i)).toBeInTheDocument();
  });

  it('navigates across authenticated App tabs and opens game modal & manual mode', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open Manual Mode modal from OperatingModeBar
    await user.click(screen.getByRole('button', { name: /Edit Manual Mode/i }));
    expect(screen.getByText(/MANUAL POWER & FAN TUNING/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Apply & Switch to Manual/i }));
    expect(screen.queryByText(/MANUAL POWER & FAN TUNING/i)).not.toBeInTheDocument();

    // Navigate to Game Vault via sidebar and open detail modal
    await user.click(screen.getByTitle('Game Vault'));
    expect(screen.getByText(/GAME LIBRARY \/\/ ROG VAULT/i)).toBeInTheDocument();

    await user.click(screen.getByText('God of War'));
    expect(screen.getByText(/ROG GAMING VAULT \/\/ TITLE SPECS/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Edit Info/i }));
    expect(screen.getByText(/EDITING GAME PROFILE \/\/ VAULT UPDATE/i)).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Cancel/i })[0]);
    expect(screen.getByText(/ROG GAMING VAULT \/\/ TITLE SPECS/i)).toBeInTheDocument();
  });
});
