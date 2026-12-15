import React from 'react';
import { Language } from '../types';
import { translations } from '../utils/translations';
import { AlertTriangle, Phone, ShieldAlert, X, HeartPulse } from 'lucide-react';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ isOpen, onClose, language }) => {
  if (!isOpen) return null;
  const t = translations[language];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-stone-900 border border-red-500/40 rounded-3xl max-w-md w-full p-6 shadow-2xl text-stone-100 relative">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-white p-2 rounded-xl bg-stone-800"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400">
            <AlertTriangle className="w-6 h-6 animate-bounce" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-red-400 font-serif">{t.emergencyTitle}</h2>
            <p className="text-xs text-stone-400">BAPS Sarangpur Mandir Security & Medical Desk</p>
          </div>
        </div>

        <p className="text-xs text-stone-300 leading-relaxed mb-6">
          {t.emergencyDesc}
        </p>

        <div className="space-y-3">
          <a
            href="tel:+912849242222"
            className="w-full bg-red-600 hover:bg-red-700 text-white p-3.5 rounded-2xl flex items-center justify-center space-x-2 font-bold text-sm shadow-lg shadow-red-600/20 transition-all"
          >
            <HeartPulse className="w-4 h-4" />
            <span>{t.callMedic} (+91 2849 242222)</span>
          </a>

          <a
            href="tel:+912849242223"
            className="w-full bg-stone-800 hover:bg-stone-700 text-stone-200 p-3.5 rounded-2xl flex items-center justify-center space-x-2 font-bold text-sm border border-stone-700 transition-all"
          >
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span>{t.callSecurity}</span>
          </a>
        </div>

      </div>
    </div>
  );
};
