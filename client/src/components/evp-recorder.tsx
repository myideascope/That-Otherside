import { useState, useEffect, useRef } from "react";
import { Filter, Square, Bookmark, Activity, Play, Rewind, RotateCcw, Sliders, Download, Mic, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAudioRecorder } from "@/hooks/use-audio-recorder";
import { useSessionStorage } from "@/hooks/use-session-storage";
import { useSessionEvents } from "@/hooks/use-session-events";
import { useCompass } from "@/hooks/use-compass";

export default function EVPRecorder() {
  const { isRecording, startRecording, stopRecording, audioData, waveformData } = useAudioRecorder();
  const { currentSession } = useSessionStorage();
  const { evpEvents, logEVPEvent } = useSessionEvents(currentSession?.id);
  const { heading } = useCompass();
  const [recordingDuration, setRecordingDuration] = useState(0);
  const lastEventTimeRef = useRef<number>(0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRecording) {
      timer = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingDuration(0);
    }
    return () => clearInterval(timer);
  }, [isRecording]);

  useEffect(() => {
    if (isRecording && waveformData.length > 0) {
      const avgLevel = waveformData.reduce((a, b) => a + b, 0) / waveformData.length;
      const now = Date.now();
      if (avgLevel > 60 && now - lastEventTimeRef.current > 5000) {
        lastEventTimeRef.current = now;
        logEVPEvent(heading);
      }
    }
  }, [isRecording, waveformData, heading, logEVPEvent]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleAddMarker = () => {
    logEVPEvent(heading);
  };

  const getDirectionLabel = (degrees: number | null | undefined): string => {
    if (degrees === null || degrees === undefined) return "N 0°";
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return `${directions[index]} ${Math.round(degrees)}°`;
  };

  const formatEventTime = (timestamp: Date | string): string => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="p-4 space-y-4" data-testid="evp-recorder">
      <div className="text-center mb-4">
        <h2 className="text-lg font-semibold text-evp mb-1" data-testid="evp-title">EVP Recorder</h2>
        <p className="text-xs text-muted-foreground">Electronic Voice Phenomena Detection</p>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isRecording ? 'bg-destructive animate-pulse' : 'bg-secondary'}`} data-testid="recording-indicator" />
            <span className="text-sm font-medium" data-testid="recording-status">
              {isRecording ? "Recording" : "Ready"}
            </span>
          </div>
          <span className="font-mono text-sm text-muted-foreground" data-testid="recording-duration">
            {formatDuration(recordingDuration)}
          </span>
        </div>

        <div className="bg-secondary/30 rounded-lg p-3 mb-4">
          <div className="flex items-end justify-center gap-1 h-20" data-testid="waveform-display">
            {Array.from({ length: 20 }, (_, index) => (
              <div
                key={index}
                className="waveform-bar w-1 bg-evp rounded-t transition-all duration-100"
                style={{ 
                  height: `${isRecording ? (waveformData[index] || 5) : 5}%` 
                }}
                data-testid={`waveform-bar-${index}`}
              />
            ))}
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-2 font-mono">
            <span>-10s</span>
            <span>0Hz - 20kHz</span>
            <span>{isRecording ? "Live" : "Idle"}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          <Button
            variant="secondary"
            size="icon"
            className="w-12 h-12 rounded-full"
            data-testid="button-noise-filter"
          >
            <Filter className="w-5 h-5" />
          </Button>
          <Button
            variant={isRecording ? "destructive" : "default"}
            size="icon"
            className="w-16 h-16 rounded-full"
            onClick={handleToggleRecording}
            data-testid="button-record-toggle"
          >
            {isRecording ? <Square className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="w-12 h-12 rounded-full"
            onClick={handleAddMarker}
            data-testid="button-add-marker"
          >
            <Bookmark className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Activity className="w-4 h-4 text-evp" />
          Recent Events ({evpEvents.length})
        </h3>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {evpEvents.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">No EVP events recorded yet. Start recording to detect audio anomalies.</p>
          ) : (
            evpEvents.slice(0, 10).map((event) => (
              <div key={event.id} className="flex items-center justify-between p-2 bg-secondary/30 rounded" data-testid={`evp-event-${event.id}`}>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-evp rounded-full" />
                  <span className="text-sm font-mono" data-testid={`event-timestamp-${event.id}`}>{formatEventTime(event.timestamp)}</span>
                  <span className="text-xs text-muted-foreground" data-testid={`event-direction-${event.id}`}>{getDirectionLabel(event.direction)}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-8 h-8 bg-evp/20 hover:bg-evp/30 rounded"
                  data-testid={`button-play-event-${event.id}`}
                >
                  <Play className="w-4 h-4 text-evp" />
                </Button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Headphones className="w-4 h-4 text-primary" />
          Analysis Tools
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            className="flex flex-col items-center p-3 h-auto"
            data-testid="button-slow-playback"
          >
            <Rewind className="w-5 h-5 mb-1" />
            <span className="text-xs">Slow Playback</span>
          </Button>
          <Button
            variant="secondary"
            className="flex flex-col items-center p-3 h-auto"
            data-testid="button-reverse-audio"
          >
            <RotateCcw className="w-5 h-5 mb-1" />
            <span className="text-xs">Reverse Audio</span>
          </Button>
          <Button
            variant="secondary"
            className="flex flex-col items-center p-3 h-auto"
            data-testid="button-frequency-filter"
          >
            <Sliders className="w-5 h-5 mb-1" />
            <span className="text-xs">Freq Filter</span>
          </Button>
          <Button
            variant="secondary"
            className="flex flex-col items-center p-3 h-auto"
            data-testid="button-export-audio"
          >
            <Download className="w-5 h-5 mb-1" />
            <span className="text-xs">Export</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
