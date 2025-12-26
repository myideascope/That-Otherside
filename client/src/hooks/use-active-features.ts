import { useState, useCallback, useEffect } from "react";

interface ActiveFeatures {
  evp: boolean;
  vox: boolean;
  radar: boolean;
  sls: boolean;
}

const STORAGE_KEY = "otherside-active-features";

export function useActiveFeatures() {
  const [features, setFeatures] = useState<ActiveFeatures>(() => {
    // Load from localStorage on init
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Failed to load active features:", e);
    }
    return {
      evp: false,
      vox: false,
      radar: false,
      sls: false,
    };
  });

  // Persist to localStorage whenever features change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(features));
    } catch (e) {
      console.error("Failed to save active features:", e);
    }
  }, [features]);

  const setFeatureActive = useCallback((feature: keyof ActiveFeatures, active: boolean) => {
    setFeatures(prev => ({ ...prev, [feature]: active }));
  }, []);

  const toggleFeature = useCallback((feature: keyof ActiveFeatures) => {
    setFeatures(prev => ({ ...prev, [feature]: !prev[feature] }));
  }, []);

  return {
    features,
    setFeatureActive,
    toggleFeature,
  };
}
