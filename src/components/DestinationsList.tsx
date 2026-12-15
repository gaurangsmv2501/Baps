import React, { useState } from 'react';
import { Destination, Language } from '../types';
import { translations } from '../utils/translations';
import { Search, Compass, Navigation, Clock, CheckCircle2, MapPin, Accessibility, ShieldCheck } from 'lucide-react';

interface DestinationsListProps {
  destinations: Destination[];
  onSelectDestination: (dest: Destination) => void;
  onStartNavigation: (dest: Destination) => void;
  language: Language;
}

export const DestinationsList: React.FC<DestinationsListProps> = ({
  destinations,
  onSelectDestination,
  onStartNavigation,
  language,
}) => {
  const t = translations[language];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: t.allCategories },
    { id: 'mandir', label: t.mandir },
    { id: 'accommodation', label: t.accommodation },
    { id: 'dining', label: t.dining },
    { id: 'exhibition', label: t.exhibition },
    { id: 'facilities', label: t.facilities },
    { id: 'parking', label: t.parking },
  ];

  const filtered = destinations.filter((dest) => {
    const matchesSearch =
      dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.gujaratiName.includes(searchQuery) ||
      dest.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || dest.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="w-full min-h-[calc(100vh-80px)] bg-stone-950 p-6 lg:p-10 text-stone-100">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Title */}
        <div className="mb-8 text-center sm:text-left flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-amber-100">
              BAPS Sarangpur Official Campus Directory
            </h1>
            <p className="text-sm text-stone-400 mt-1">
              Explore all 12 official campus destinations, shrines, and delegate facilities.
            </p>
          </div>
          
          {/* Search Bar */}
          <div className="mt-4 sm:mt-0 relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-stone-900 text-stone-100 pl-10 pr-4 py-2.5 rounded-2xl border border-stone-800 focus:outline-none focus:border-amber-500 text-sm shadow-lg"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-8">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20'
                  : 'bg-stone-900 text-stone-400 hover:text-white hover:bg-stone-800 border border-stone-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Destinations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((dest) => (
            <div
              key={dest.id}
              className="bg-stone-900/90 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl hover:border-amber-500/40 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-stone-950/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-amber-400 border border-stone-800">
                    {dest.category.toUpperCase()}
                  </div>
                  <div className="absolute top-3 right-3 flex items-center space-x-1">
                    {dest.verified && (
                      <span className="bg-emerald-950/80 text-emerald-400 px-2.5 py-1 rounded-full text-[10px] font-bold border border-emerald-800 flex items-center space-x-1">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Verified</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-bold text-amber-100 font-serif">{dest.name}</h3>
                  <p className="text-sm font-medium text-amber-400/80 mt-0.5">{dest.gujaratiName}</p>
                  <p className="text-xs text-stone-400 mt-2.5 line-clamp-3">{dest.description}</p>

                  <div className="mt-4 pt-4 border-t border-stone-800/80 flex items-center justify-between text-xs text-stone-400">
                    <div className="flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      <span>{dest.timings}</span>
                    </div>
                    <span className="text-emerald-400 font-medium">⏱ {dest.estimatedTimeFromGate}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 flex items-center space-x-3">
                <button
                  onClick={() => onSelectDestination(dest)}
                  className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-200 py-2.5 rounded-xl text-xs font-bold transition-all"
                >
                  View on Map
                </button>
                <button
                  onClick={() => onStartNavigation(dest)}
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 shadow-lg shadow-amber-600/20"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Navigate</span>
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
