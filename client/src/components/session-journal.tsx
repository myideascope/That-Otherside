import { useState, useEffect } from "react";
import { FileText, Clock, Download, Save, FileAudio, Video, Package, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useSessionStorage } from "@/hooks/use-session-storage";
import { useSessionEvents } from "@/hooks/use-session-events";

export default function SessionJournal() {
  const { currentSession, sessionDuration, endSession, startSession } = useSessionStorage();
  const { events } = useSessionEvents(currentSession?.id);
  const [sessionNotes, setSessionNotes] = useState("");
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [compressFiles, setCompressFiles] = useState(true);

  useEffect(() => {
    if (currentSession?.notes) {
      setSessionNotes(currentSession.notes);
    }
  }, [currentSession?.notes]);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatEventTime = (timestamp: Date | string): string => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const getEventColor = (type: string): string => {
    switch (type) {
      case 'evp': return 'bg-evp';
      case 'vox': return 'bg-vox';
      case 'emf': return 'bg-accent';
      case 'sls': return 'bg-sls';
      default: return 'bg-primary';
    }
  };

  const getEventTypeLabel = (type: string): string => {
    switch (type) {
      case 'evp': return 'EVP Detection';
      case 'vox': return 'VOX Communication';
      case 'emf': return 'EMF Anomaly';
      case 'sls': return 'SLS Detection';
      default: return 'Manual Entry';
    }
  };

  const getDirectionLabel = (degrees: number | null | undefined): string => {
    if (degrees === null || degrees === undefined) return "";
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return `${directions[index]} ${Math.round(degrees)}°`;
  };

  const handleExportJSON = () => {
    const exportData = {
      session: currentSession,
      events: events,
      notes: sessionNotes,
      exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `otherside-session-${currentSession?.id || 'unknown'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleNewSession = async () => {
    await startSession({ notes: "" });
  };

  return (
    <div className="p-4 space-y-4" data-testid="session-journal">
      <div className="text-center mb-4">
        <h2 className="text-lg font-semibold text-primary mb-1" data-testid="journal-title">Session Journal</h2>
        <p className="text-xs text-muted-foreground">Investigation Notes & Data Export</p>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          <FileText className="w-4 h-4 text-primary" />
          Current Session
        </h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Started:</span>
              <div className="font-mono" data-testid="session-start-time">
                {currentSession?.startTime ? formatEventTime(currentSession.startTime) : "--:--:--"}
              </div>
            </div>
            <div>
              <span className="text-muted-foreground">Duration:</span>
              <div className="font-mono" data-testid="session-duration">{formatDuration(sessionDuration)}</div>
            </div>
            <div>
              <span className="text-muted-foreground flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Location:
              </span>
              <div className="font-mono text-xs" data-testid="session-location">
                {currentSession?.location ? 
                  `${currentSession.location.lat.toFixed(4)}°, ${currentSession.location.lng.toFixed(4)}°` :
                  "No location data"
                }
              </div>
            </div>
            <div>
              <span className="text-muted-foreground">Events:</span>
              <div className="font-mono" data-testid="session-event-count">{events.length} detected</div>
            </div>
          </div>
          
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Session Notes</label>
            <Textarea 
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              className="w-full bg-secondary border border-border rounded p-3 text-sm resize-none" 
              rows={3} 
              placeholder="Environmental conditions, observations, participant details..."
              data-testid="session-notes"
            />
          </div>
        </div>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-accent" />
          Event Timeline ({events.length})
        </h3>
        <div className="space-y-3 max-h-64 overflow-y-auto" data-testid="event-timeline">
          {events.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">No events recorded this session. Start investigating to capture paranormal activity.</p>
          ) : (
            events.map((event) => (
              <div key={event.id} className="flex items-start gap-3 p-2 bg-secondary/30 rounded" data-testid={`timeline-event-${event.id}`}>
                <div className={`w-2 h-2 rounded-full mt-2 ${getEventColor(event.type)}`} />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium" data-testid={`event-type-${event.id}`}>{getEventTypeLabel(event.type)}</span>
                    <span className="text-xs text-muted-foreground font-mono" data-testid={`event-timestamp-${event.id}`}>{formatEventTime(event.timestamp)}</span>
                  </div>
                  <div className="text-xs text-muted-foreground" data-testid={`event-details-${event.id}`}>
                    {event.description} {event.direction !== null && `at ${getDirectionLabel(event.direction)}`}
                  </div>
                  {event.confidence && (
                    <div className="text-xs text-muted-foreground mt-1" data-testid={`event-metadata-${event.id}`}>
                      Confidence: {Math.round(event.confidence * 100)}%
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Download className="w-4 h-4 text-accent" />
          Export Session Data
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            className="flex flex-col items-center p-3 h-auto"
            data-testid="button-export-audio"
          >
            <FileAudio className="w-5 h-5 mb-1" />
            <span className="text-xs">Audio Files</span>
          </Button>
          <Button
            variant="secondary"
            className="flex flex-col items-center p-3 h-auto"
            data-testid="button-export-video"
          >
            <Video className="w-5 h-5 mb-1" />
            <span className="text-xs">Video Files</span>
          </Button>
          <Button
            variant="secondary"
            className="flex flex-col items-center p-3 h-auto"
            onClick={handleExportJSON}
            data-testid="button-export-logs"
          >
            <FileText className="w-5 h-5 mb-1" />
            <span className="text-xs">Event Logs</span>
          </Button>
          <Button
            variant="secondary"
            className="flex flex-col items-center p-3 h-auto"
            onClick={handleExportJSON}
            data-testid="button-export-complete"
          >
            <Package className="w-5 h-5 mb-1" />
            <span className="text-xs">Full Session</span>
          </Button>
        </div>
        
        <div className="mt-3 p-3 bg-secondary/30 rounded">
          <div className="flex items-center justify-between text-sm mb-2">
            <span>Include Metadata</span>
            <Switch 
              checked={includeMetadata} 
              onCheckedChange={setIncludeMetadata}
              data-testid="switch-include-metadata"
            />
          </div>
          <div className="flex items-center justify-between text-sm">
            <span>Compress Files</span>
            <Switch 
              checked={compressFiles} 
              onCheckedChange={setCompressFiles}
              data-testid="switch-compress-files"
            />
          </div>
        </div>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Save className="w-4 h-4 text-primary" />
          Session Management
        </h3>
        <div className="flex gap-2">
          <Button
            variant="default"
            className="flex-1 bg-primary text-primary-foreground"
            onClick={handleNewSession}
            data-testid="button-new-session"
          >
            New Session
          </Button>
          <Button
            variant="destructive"
            className="flex-1"
            onClick={endSession}
            data-testid="button-end-session"
          >
            End Session
          </Button>
        </div>
        <div className="mt-2 text-xs text-muted-foreground text-center" data-testid="auto-save-status">
          Session ID: {currentSession?.id?.slice(0, 8) || 'None'}...
        </div>
      </div>
    </div>
  );
}
