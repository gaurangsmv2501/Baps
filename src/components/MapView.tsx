import React, { useState, useEffect, useRef } from 'react';
import { Destination, MapStyleType, RouteInfo, Language } from '../types';
import { translations } from '../utils/translations';
import { MapPin, Navigation, Search, Layers, Compass, Volume2, VolumeX, Eye, Footprints, RotateCcw, Crosshair, AlertCircle } from 'lucide-react';

interface MapViewProps {
  destinations: Destination[];
  selectedDestination: Destination | null;
  onSelectDestination: (dest: Destination) => void;
  routeInfo: RouteInfo | null;
  onStartNavigation: (dest: Destination) => void;
  onStopNavigation: () => void;
  isNavigating: boolean;
  language: Language;
  userLocation: { lat: number; lng: number };
  onUpdateUserLocation: (lat: number, lng: number) => void;
}

export const MapView: React.FC<MapViewProps> = ({
  destinations,
  selectedDestination,
  onSelectDestination,
  routeInfo,
  onStartNavigation,
  onStopNavigation,
  isNavigating,
  language,
  userLocation,
  onUpdateUserLocation,
}) => {
  const [mapStyle, setMapStyle] = useState<MapStyleType>('hybrid');
  const [searchQuery, setSearchQuery] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSimulatingGps, setIsSimulatingGps] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const t = translations[language];

  const filteredDestinations = destinations.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.gujaratiName.includes(searchQuery) ||
    d.category.includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.parentElement?.clientWidth || 800;
    canvas.height = canvas.parentElement?.clientHeight || 600;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Background style
    if (mapStyle === 'satellite' || mapStyle === 'hybrid') {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#1c2826');
      grad.addColorStop(0.5, '#2b3832');
      grad.addColorStop(1, '#18201c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.fillStyle = '#f3f4f6';
      ctx.fillRect(0, 0, width, height);
    }

    // Draw calibrated pedestrian paths if stored
    const savedPaths = localStorage.getItem('baps_sarangpur_paths');
    if (savedPaths) {
      try {
        const paths = JSON.parse(savedPaths);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 4;
        paths.forEach((p: { start: { lat: number; lng: number }; end: { lat: number; lng: number } }) => {
          const x1 = width * (0.2 + (p.start.lng - 71.5830) * 180);
          const y1 = height * (0.8 - (p.start.lat - 22.4565) * 180);
          const x2 = width * (0.2 + (p.end.lng - 71.5830) * 180);
          const y2 = height * (0.8 - (p.end.lat - 22.4565) * 180);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        });
      } catch (e) {}
    }

    // Draw User Pin
    const userX = width * (0.2 + (userLocation.lng - 71.5830) * 180);
    const userY = height * (0.8 - (userLocation.lat - 22.4565) * 180);
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(userX, userY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw Destination Pins
    destinations.forEach((dest) => {
      const x = width * (0.2 + (dest.lng - 71.5830) * 180);
      const y = height * (0.8 - (dest.lat - 22.4565) * 180);
      const isSelected = selectedDestination?.id === dest.id;

      ctx.fillStyle = isSelected ? '#ef4444' : (dest.verified ? '#10b981' : '#f59e0b');
      ctx.beginPath();
      ctx.arc(x, y, isSelected ? 12 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = mapStyle === 'roadmap' ? '#1e293b' : '#fef3c7';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(dest.name.split(' ')[0], x, y - 16);
    });

  }, [mapStyle, destinations, selectedDestination, userLocation]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (isSimulatingGps) {
      const newLat = 22.4565 + (canvas.height - clickY) / (canvas.height * 180);
      const newLng = 71.5830 + clickX / (canvas.width * 180);
      onUpdateUserLocation(newLat, newLng);
      setIsSimulatingGps(false);
      return;
    }

    destinations.forEach(dest => {
      const x = canvas.width * (0.2 + (dest.lng - 71.5830) * 180);
      const y = canvas.height * (0.8 - (dest.lat - 22.4565) * 180);
      const dist = Math.hypot(clickX - x, clickY - y);
      if (dist < 25) {
        onSelectDestination(dest);
      }
    });
  };

  return (
    <div className="relative w-full h-[calc(100vh-80px)] flex flex-col lg:flex-row overflow-hidden bg-stone-950">
      
      {/* Left Sidebar */}
      <div className="w-full lg:w-96 bg-stone-900 border-r border-stone-800 flex flex-col z-10 shadow-2xl">
        <div className="p-4 border-b border-stone-800">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-stone-800 text-stone-100 pl-10 pr-4 py-2.5 rounded-xl border border-stone-700 focus:outline-none focus:border-amber-500 text-sm"
            />
          </div>

          <div className="mt-3 flex items-center justify-between bg-stone-800/60 p-2.5 rounded-xl border border-stone-700/60">
            <div className="flex items-center space-x-2">
              <Crosshair className={`w-4 h-4 ${isSimulatingGps ? 'text-amber-400 animate-spin' : 'text-emerald-400'}`} />
              <span className="text-xs text-stone-200 font-medium">GPS Location Active</span>
            </div>
            <button
              onClick={() => setIsSimulatingGps(!isSimulatingGps)}
              className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-all ${
                isSimulatingGps ? 'bg-amber-600 text-white' : 'bg-stone-700 text-stone-300 hover:bg-stone-600'
              }`}
            >
              {isSimulatingGps ? 'Click map to place GPS' : 'Simulate GPS'}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredDestinations.map((dest) => {
            const isSelected = selectedDestination?.id === dest.id;
            return (
              <div
                key={dest.id}
                onClick={() => onSelectDestination(dest)}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-amber-500/10 border-amber-500 shadow-lg shadow-amber-500/5'
                    : 'bg-stone-800/60 border-stone-700/60 hover:bg-stone-800 hover:border-stone-600'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="w-16 h-16 rounded-xl object-cover border border-stone-700 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-amber-100 truncate">{dest.name}</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${dest.verified ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                        {dest.verified ? 'Verified' : 'Pending Route'}
                      </span>
                    </div>
                    <p className="text-xs text-stone-400 mt-1 line-clamp-2">{dest.description}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] text-stone-500 font-medium">{dest.timings}</span>
                      {isSelected && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            isNavigating ? onStopNavigation() : onStartNavigation(dest);
                          }}
                          className={`px-3 py-1 rounded-lg text-xs font-bold text-white shadow-md transition-all ${
                            isNavigating ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-600 hover:bg-amber-700'
                          }`}
                        >
                          {isNavigating ? 'Stop' : 'Navigate'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Map Area */}
      <div className="flex-1 relative flex flex-col">
        <div className="absolute top-4 right-4 z-20 flex items-center space-x-2 bg-stone-900/90 backdrop-blur-md p-1.5 rounded-2xl border border-stone-700 shadow-xl">
          <button
            onClick={() => setMapStyle('hybrid')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${mapStyle === 'hybrid' ? 'bg-amber-600 text-white' : 'text-stone-300'}`}
          >
            3D Hybrid
          </button>
          <button
            onClick={() => setMapStyle('satellite')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${mapStyle === 'satellite' ? 'bg-amber-600 text-white' : 'text-stone-300'}`}
          >
            Satellite
          </button>
          <button
            onClick={() => setMapStyle('roadmap')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${mapStyle === 'roadmap' ? 'bg-amber-600 text-white' : 'text-stone-300'}`}
          >
            Roadmap
          </button>
        </div>

        {isSimulatingGps && (
          <div className="absolute top-4 left-4 z-20 bg-amber-600 text-white px-4 py-2 rounded-xl shadow-xl text-xs font-bold animate-pulse">
            📍 Click anywhere on the map to place your simulated GPS location
          </div>
        )}

        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="w-full h-full cursor-crosshair"
        />

        {selectedDestination && (
          <div className="absolute bottom-6 left-6 right-6 lg:right-auto lg:w-[420px] bg-stone-900/95 backdrop-blur-xl border border-amber-500/30 rounded-3xl p-5 shadow-2xl z-20 text-stone-100">
            <div className="flex items-start space-x-4">
              <img
                src={selectedDestination.image}
                alt={selectedDestination.name}
                className="w-24 h-24 rounded-2xl object-cover border border-amber-500/30 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full">
                  {selectedDestination.category}
                </span>
                <h3 className="text-base font-bold text-amber-100 mt-1.5">{selectedDestination.name}</h3>
                <p className="text-xs text-stone-300 mt-1 line-clamp-2">{selectedDestination.description}</p>
                
                <div className="mt-3 flex items-center justify-between">
                  {selectedDestination.verified && routeInfo ? (
                    <span className="text-xs font-semibold text-emerald-400">⏱ {Math.round(routeInfo.durationSeconds / 60)} mins walk ({routeInfo.distanceMeters}m)</span>
                  ) : (
                    <div className="flex items-center space-x-1 text-xs text-amber-400 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Campus route configuration pending.</span>
                    </div>
                  )}

                  <button
                    onClick={() => isNavigating ? onStopNavigation() : onStartNavigation(selectedDestination)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold text-white shadow-lg transition-all flex items-center space-x-1.5 ${
                      isNavigating ? 'bg-red-600 hover:bg-red-700' : 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700'
                    }`}
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{isNavigating ? 'Stop Nav' : 'Navigate'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
