import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { type SessionEvent, type InsertSessionEvent } from "@shared/schema";

interface EventData {
  type: 'evp' | 'vox' | 'emf' | 'sls' | 'manual';
  direction?: number;
  confidence?: number;
  description?: string;
  metadata?: Record<string, any>;
  audioData?: string;
  videoData?: string;
}

export function useSessionEvents(sessionId: string | undefined) {
  const queryClient = useQueryClient();

  const { data: events = [], isLoading } = useQuery<SessionEvent[]>({
    queryKey: ['/api/sessions', sessionId, 'events'],
    enabled: !!sessionId,
    refetchInterval: 3000,
  });

  const createEventMutation = useMutation({
    mutationFn: async (eventData: EventData) => {
      if (!sessionId) throw new Error('No active session');
      const response = await apiRequest('POST', `/api/sessions/${sessionId}/events`, eventData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sessions', sessionId, 'events'] });
    },
  });

  const deleteEventsMutation = useMutation({
    mutationFn: async (type: string) => {
      if (!sessionId) throw new Error('No active session');
      const response = await apiRequest('DELETE', `/api/sessions/${sessionId}/events/${type}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sessions', sessionId, 'events'] });
    },
  });

  const logEvent = useCallback((eventData: EventData) => {
    if (sessionId) {
      createEventMutation.mutate(eventData);
    }
  }, [sessionId, createEventMutation]);

  const deleteVoxEvents = useCallback(() => {
    if (sessionId) {
      deleteEventsMutation.mutate('vox');
    }
  }, [sessionId, deleteEventsMutation]);

  const logEVPEvent = useCallback((direction?: number, audioData?: string) => {
    logEvent({
      type: 'evp',
      direction,
      audioData,
      confidence: 0.7 + Math.random() * 0.3,
      description: 'Audio anomaly detected',
      metadata: { frequency: '400-800Hz', duration: (Math.random() * 3 + 1).toFixed(1) + 's' }
    });
  }, [logEvent]);

  const logVOXEvent = useCallback((message: string, triggerType: string, direction?: number) => {
    logEvent({
      type: 'vox',
      direction,
      confidence: 0.6 + Math.random() * 0.4,
      description: `VOX: "${message}"`,
      metadata: { triggerType, message }
    });
  }, [logEvent]);

  const logEMFEvent = useCallback((strength: number, direction: number) => {
    logEvent({
      type: 'emf',
      direction,
      confidence: Math.min(1, strength / 2),
      description: `EMF spike: ${strength.toFixed(2)} mG`,
      metadata: { strength, baseline: 0.2 }
    });
  }, [logEvent]);

  const logSLSEvent = useCallback((detectionType: string, direction: number, confidence: number, snapshotData?: string) => {
    logEvent({
      type: 'sls',
      direction,
      confidence,
      description: `SLS: ${detectionType}`,
      metadata: { detectionType },
      videoData: snapshotData
    });
  }, [logEvent]);

  const evpEvents = events.filter(e => e.type === 'evp');
  const voxEvents = events.filter(e => e.type === 'vox');
  const emfEvents = events.filter(e => e.type === 'emf');
  const slsEvents = events.filter(e => e.type === 'sls');

  return {
    events,
    evpEvents,
    voxEvents,
    emfEvents,
    slsEvents,
    isLoading,
    logEvent,
    logEVPEvent,
    logVOXEvent,
    logEMFEvent,
    logSLSEvent,
    deleteVoxEvents,
    isPending: createEventMutation.isPending || deleteEventsMutation.isPending,
  };
}
