import React, { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';

function App() {
  const [heading, setHeading] = useState(0);
  const [direction, setDirection] = useState(0);
  const [error, setError] = useState(null);
  
  const BEIT_HAMIKDASH = {
    lat: 31.7779722,
    lng: 35.2353889
  };

  useEffect(() => {
    let watchId = null;

    const calculateBearing = (lat1, lon1, lat2, lon2) => {
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const lat1Rad = lat1 * Math.PI / 180;
      const lat2Rad = lat2 * Math.PI / 180;
      
      const y = Math.sin(dLon) * Math.cos(lat2Rad);
      const x = Math.cos(lat1Rad) * Math.sin(lat2Rad) -
                Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);
      
      let bearing = Math.atan2(y, x) * 180 / Math.PI;
      return (bearing + 360) % 360;
    };

    const handleOrientation = (event) => {
      let alpha = event.alpha || 0;
      if (event.webkitCompassHeading) {
        alpha = event.webkitCompassHeading;
      }
      setHeading(alpha);
    };

    const startCompass = () => {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const bearing = calculateBearing(
              position.coords.latitude,
              position.coords.longitude,
              BEIT_HAMIKDASH.lat,
              BEIT_HAMIKDASH.lng
            );
            setDirection(bearing);
          },
          (err) => {
            setError('לא ניתן לקבל מיקום. אנא אפשר גישה למיקום.');
          }
        );

        watchId = navigator.geolocation.watchPosition(
          (position) => {
            const bearing = calculateBearing(
              position.coords.latitude,
              position.coords.longitude,
              BEIT_HAMIKDASH.lat,
              BEIT_HAMIKDASH.lng
            );
            setDirection(bearing);
          }
        );
      }

      if (window.DeviceOrientationEvent) {
        if (typeof DeviceOrientationEvent.requestPermission === 'function') {
          DeviceOrientationEvent.requestPermission()
            .then(permissionState => {
              if (permissionState === 'granted') {
                window.addEventListener('deviceorientation', handleOrientation);
              }
            })
            .catch(console.error);
        } else {
          window.addEventListener('deviceorientation', handleOrientation);
        }
      }
    };

    startCompass();

    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);
  
 // Beit Hamikdash icon using emoji - BIGGER
const BeitHamikdashIcon = () => (
  <span className="text-3xl" style={{ lineHeight: 1 }}>🕍</span>
);
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex flex-col items-center justify-center p-4" dir="rtl">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-900 mb-2">מצפן תפילה</h1>
          <h2 className="text-xl text-blue-700">כיוון לבית המקדש</h2>
        </div>

        {/* Compass - 25% smaller */}
        <div className="relative w-3/4 aspect-square max-w-xs mx-auto mb-8">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-100 to-blue-50 shadow-2xl border-8 border-blue-900"></div>
          
          {/* Rotating compass ring */}
          <div 
            className="absolute inset-0"
            style={{ 
              transform: `rotate(${-heading}deg)`,
              transition: 'transform 0.1s ease-out'
            }}
          >
            {/* Direction labels */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 text-blue-900 font-bold text-xl">צ</div>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-blue-700 font-bold text-lg">ד</div>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-700 font-bold text-lg">מ</div>
            <div className="absolute left-2 top-1/2 -translate-y-1/2 text-blue-700 font-bold text-lg">מע</div>
            
{/* Beit Hamikdash marker on the circle - always readable */}
<div 
  className="absolute inset-0"
  style={{ 
    transform: `rotate(${direction}deg)`,
  }}
>
  <div 
    className="absolute top-2 left-1/2 -translate-x-1/2"
    style={{ transform: `rotate(${-direction + heading}deg)` }}
  >
 <div className="bg-yellow-400 border-2 border-yellow-600 rounded-full px-3 py-2 shadow-lg flex flex-col items-center gap-1">
  <div className="text-blue-900 font-bold text-xs text-center leading-tight whitespace-nowrap">
    בית המקדש
  </div>
  <BeitHamikdashIcon />
</div>
  </div>
</div>
          </div>

          {/* Arrow pointing to Beit Hamikdash */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div 
              style={{ 
                transform: `rotate(${direction - heading}deg)`,
                transition: 'transform 0.3s ease-out'
              }}
              className="relative"
            >
              <div className="w-2 h-24 bg-gradient-to-t from-blue-600 to-blue-400 rounded-full shadow-lg relative -translate-y-12"></div>
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-b-16 border-l-transparent border-r-transparent border-b-blue-400" 
                   style={{ borderBottomWidth: '20px', borderLeftWidth: '10px', borderRightWidth: '10px' }}></div>
            </div>
          </div>

          {/* Center circle - Your location */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 bg-white rounded-full shadow-inner border-4 border-blue-900 flex items-center justify-center">
              <div className="text-blue-900 font-bold text-xs text-center leading-tight">המיקום<br/>שלי</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-blue-200">
          <div className="text-center mb-4">
            <div className="text-5xl font-bold text-blue-900 mb-2">
              {Math.round(direction - heading < 0 ? direction - heading + 360 : direction - heading)}°
            </div>
            <div className="text-blue-700 text-lg">כיוון מדויק</div>
          </div>
          
          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg mb-4">
              <AlertCircle className="w-5 h-5" />
              <span className="text-sm">{error}</span>
            </div>
          )}
          
          <div className="text-center text-sm text-blue-600 border-t border-blue-100 pt-4">
            <p className="mb-1">קואורדינטות בית המקדש:</p>
            <p className="font-mono text-xs">31°46'40.7"N 35°14'07.4"E</p>
          </div>
        </div>

        <div className="mt-6 text-center text-blue-700 text-sm">
          <p className="font-semibold">פותח על ידי: רועי גובר</p>
          <p className="text-xs text-blue-500 mt-1">הזכויות שמורות לאוהל מלכה ©</p>
        </div>
      </div>
    </div>
  );
}

export default App;