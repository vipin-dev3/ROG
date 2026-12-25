import React, { useState } from 'react';
import { 
  Home, 
  Gamepad2, 
  Cpu, 
  Palette, 
  Settings, 
  Menu, 
  User
} from 'lucide-react';
import { useRog } from '../../context/useRog';
import { playUiClick } from '../../utils/soundEffects';

export default function Sidebar() {
  const { activeTab, setActiveTab, games, theme } = useRog();
  const isLight = theme === 'light';
  const [isExpanded, setIsExpanded] = useState(false);

  const navItems = [
    {
      id: 'home',
      label: 'Home Dashboard',
      shortLabel: 'Home',
      icon: Home,
      badge: null
    },
    {
      id: 'library',
      label: 'Game Vault',
      shortLabel: 'Vault',
      icon: Gamepad2,
      badge: games.length.toString()
    },
    {
      id: 'telemetry',
      label: 'System Telemetry',
      shortLabel: 'Stats',
      icon: Cpu,
      badge: 'LIVE'
    },
    {
      id: 'aura',
      label: 'Aura Sync Lighting',
      shortLabel: 'Aura',
      icon: Palette,
      badge: null
    },
    {
      id: 'settings',
      label: 'System Settings',
      shortLabel: 'Config',
      icon: Settings,
      badge: null,
      hasDot: true
    },
    {
      id: 'profile',
      label: 'Dracula Profile',
      shortLabel: 'Twin',
      icon: User,
      badge: 'MATRIX'
    }
  ];

  const handleNavClick = (id) => {
    playUiClick();
    setActiveTab(id);
  };

  return (
    <>
      {/* Desktop & Tablet Collapsible Rail */}
      <aside 
        className={`hidden md:flex border-r flex-col justify-between transition-all duration-300 z-30 select-none flex-shrink-0 ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#0d0d12] border-[#1e1e28]'
        } ${
          isExpanded ? 'w-56' : 'w-16'
        }`}
      >
        {/* Top Menu Toggle */}
        <div>
          <div className={`h-12 flex items-center justify-center border-b ${isLight ? 'border-slate-100' : 'border-[#181822]'}`}>
            <button
              onClick={() => {
                playUiClick();
                setIsExpanded(!isExpanded);
              }}
              title={isExpanded ? "Collapse Sidebar" : "Expand Sidebar"}
              className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded transition-colors ${
                isLight ? 'text-gray-500 hover:text-gray-900 hover:bg-slate-100' : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]'
              }`}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav aria-label="Primary navigation" className="py-2 space-y-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  title={item.label}
                  className={`relative w-full flex items-center transition-all duration-200 group ${
                    isExpanded ? 'px-3.5 py-2.5 min-h-[44px] space-x-3 text-left' : 'min-h-[48px] justify-center'
                  } ${
                    isActive
                      ? 'bg-rog-red text-white shadow-[0_0_15px_rgba(255,0,51,0.5)]'
                      : (isLight 
                          ? 'text-gray-600 hover:text-gray-900 hover:bg-slate-100' 
                          : 'text-gray-400 hover:text-gray-200 hover:bg-[#151520]')
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-0 bottom-0 w-1 bg-white" />
                  )}

                  <div className="relative flex items-center justify-center">
                    <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'scale-110 text-white' : 'group-hover:scale-105'}`} />
                    {item.hasDot && !isActive && (
                      <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 bg-rog-red rounded-full ring-2 ${isLight ? 'ring-white' : 'ring-[#0d0d12]'}`} />
                    )}
                  </div>

                  {isExpanded && (
                    <div className="flex items-center justify-between flex-1 overflow-hidden">
                      <span className="text-sm font-semibold tracking-wide truncate">
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                          isActive 
                            ? 'bg-black/30 text-white' 
                            : (isLight ? 'bg-slate-200 text-gray-800' : 'bg-[#222230] text-gray-300')
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Footer Info in Sidebar */}
        <div className={`p-2 border-t space-y-2 ${isLight ? 'border-slate-100' : 'border-[#181822]'}`}>
          <div className="flex items-center justify-center">
            <button 
              onClick={() => {
                playUiClick();
                setActiveTab('profile');
              }}
              aria-label="Open Dracula Profile"
              className={`rounded border flex items-center justify-center transition-all min-h-[44px] ${
                isExpanded ? 'w-full py-2 px-3 space-x-2.5 justify-start' : 'w-11'
              } ${
                activeTab === 'profile'
                  ? 'bg-rog-red text-white border-rog-red shadow-[0_0_12px_rgba(255,0,51,0.5)]'
                  : (isLight 
                      ? 'bg-slate-100 border-slate-200 text-gray-700 hover:text-gray-900 hover:bg-slate-200' 
                      : 'bg-[#181824] border-gray-700 text-gray-300 hover:text-white hover:border-gray-500')
              }`}
            >
              <User className="w-4 h-4 flex-shrink-0" />
              {isExpanded && (
                <span className="text-xs font-semibold tracking-wide truncate">
                  Dracula Profile
                </span>
              )}
            </button>
          </div>

          {isExpanded && (
            <div className={`pt-2 text-[10px] font-mono text-center tracking-widest border-t ${
              isLight ? 'border-slate-100 text-gray-400' : 'border-[#1a1a24] text-gray-500'
            }`}>
              REPUBLIC OF GAMERS
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Thumb-First Bottom Navigation Bar (< md) */}
      <nav
        aria-label="Mobile navigation"
        className={`md:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-lg select-none ${
          isLight ? 'bg-white/95 border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.08)]' : 'bg-[#0b0b10]/95 border-[#1e1e2c] shadow-[0_-6px_25px_rgba(0,0,0,0.7)]'
        }`}
        style={{
          paddingBottom: 'env(safe-area-inset-bottom)',
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)'
        }}
      >
        <div className="grid grid-cols-6 items-stretch">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={`mobile-${item.id}`}
                onClick={() => handleNavClick(item.id)}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center min-h-[54px] min-w-[44px] py-1.5 px-1 transition-colors ${
                  isActive
                    ? 'text-rog-red font-bold'
                    : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-gray-400 hover:text-white')
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 inset-x-2 h-[2.5px] rounded-b-full bg-rog-red shadow-[0_0_8px_rgba(255,0,51,0.85)]" />
                )}
                <div className="relative">
                  <Icon className={`w-5 h-5 ${isActive ? 'scale-105' : ''}`} />
                  {item.id === 'library' && (
                    <span className={`absolute -top-1 -right-2 text-[9px] font-mono px-1 rounded-full leading-tight ${
                      isActive ? 'bg-rog-red text-white' : (isLight ? 'bg-slate-200 text-slate-800' : 'bg-[#222232] text-gray-300')
                    }`}>
                      {games.length}
                    </span>
                  )}
                </div>
                <span className="text-[10px] leading-tight mt-0.5 truncate max-w-full">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
