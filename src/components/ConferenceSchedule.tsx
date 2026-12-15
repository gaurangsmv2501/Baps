import React from 'react';
import { ConferenceEvent, Language } from '../types';
import { translations } from '../utils/translations';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';

interface ConferenceScheduleProps {
  events: ConferenceEvent[];
  language: Language;
}

export const ConferenceSchedule: React.FC<ConferenceScheduleProps> = ({ events, language }) => {
  const t = translations[language];

  return (
    <div className="w-full min-h-[calc(100vh-80px)] bg-stone-950 p-6 lg:p-10 text-stone-100">
      <div className="max-w-4xl mx-auto">
        
        <div className="mb-8 text-center sm:text-left">
          <div className="inline-flex items-center space-x-2 bg-amber-500/20 text-amber-300 px-3 py-1 rounded-full text-xs font-semibold mb-3 border border-amber-500/30">
            <Users className="w-3.5 h-3.5" />
            <span>International Scholars & Delegates Program</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-amber-100">
            Conference Daily Schedule
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            Day 1 Agenda: Spiritual Discourses, Heritage Tours, and Global Interfaith Symposiums at BAPS Sarangpur.
          </p>
        </div>

        <div className="space-y-4">
          {events.map((ev, index) => (
            <div
              key={ev.id}
              className="bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-xl hover:border-amber-500/40 transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-600/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold text-lg flex-shrink-0">
                  {index + 1}
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider bg-stone-800 text-amber-300 px-2.5 py-1 rounded-full">
                    {ev.category}
                  </span>
                  <h3 className="text-lg font-bold text-amber-100 font-serif mt-2">{ev.title}</h3>
                  <p className="text-xs text-stone-400 mt-1">{ev.description}</p>
                </div>
              </div>

              <div className="sm:text-right flex flex-col sm:items-end justify-center space-y-1.5 pt-3 sm:pt-0 border-t sm:border-t-0 border-stone-800 flex-shrink-0">
                <div className="flex items-center space-x-1.5 text-xs font-semibold text-amber-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{ev.time}</span>
                </div>
                <div className="flex items-center space-x-1.5 text-xs text-stone-400">
                  <MapPin className="w-3.5 h-3.5 text-stone-500" />
                  <span>{ev.location}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
