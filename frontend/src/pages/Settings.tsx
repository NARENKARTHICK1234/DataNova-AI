import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Settings as SettingsIcon, Sun, Moon, Sliders, Check, RotateCcw } from 'lucide-react';

export const Settings: React.FC = () => {
  const {
    theme,
    setTheme,
    accentColor,
    setAccentColor,
    glassLevel,
    setGlassLevel,
    animationsEnabled,
    setAnimationsEnabled
  } = useTheme();

  const colorSwatches = [
    { name: 'Electric Purple', color: '#7C3AED' },
    { name: 'Neon Cyan', color: '#22D3EE' },
    { name: 'Magenta Glow', color: '#D946EF' },
    { name: 'Cobalt Blue', color: '#2563EB' },
    { name: 'Emerald', color: '#10B981' },
    { name: 'Amber', color: '#F59E0B' }
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Platform Settings & Preferences</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Configure visual themes, glassmorphism transparency, and default data preprocessing parameters.
          </p>
        </div>
      </div>

      {/* Theme & Display Preferences */}
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 space-y-6">
        <h3 className="text-base font-bold font-display text-white">UI / UX Appearance</h3>

        {/* Theme mode */}
        <div>
          <label className="text-xs text-[#94A3B8] block mb-2">Display Theme</label>
          <div className="flex gap-4">
            <button
              onClick={() => setTheme('dark')}
              className={`flex-1 py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold transition-all ${
                theme === 'dark'
                  ? 'bg-[#7C3AED]/20 border-[#7C3AED] text-white'
                  : 'bg-[#0B1020] border-[#1E2642] text-[#94A3B8]'
              }`}
            >
              <Moon size={16} />
              <span>Cinematic Dark (Default)</span>
            </button>
            <button
              onClick={() => setTheme('light')}
              className={`flex-1 py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold transition-all ${
                theme === 'light'
                  ? 'bg-[#22D3EE]/20 border-[#22D3EE] text-white'
                  : 'bg-[#0B1020] border-[#1E2642] text-[#94A3B8]'
              }`}
            >
              <Sun size={16} />
              <span>Enterprise Light</span>
            </button>
          </div>
        </div>

        {/* Accent Color */}
        <div>
          <label className="text-xs text-[#94A3B8] block mb-2">Brand Accent Glow</label>
          <div className="flex flex-wrap gap-3">
            {colorSwatches.map((swatch) => (
              <button
                key={swatch.color}
                onClick={() => setAccentColor(swatch.color)}
                className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-transform hover:scale-110"
                style={{ backgroundColor: swatch.color }}
                title={swatch.name}
              >
                {accentColor === swatch.color && <Check size={18} className="text-white drop-shadow" />}
              </button>
            ))}
          </div>
        </div>

        {/* Glass Effect Level */}
        <div>
          <label className="text-xs text-[#94A3B8] block mb-2">Glassmorphism Intensity</label>
          <div className="flex gap-3">
            {(['subtle', 'regular', 'prominent'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setGlassLevel(lvl)}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider border transition-all ${
                  glassLevel === lvl
                    ? 'bg-[#7C3AED]/20 border-[#7C3AED] text-white'
                    : 'bg-[#0B1020] border-[#1E2642] text-[#94A3B8]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
