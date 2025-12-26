import { useState, useEffect, useCallback, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { type Session } from "@shared/schema";

export function useSessionStorage() {
  const [sessionDuration, setSessionDuration] = useState(0);
  const queryClient = useQueryClient();
  const isStartingSessionRef = useRef(false);
  const hasAutoStartedRef = useRef(false);

  const { data: sessions = [], isLoading } = useQuery<Session[]>({
    queryKey: ['/api/sessions'],
    refetchInterval: 5000,
  });

  const currentSession = sessions.find(session => session.isActive);

  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: { notes?: string; location?: { lat: number; lng: number } }) => {
      const response = await apiRequest('POST', '/api/sessions', sessionData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sessions'] });
    },
    onSettled: () => {
      isStartingSessionRef.current = false;
    }
  });

  const endSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      const response = await apiRequest('POST', `/api/sessions/${sessionId}/end`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sessions'] });
      setSessionDuration(0);
      hasAutoStartedRef.current = false;
    },
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (currentSession) {
      interval = setInterval(() => {
        const now = new Date();
        const start = new Date(currentSession.startTime);
        const duration = Math.floor((now.getTime() - start.getTime()) / 1000);
        setSessionDuration(duration);
      }, 1000);
    } else {
      setSessionDuration(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [currentSession]);

  const startSession = useCallback(async (data?: { notes?: string; location?: { lat: number; lng: number } }) => {
    if (isStartingSessionRef.current) {
      return;
    }
    
    isStartingSessionRef.current = true;
    
    if (currentSession) {
      await endSessionMutation.mutateAsync(currentSession.id);
    }
    
    let location = data?.location;
    if (!location && navigator.geolocation) {
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
      } catch (error) {
        console.log('Could not get location:', error);
      }
    }

    return createSessionMutation.mutateAsync({
      notes: data?.notes || "",
      location,
    });
  }, [currentSession, createSessionMutation, endSessionMutation]);

  const endSession = useCallback(() => {
    if (currentSession) {
      endSessionMutation.mutate(currentSession.id);
    }
  }, [currentSession, endSessionMutation]);

  useEffect(() => {
    if (!isLoading && !currentSession && !isStartingSessionRef.current && !hasAutoStartedRef.current) {
      hasAutoStartedRef.current = true;
      startSession();
    }
  }, [isLoading, currentSession, startSession]);

  return {
    currentSession,
    sessionDuration,
    startSession,
    endSession,
    isCreating: createSessionMutation.isPending,
    isEnding: endSessionMutation.isPending,
  };
}
