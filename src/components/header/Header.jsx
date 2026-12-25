import React, { useState, useEffect } from 'react';
import { 
  Minus, 
  Square, 
  X, 
  Volume2, 
  VolumeX, 
  Smartphone, 
  Palette,
  Layers,
  LogOut,
  Sun,
  Moon
} from 'lucide-react';
import { useRog } from '../../context/useRog';
import { playUiClick } from '../../utils/soundEffects';
import RogVLogo from '../common/RogVLogo';

export default function Header() {
  const { 
    currentModeConfig, 
    telemetry, 
    soundEnabled, 
    setSoundEnabled,
    setActiveTab,
    currentUser,
    logout,
    theme,
    toggleTheme
  } = useRog();

  const isLight = theme === 'light';
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSoundToggle = () => {
    playUiClick();
    setSoundEnabled(!soundEnabled);
  };

  return (
    <header
      className={`w-full ${isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#0a0a0c] border-[#1f1f2a]'} border-b select-none sticky top-0 z-40 transition-colors duration-200 pt-[env(safe-area-inset-top)]`}
    >
      {/* Top Title Bar with Safe-Area Horizontal Padding */}
      <div
        className={`flex items-center justify-between gap-2 px-2.5 sm:px-3 min-h-[48px] md:min-h-[44px] border-b ${isLight ? 'border-slate-100' : 'border-[#161620]'} text-xs`}
        style={{
          paddingLeft: 'calc(0.625rem + env(safe-area-inset-left))',
          paddingRight: 'calc(0.625rem + env(safe-area-inset-right))'
        }}
      >
        {/* Left: Armoury Crate Logo & Title */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 min-w-0">
          <div className="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center flex-shrink-0">
            <RogVLogo className="w-4 h-4 sm:w-5 sm:h-5" isLight={isLight} glow={true} />
          </div>
          <span className={`font-semibold tracking-normal sm:tracking-wider text-xs sm:text-[13px] font-sans whitespace-nowrap ${isLight ? 'text-gray-900 font-bold' : 'text-gray-200'}`}>
            Armoury Crate
          </span>
          <span className="font-mono text-[11px] hidden lg:inline text-gray-500 whitespace-nowrap">
            // GAMING VAULT v5.8.2
          </span>
        </div>

        {/* Center: Real-time Telemetry Strip (Desktop) */}
        <div className={`hidden lg:flex items-center space-x-4 xl:space-x-5 text-[11px] font-mono px-3 py-1 rounded border tabular-nums ${
          isLight ? 'bg-slate-50 border-slate-200 text-gray-700 shadow-sm' : 'bg-[#121218] border-[#1e1e28] text-gray-400'
        }`}>
          <div className="flex items-center space-x-1.5">
            <span className={isLight ? 'text-gray-500 font-bold' : 'text-gray-500'}>MODE:</span>
            <span 
              className="font-bold tracking-wider uppercase px-1.5 py-0.5 rounded text-[10px]"
              style={{ 
                color: currentModeConfig.accentColor,
                backgroundColor: isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255, 255, 255, 0.05)',
                boxShadow: `0 0 10px ${currentModeConfig.glowColor}`
              }}
            >
              {currentModeConfig.name}
            </span>
          </div>
          <div className={`w-[1px] h-3 ${isLight ? 'bg-slate-300' : 'bg-gray-800'}`} />
          <div className="flex items-center space-x-1.5">
            <span className="text-gray-500">CPU:</span>
            <span className={`font-medium ${isLight ? 'text-gray-900 font-bold' : 'text-white'}`}>{telemetry.cpuClock} MHz</span>
            <span className="text-rog-red font-bold">({telemetry.cpuUsage}%)</span>
          </div>
          <div className={`w-[1px] h-3 ${isLight ? 'bg-slate-300' : 'bg-gray-800'}`} />
          <div className="flex items-center space-x-1.5">
            <span className="text-gray-500">GPU:</span>
            <span className={`font-medium ${isLight ? 'text-gray-900 font-bold' : 'text-white'}`}>{telemetry.gpuTemp}°C</span>
            <span className={isLight ? 'text-gray-600' : 'text-gray-400'}>({telemetry.gpuTgp}W)</span>
          </div>
          <div className={`w-[1px] h-3 ${isLight ? 'bg-slate-300' : 'bg-gray-800'}`} />
          <div className={`flex items-center space-x-1.5 ${isLight ? 'text-gray-600' : 'text-gray-400'}`}>
            <span>SYS:</span>
            <span className={`font-bold ${isLight ? 'text-gray-900' : 'text-gray-300'}`}>{currentTime}</span>
          </div>
        </div>

        {/* Right: Armoury Utility Icons & Ergonomic Touch Targets */}
        <div className="flex items-center space-x-1 flex-shrink-0">
          {/* Aura Sync shortcut (hidden on small screens since bottom bar exposes Aura) */}
          <button
            onClick={() => { playUiClick(); setActiveTab('aura'); }}
            title="Aura Sync Lighting"
            className={`hidden md:inline-flex items-center justify-center min-h-[36px] min-w-[36px] p-1.5 rounded transition-colors ${
              isLight ? 'text-gray-600 hover:text-gray-900 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]'
            }`}
          >
            <Palette className="w-4 h-4 hover:text-rog-red" />
          </button>

          {/* Game Vault shortcut (hidden on small screens) */}
          <button
            onClick={() => { playUiClick(); setActiveTab('library'); }}
            title="Game Library Vault"
            className={`hidden md:inline-flex items-center justify-center min-h-[36px] min-w-[36px] relative p-1.5 rounded transition-colors ${
              isLight ? 'text-gray-600 hover:text-gray-900 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rog-red rounded-full ring-2 ring-white" />
          </button>

          {/* Sound FX Toggle */}
          <button
            onClick={handleSoundToggle}
            title={soundEnabled ? "Mute UI Sound Effects" : "Enable UI Sound Effects"}
            aria-label={soundEnabled ? "Mute UI Sound Effects" : "Enable UI Sound Effects"}
            className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] md:min-h-[36px] md:min-w-[36px] p-1.5 rounded-lg transition-colors ${
              isLight ? 'text-gray-600 hover:text-gray-900 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-rog-red" />
            ) : (
              <VolumeX className="w-4 h-4 text-gray-400" />
            )}
          </button>

          {/* Theme Toggle (Cyber Dark / Moonlight White) */}
          <button
            onClick={() => {
              playUiClick();
              toggleTheme();
            }}
            title={theme === 'light' ? "Switch to Cyber Dark Mode" : "Switch to Moonlight White Mode"}
            aria-label={theme === 'light' ? "Switch to Cyber Dark Mode" : "Switch to Moonlight White Mode"}
            className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] md:min-h-[36px] md:min-w-[36px] p-1.5 rounded-lg transition-colors ${
              isLight ? 'text-gray-600 hover:text-gray-900 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]'
            }`}
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-indigo-600 hover:text-indigo-800" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400 hover:text-amber-300" />
            )}
          </button>

          {/* ROG Mobile Link Icon (Desktop only) */}
          <button
            onClick={() => playUiClick()}
            title="Armoury Crate Mobile Connect"
            className={`hidden md:inline-flex items-center justify-center min-h-[36px] min-w-[36px] p-1.5 rounded transition-colors ${
              isLight ? 'text-gray-600 hover:text-gray-900 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]'
            }`}
          >
            <Smartphone className="w-4 h-4" />
          </button>

          {/* User Clearance & Logout */}
          <div className={`flex items-center space-x-1 pl-2 pr-0.5 rounded-lg border ml-0.5 ${
            isLight ? 'bg-slate-100 border-slate-300 text-gray-800' : 'bg-[#161622] border-[#232334] text-gray-300'
          }`}>
            <button
              onClick={() => {
                playUiClick();
                setActiveTab('profile');
              }}
              title="Open Dracula Profile"
              className="flex items-center space-x-1.5 min-h-[44px] md:min-h-[32px] pr-1 hover:text-[#00f0ff] transition-colors"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
              <span className="font-mono text-[11px] sm:text-[10px] font-bold tracking-wider max-w-[72px] sm:max-w-none truncate">
                {currentUser || 'DRACULA'}
              </span>
            </button>
            <button
              onClick={() => {
                playUiClick();
                logout();
              }}
              title="Logout (Return to Security Gateway)"
              aria-label="Logout"
              className={`min-h-[44px] min-w-[44px] md:min-h-[28px] md:min-w-[28px] inline-flex items-center justify-center hover:text-rog-red rounded-md transition-colors ${
                isLight ? 'text-gray-500 hover:bg-slate-200' : 'text-gray-400 hover:bg-[#20202e]'
              }`}
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className={`hidden md:block w-[1px] h-3.5 mx-1 ${isLight ? 'bg-slate-300' : 'bg-gray-800'}`} />

          {/* Window Controls (Desktop decorative chrome) */}
          <div className="hidden md:flex items-center">
            <button 
              onClick={() => playUiClick()}
              aria-label="Minimize window"
              className={`w-7 h-7 flex items-center justify-center transition-colors ${
                isLight ? 'text-gray-600 hover:text-gray-900 hover:bg-slate-200' : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]'
              }`}
            >
              <Minus className="w-3 h-3" />
            </button>
            <button 
              onClick={() => playUiClick()}
              aria-label="Maximize window"
              className={`w-7 h-7 flex items-center justify-center transition-colors ${
                isLight ? 'text-gray-600 hover:text-gray-900 hover:bg-slate-200' : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]'
              }`}
            >
              <Square className="w-2.5 h-2.5" />
            </button>
            <button 
              onClick={() => playUiClick()}
              aria-label="Close window"
              className={`w-7 h-7 flex items-center justify-center transition-colors ${
                isLight ? 'text-gray-600 hover:text-white hover:bg-rog-red' : 'text-gray-400 hover:text-white hover:bg-rog-red'
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Compact Mobile Telemetry Bar (visible < lg, horizontally scrollable if needed) */}
      <div className={`lg:hidden flex items-center justify-between gap-3 px-3 py-1.5 text-[11px] font-mono tabular-nums overflow-x-auto rog-scroll-x ${
        isLight ? 'bg-slate-50/90 text-gray-700' : 'bg-[#0e0e14]/95 text-gray-300'
      }`}>
        <div className="flex items-center space-x-1.5 shrink-0">
          <span className="text-gray-500">MODE:</span>
          <span className="font-bold uppercase" style={{ color: currentModeConfig.accentColor }}>
            {currentModeConfig.name}
          </span>
        </div>
        <div className="flex items-center space-x-1 shrink-0">
          <span className="text-gray-500">CPU:</span>
          <span className={`font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>{telemetry.cpuClock}MHz</span>
          <span className="text-rog-red font-bold">({telemetry.cpuUsage}%)</span>
        </div>
        <div className="flex items-center space-x-1 shrink-0">
          <span className="text-gray-500">GPU:</span>
          <span className={`font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>{telemetry.gpuTemp}°C</span>
          <span className="text-gray-500">({telemetry.gpuTgp}W)</span>
        </div>
      </div>
    </header>
  );
}
