import { useState, useEffect, useRef } from "react";

interface CompassData {
  heading: number;
  direction: string;
  accuracy: number | null;
}

export function useCompass() {
  const [compassData, setCompassData] = useState<CompassData>({
    heading: 0,
    direction: "N",
    accuracy: null,
  });
  const [isSupported, setIsSupported] = useState(false);
  const simulationHeadingRef = useRef(0);

  useEffect(() => {
    // Check if device orientation is supported
    if ('DeviceOrientationEvent' in window) {
      setIsSupported(true);

      const handleOrientation = (event: DeviceOrientationEvent) => {
        if (event.alpha !== null) {
          const heading = Math.round(360 - event.alpha);
          const direction = getCompassDirection(heading);
          
          setCompassData({
            heading,
            direction,
            accuracy: (event as any).webkitCompassAccuracy || null,
          });
        }
      };

      // Request permission for iOS 13+
      if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
        (DeviceOrientationEvent as any).requestPermission()
          .then((response: string) => {
            if (response === 'granted') {
              window.addEventListener('deviceorientation', handleOrientation);
            } else {
              // Permission denied, use simulation
              startCompassSimulation();
            }
          })
          .catch(() => {
            // Error requesting permission, use simulation
            startCompassSimulation();
          });
      } else {
        // For Android and older iOS, try to use real data
        window.addEventListener('deviceorientation', handleOrientation);
        
        // Also start simulation as fallback
        startCompassSimulation();
      }

      return () => {
        window.removeEventListener('deviceorientation', handleOrientation);
      };
    } else {
      // Device orientation not supported, use simulation
      startCompassSimulation();
    }
  }, []);

  const startCompassSimulation = () => {
    const interval = setInterval(() => {
      // Simulate compass heading changes
      simulationHeadingRef.current = (simulationHeadingRef.current + (Math.random() - 0.5) * 30) % 360;
      const heading = Math.round(simulationHeadingRef.current);
      const direction = getCompassDirection(heading);
      
      setCompassData({
        heading: Math.max(0, Math.min(360, heading)),
        direction,
        accuracy: null,
      });
    }, 1000);

    return () => clearInterval(interval);
  };

  const getCompassDirection = (heading: number): string => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(heading / 22.5) % 16;
    return directions[index];
  };

  return {
    ...compassData,
    isSupported,
  };
}
