import React from 'react';
import { ViewMode, Language } from '../types';
import { translations } from '../utils/translations';
import { MapPin, Box, Compass, Calendar, Sliders, AlertTriangle, Globe, Sun } from 'lucide-react';

interface NavbarProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenEmergency: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onViewChange,
  language,
  onLanguageChange,
  onOpenEmergency,
}) => {
  const t = translations[language];

  return (
    <header className="bg-stone-900 text-amber-50 shadow-xl border-b border-amber-500/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onViewChange('map')}>
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center shadow-lg border-2 border-amber-300">
              <Compass className="w-7 h-7 text-white animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-amber-100 font-serif">
                  {t.appName}
                </h1>
                <span className="hidden md:inline-block px-2 py-0.5 text-xs font-semibold bg-amber-500/20 text-amber-300 rounded-full border border-amber-500/40">
                  Global Delegates Edition
                </span>
              </div>
              <p className="text-xs text-amber-300/80 font-medium">{t.tagline}</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden lg:flex items-center space-x-1 bg-stone-800/80 p-1.5 rounded-2xl border border-stone-700">
            <button
              onClick={() => onViewChange('map')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                currentView === 'map'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-stone-300 hover:text-white hover:bg-stone-700/50'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>{t.navigate}</span>
            </button>

            <button
              onClick={() => onViewChange('3d')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                currentView === '3d'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-stone-300 hover:text-white hover:bg-stone-700/50'
              }`}
            >
              <Box className="w-4 h-4" />
              <span>{t.map3d}</span>
            </button>

            <button
              onClick={() => onViewChange('destinations')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                currentView === 'destinations'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-stone-300 hover:text-white hover:bg-stone-700/50'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>{t.destinations}</span>
            </button>

            <button
              onClick={() => onViewChange('schedule')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                currentView === 'schedule'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-stone-300 hover:text-white hover:bg-stone-700/50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>{t.schedule}</span>
            </button>

            <button
              onClick={() => onViewChange('calibration')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                currentView === 'calibration'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-stone-300 hover:text-white hover:bg-stone-700/50'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>{t.calibration}</span>
            </button>
          </nav>

          {/* Right Utilities (Weather, Language, Emergency) */}
          <div className="flex items-center space-x-3">
            
            {/* Weather Widget */}
            <div className="hidden sm:flex items-center space-x-1.5 bg-stone-800 px-3 py-1.5 rounded-xl border border-stone-700 text-xs text-amber-200">
              <Sun className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>Sarangpur 32°C</span>
            </div>

            {/* Language Selector */}
            <div className="relative flex items-center bg-stone-800 rounded-xl border border-stone-700 px-2 py-1">
              <Globe className="w-4 h-4 text-amber-400 mr-1.5" />
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as Language)}
                aria-label="Select Language"
                className="bg-transparent text-xs font-medium text-amber-100 focus:outline-none cursor-pointer"
              >
                <option value="en" className="bg-stone-900 text-white">English</option>
                <option value="gu" className="bg-stone-900 text-white">ગુજરાતી</option>
                <option value="hi" className="bg-stone-900 text-white">हिन्दी</option>
              </select>
            </div>

            {/* Emergency SOS Button */}
            <button
              onClick={onOpenEmergency}
              className="flex items-center space-x-1.5 bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-lg hover:shadow-red-600/30 animate-bounce-short"
            >
              <AlertTriangle className="w-4 h-4" />
              <span className="hidden sm:inline">SOS</span>
            </button>

          </div>

        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="lg:hidden flex items-center justify-around bg-stone-900 border-t border-stone-800 py-2.5 px-1">
        <button
          onClick={() => onViewChange('map')}
          className={`flex flex-col items-center space-y-1 text-xs ${currentView === 'map' ? 'text-amber-400 font-bold' : 'text-stone-400'}`}
        >
          <MapPin className="w-5 h-5" />
          <span>{t.navigate}</span>
        </button>
        <button
          onClick={() => onViewChange('3d')}
          className={`flex flex-col items-center space-y-1 text-xs ${currentView === '3d' ? 'text-amber-400 font-bold' : 'text-stone-400'}`}
        >
          <Box className="w-5 h-5" />
          <span>{t.map3d}</span>
        </button>
        <button
          onClick={() => onViewChange('destinations')}
          className={`flex flex-col items-center space-y-1 text-xs ${currentView === 'destinations' ? 'text-amber-400 font-bold' : 'text-stone-400'}`}
        >
          <Compass className="w-5 h-5" />
          <span>{t.destinations}</span>
        </button>
        <button
          onClick={() => onViewChange('schedule')}
          className={`flex flex-col items-center space-y-1 text-xs ${currentView === 'schedule' ? 'text-amber-400 font-bold' : 'text-stone-400'}`}
        >
          <Calendar className="w-5 h-5" />
          <span>{t.schedule}</span>
        </button>
        <button
          onClick={() => onViewChange('calibration')}
          className={`flex flex-col items-center space-y-1 text-xs ${currentView === 'calibration' ? 'text-amber-400 font-bold' : 'text-stone-400'}`}
        >
          <Sliders className="w-5 h-5" />
          <span>{t.calibration}</span>
        </button>
      </div>
    </header>
  );
};
