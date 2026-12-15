/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ViewMode, Language, Destination, RouteInfo } from './types';
import { INITIAL_DESTINATIONS, INITIAL_CONFERENCE_EVENTS, CAMPUS_CENTER } from './data/mockData';
import { Navbar } from './components/Navbar';
import { MapView } from './components/MapView';
import { ThreeDView } from './components/ThreeDView';
import { DestinationsList } from './components/DestinationsList';
import { ConferenceSchedule } from './components/ConferenceSchedule';
import { MapCalibration } from './components/MapCalibration';
import { NavigationOverlay } from './components/NavigationOverlay';
import { EmergencyModal } from './components/EmergencyModal';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewMode>('map');
  const [language, setLanguage] = useState<Language>('en');
  const [destinations, setDestinations] = useState<Destination[]>(() => {
    const saved = localStorage.getItem('baps_sarangpur_calibration');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_DESTINATIONS;
      }
    }
    return INITIAL_DESTINATIONS;
  });

  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [userLocation, setUserLocation] = useState(CAMPUS_CENTER);

  // Browser Geolocation sync
  useEffect(() => {
    if ('geolocation' in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          setUserLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        (err) => console.log('Geolocation note:', err.message),
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  const handleStartNavigation = (dest: Destination) => {
    setSelectedDestination(dest);
    setIsNavigating(true);
    setRouteInfo({
      destination: dest,
      distanceMeters: 250,
      durationSeconds: 180,
      steps: [
        { instruction: 'Head north from Welcome Gateway towards Central Courtyard', distance: '100m', icon: 'walk', lat: CAMPUS_CENTER.lat, lng: CAMPUS_CENTER.lng },
        { instruction: `Proceed directly to ${dest.name}`, distance: '150m', icon: 'flag', lat: dest.lat, lng: dest.lng },
      ],
      pathCoordinates: [CAMPUS_CENTER, { lat: dest.lat, lng: dest.lng }],
    });
    setCurrentView('map');
  };

  const handleStopNavigation = () => {
    setIsNavigating(false);
    setRouteInfo(null);
  };

  return (
    <div className="min-h-screen bg-stone-950 font-sans text-stone-100 flex flex-col selection:bg-amber-500 selection:text-white">
      
      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        onViewChange={setCurrentView}
        language={language}
        onLanguageChange={setLanguage}
        onOpenEmergency={() => setIsEmergencyOpen(true)}
      />

      {/* Active Navigation Floating Banner */}
      {isNavigating && routeInfo && (
        <NavigationOverlay
          routeInfo={routeInfo}
          onStopNavigation={handleStopNavigation}
          language={language}
        />
      )}

      {/* Main Content Views */}
      <main className="flex-1 flex flex-col">
        {currentView === 'map' && (
          <MapView
            destinations={destinations}
            selectedDestination={selectedDestination}
            onSelectDestination={setSelectedDestination}
            routeInfo={routeInfo}
            onStartNavigation={handleStartNavigation}
            onStopNavigation={handleStopNavigation}
            isNavigating={isNavigating}
            language={language}
            userLocation={userLocation}
            onUpdateUserLocation={(lat, lng) => setUserLocation({ lat, lng })}
          />
        )}

        {currentView === '3d' && (
          <ThreeDView
            destinations={destinations}
            onSelectDestination={(dest) => {
              setSelectedDestination(dest);
              setCurrentView('map');
            }}
          />
        )}

        {currentView === 'destinations' && (
          <DestinationsList
            destinations={destinations}
            onSelectDestination={(dest) => {
              setSelectedDestination(dest);
              setCurrentView('map');
            }}
            onStartNavigation={handleStartNavigation}
            language={language}
          />
        )}

        {currentView === 'schedule' && (
          <ConferenceSchedule
            events={INITIAL_CONFERENCE_EVENTS}
            language={language}
          />
        )}

        {currentView === 'calibration' && (
          <MapCalibration
            destinations={destinations}
            onUpdateDestinations={setDestinations}
            language={language}
          />
        )}
      </main>

      {/* Emergency SOS Modal */}
      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
        language={language}
      />

    </div>
  );
}
