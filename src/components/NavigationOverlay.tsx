import React, { useEffect } from 'react';
import { RouteInfo, Language } from '../types';
import { translations } from '../utils/translations';
import { Navigation, Footprints, Clock, X, Volume2, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface NavigationOverlayProps {
  routeInfo: RouteInfo;
  onStopNavigation: () => void;
  language: Language;
}

export const NavigationOverlay: React.FC<NavigationOverlayProps> = ({
  routeInfo,
  onStopNavigation,
  language,
}) => {
  const t = translations[language];
  const dest = routeInfo.destination;

  // Trigger confetti on arrival simulation or when close
  useEffect(() => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.8 },
    });
  }, []);

  return (
    <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-xl px-4 animate-slide-down">
      <div className="bg-stone-950/95 backdrop-blur-2xl border-2 border-amber-500/50 rounded-3xl p-5 shadow-2xl text-stone-100 flex items-center justify-between">
        
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center shadow-lg border border-amber-300 flex-shrink-0 animate-pulse">
            <Footprints className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] uppercase font-bold tracking-wider bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">
                Live Walking Navigation
              </span>
              <span className="text-xs text-emerald-400 font-bold">● GPS Active</span>
            </div>
            <h3 className="text-base font-bold text-amber-100 mt-1">To: {dest.name}</h3>
            <div className="flex items-center space-x-4 mt-1 text-xs text-stone-300">
              <span className="font-semibold text-amber-400">📍 180 meters (~2 mins)</span>
              <span>•</span>
              <span className="text-stone-300">Head straight towards central Marble Mandir</span>
            </div>
          </div>
        </div>

        <button
          onClick={onStopNavigation}
          className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-2xl transition-all shadow-lg hover:shadow-red-600/30 flex-shrink-0"
          title="Stop Navigation"
        >
          <X className="w-5 h-5" />
        </button>

      </div>
    </div>
  );
};
