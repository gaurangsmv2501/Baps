import React, { useState } from 'react';
import { Destination, Language } from '../types';
import { translations } from '../utils/translations';
import { Sliders, Save, Download, CheckCircle2, MapPin, Plus, Trash2, Eye, ShieldCheck } from 'lucide-react';

interface MapCalibrationProps {
  destinations: Destination[];
  onUpdateDestinations: (newDestinations: Destination[]) => void;
  language: Language;
}

export const MapCalibration: React.FC<MapCalibrationProps> = ({
  destinations,
  onUpdateDestinations,
  language,
}) => {
  const t = translations[language];
  const [selectedDestId, setSelectedDestId] = useState<string>(destinations[0]?.id || '');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  
  // Custom paths state
  const [paths, setPaths] = useState<{ startId: string; endId: string }[]>(() => {
    const saved = localStorage.getItem('baps_sarangpur_paths');
    return saved ? JSON.parse(saved) : [
      { startId: 'dest-1', endId: 'dest-2' },
      { startId: 'dest-2', endId: 'dest-3' },
    ];
  });

  const [newPathStart, setNewPathStart] = useState(destinations[0]?.id || '');
  const [newPathEnd, setNewPathEnd] = useState(destinations[1]?.id || '');

  const currentDest = destinations.find((d) => d.id === selectedDestId) || destinations[0];

  const handleCoordinateChange = (field: 'lat' | 'lng', value: number) => {
    const updated = destinations.map((d) => {
      if (d.id === currentDest.id) {
        return { ...d, [field]: value };
      }
      return d;
    });
    onUpdateDestinations(updated);
  };

  const handleToggleVerified = () => {
    const updated = destinations.map((d) => {
      if (d.id === currentDest.id) {
        return { ...d, verified: !d.verified };
      }
      return d;
    });
    onUpdateDestinations(updated);
  };

  const handleAddPath = () => {
    if (newPathStart === newPathEnd) return;
    const updatedPaths = [...paths, { startId: newPathStart, endId: newPathEnd }];
    setPaths(updatedPaths);
    localStorage.setItem('baps_sarangpur_paths', JSON.stringify(updatedPaths));
  };

  const handleRemovePath = (index: number) => {
    const updatedPaths = paths.filter((_, i) => i !== index);
    setPaths(updatedPaths);
    localStorage.setItem('baps_sarangpur_paths', JSON.stringify(updatedPaths));
  };

  const handleSaveAll = () => {
    localStorage.setItem('baps_sarangpur_calibration', JSON.stringify(destinations));
    localStorage.setItem('baps_sarangpur_paths', JSON.stringify(paths));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleExportJson = () => {
    const exportData = {
      destinations,
      pedestrianPaths: paths,
      exportedAt: new Date().toISOString(),
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "baps_sarangpur_campus_calibration_export.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="w-full min-h-[calc(100vh-80px)] bg-stone-950 p-6 lg:p-10 text-stone-100">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-amber-500/20 text-amber-300 px-3 py-1 rounded-full text-xs font-semibold mb-3 border border-amber-500/30">
              <Sliders className="w-3.5 h-3.5" />
              <span>Admin Calibration Studio</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-amber-100">
              Map & Pedestrian Path Calibration
            </h1>
            <p className="text-sm text-stone-400 mt-1">
              Configure precise GPS coordinates, mark locations as verified, and connect pedestrian pathways.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                previewMode ? 'bg-amber-600 text-white border-amber-500' : 'bg-stone-800 text-stone-200 border-stone-700'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>{previewMode ? 'Exit Preview' : 'Preview Map'}</span>
            </button>
            <button
              onClick={handleExportJson}
              className="flex items-center space-x-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border border-stone-700"
            >
              <Download className="w-4 h-4" />
              <span>Export JSON</span>
            </button>
            <button
              onClick={handleSaveAll}
              className="flex items-center space-x-1.5 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg shadow-amber-600/20"
            >
              <Save className="w-4 h-4" />
              <span>Save & Publish</span>
            </button>
          </div>
        </div>

        {savedSuccess && (
          <div className="mb-6 bg-emerald-950/85 border border-emerald-500/50 text-emerald-200 p-4 rounded-2xl flex items-center space-x-3 shadow-xl animate-fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <span className="text-xs font-bold">Calibration data, GPS markers, and pedestrian paths saved successfully!</span>
          </div>
        )}

        {previewMode ? (
          <div className="bg-stone-900 border border-amber-500/40 rounded-3xl p-6 shadow-2xl text-center space-y-4">
            <h2 className="text-lg font-bold text-amber-100 font-serif">Live Calibration Preview Mode</h2>
            <p className="text-xs text-stone-300">
              {destinations.filter(d => d.verified).length} of {destinations.length} destinations marked as Verified with active pedestrian routes.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-left pt-4">
              {destinations.map(d => (
                <div key={d.id} className="bg-stone-950 p-4 rounded-2xl border border-stone-800">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-xs font-bold text-amber-200 truncate">{d.name}</h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${d.verified ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                      {d.verified ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-[10px] text-stone-400 font-mono">Lat: {d.lat.toFixed(4)}, Lng: {d.lng.toFixed(4)}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Left: Destination Marker & Coordinate Editor */}
            <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-2xl space-y-6">
              <h2 className="text-base font-bold text-amber-100 font-serif flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span>Destination Coordinates & Verification</span>
              </h2>

              <div>
                <label className="block text-xs font-bold text-stone-300 mb-2">Select Official Destination</label>
                <select
                  value={selectedDestId}
                  onChange={(e) => setSelectedDestId(e.target.value)}
                  aria-label="Select Official Destination"
                  className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-3 text-sm text-stone-100 focus:outline-none focus:border-amber-500"
                >
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} {d.verified ? '✓ (Verified)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {currentDest && (
                <div className="space-y-4 pt-4 border-t border-stone-800">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-300 mb-1">Latitude (° N)</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={currentDest.lat}
                        onChange={(e) => handleCoordinateChange('lat', parseFloat(e.target.value) || 0)}
                        className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-2.5 text-sm text-amber-300 font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-300 mb-1">Longitude (° E)</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={currentDest.lng}
                        onChange={(e) => handleCoordinateChange('lng', parseFloat(e.target.value) || 0)}
                        className="w-full bg-stone-800 border border-stone-700 rounded-xl px-4 py-2.5 text-sm text-amber-300 font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-stone-950 p-4 rounded-2xl border border-stone-800">
                    <div>
                      <h4 className="text-xs font-bold text-stone-200">Verification Status</h4>
                      <p className="text-[10px] text-stone-400">Mark location & walking paths as verified for ETA calculations</p>
                    </div>
                    <button
                      onClick={handleToggleVerified}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                        currentDest.verified ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'bg-stone-800 text-stone-300 border border-stone-700'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{currentDest.verified ? 'Verified' : 'Mark Verified'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Pedestrian Paths & Intersections */}
            <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-2xl space-y-6">
              <h2 className="text-base font-bold text-amber-100 font-serif flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                <span>Pedestrian Paths & Intersections</span>
              </h2>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-300 mb-1">From Destination</label>
                    <select
                      value={newPathStart}
                      onChange={(e) => setNewPathStart(e.target.value)}
                      aria-label="From Destination"
                      className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
                    >
                      {destinations.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-300 mb-1">To Destination</label>
                    <select
                      value={newPathEnd}
                      onChange={(e) => setNewPathEnd(e.target.value)}
                      aria-label="To Destination"
                      className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
                    >
                      {destinations.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleAddPath}
                  className="w-full bg-stone-800 hover:bg-stone-700 text-amber-300 border border-stone-700 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Connect Pedestrian Path</span>
                </button>
              </div>

              <div className="max-h-56 overflow-y-auto space-y-2 pt-2">
                <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider">Active Connected Paths ({paths.length})</h4>
                {paths.map((p, idx) => {
                  const startName = destinations.find(d => d.id === p.startId)?.name || 'Start';
                  const endName = destinations.find(d => d.id === p.endId)?.name || 'End';
                  return (
                    <div key={idx} className="flex items-center justify-between bg-stone-950 p-3 rounded-xl border border-stone-800 text-xs">
                      <span className="text-stone-200 truncate">{startName} ➔ {endName}</span>
                      <button
                        onClick={() => handleRemovePath(idx)}
                        className="text-red-400 hover:text-red-300 p-1"
                        title="Remove Path"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
};
