import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import LocationPage from './pages/LocationPage';
import RouteResultsPage from './pages/RouteResultsPage';

// Popular Bangalore locations with coordinates (exported for other components)
export const BANGALORE_LOCATIONS = [
  { name: 'Koramangala', lat: 12.9352, lng: 77.6245 },
  { name: 'Indiranagar', lat: 12.9784, lng: 77.6408 },
  { name: 'Whitefield', lat: 12.9698, lng: 77.7500 },
  { name: 'Electronic City', lat: 12.8458, lng: 77.6712 },
  { name: 'Hebbal', lat: 13.0358, lng: 77.5970 },
  { name: 'MG Road', lat: 12.9758, lng: 77.6065 },
  { name: 'Jayanagar', lat: 12.9308, lng: 77.5838 },
  { name: 'Malleshwaram', lat: 13.0035, lng: 77.5647 },
  { name: 'BTM Layout', lat: 12.9166, lng: 77.6101 },
  { name: 'HSR Layout', lat: 12.9116, lng: 77.6389 },
  { name: 'Marathahalli', lat: 12.9591, lng: 77.6974 },
  { name: 'Banashankari', lat: 12.9255, lng: 77.5468 },
  { name: 'Yelahanka', lat: 13.1007, lng: 77.5963 },
  { name: 'JP Nagar', lat: 12.9063, lng: 77.5857 },
  { name: 'Rajajinagar', lat: 12.9914, lng: 77.5521 },
  { name: 'Kempegowda Airport', lat: 13.1986, lng: 77.7066 },
  { name: 'Majestic/City Railway', lat: 12.9766, lng: 77.5713 },
  { name: 'Cubbon Park', lat: 12.9763, lng: 77.5929 },
  { name: 'Lalbagh', lat: 12.9507, lng: 77.5848 },
  { name: 'Kormangala 5th Block', lat: 12.9340, lng: 77.6130 },
];

export interface Location {
  name: string;
  lat: number;
  lng: number;
}

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Page 1: Login/Sign Up/Create Account */}
        <Route path="/" element={<LoginPage />} />
        
        {/* Page 2: Source and Destination Selection */}
        <Route path="/location" element={<LocationPage />} />
        
        {/* Page 3: Route Results with Map */}
        <Route path="/results" element={<RouteResultsPage />} />
        
        {/* Catch all - redirect to login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
