export interface Destination {
  id: string;
  name: string;
  gujaratiName: string;
  hindiName: string;
  category: 'mandir' | 'accommodation' | 'dining' | 'exhibition' | 'facilities' | 'parking';
  lat: number;
  lng: number;
  description: string;
  gujaratiDesc: string;
  timings: string;
  image: string;
  wheelchairAccessible: boolean;
  estimatedTimeFromGate: string;
  verified?: boolean;
}

export interface NavigationStep {
  instruction: string;
  distance: string;
  icon: string;
  lat: number;
  lng: number;
}

export interface RouteInfo {
  destination: Destination;
  distanceMeters: number;
  durationSeconds: number;
  steps: NavigationStep[];
  pathCoordinates: { lat: number; lng: number }[];
}

export interface CalibrationPoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  offsetX: number;
  offsetY: number;
  notes: string;
}

export interface ConferenceEvent {
  id: string;
  title: string;
  time: string;
  location: string;
  description: string;
  category: 'assembly' | 'tour' | 'workshop' | 'meal';
}

export type ViewMode = 'map' | '3d' | 'destinations' | 'schedule' | 'calibration';
export type MapStyleType = 'hybrid' | 'satellite' | 'roadmap';
export type Language = 'en' | 'gu' | 'hi';
