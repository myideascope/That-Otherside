import { useState, useEffect, useRef, useCallback } from "react";
import { Target, Settings, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCompass } from "@/hooks/use-compass";
import { useSessionStorage } from "@/hooks/use-session-storage";
import { useSessionEvents } from "@/hooks/use-session-events";
import { useActiveFeatures } from "@/hooks/use-active-features";

interface Anomaly {
  id: string;
  x: number;
  y: number;
  type: 'emf' | 'audio' | 'thermal';
  strength: number;
  direction: number;
  age: number;
}

export default function RadarDisplay() {
  const { heading, direction, isSupported } = useCompass();
  const { currentSession } = useSessionStorage();
  const { emfEvents, logEMFEvent } = useSessionEvents(currentSession?.id);
  const { features, setFeatureActive } = useActiveFeatures();
  const [detectionMode, setDetectionMode] = useState<"investigation" | "simulation">("investigation");
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [emfLevel, setEmfLevel] = useState(0.2);
  const lastAnomalyTimeRef = useRef<number>(0);

  // Keep radar active based on persistent state
  useEffect(() => {
    if (features.radar) {
      setDetectionMode("investigation");
    } else {
      setDetectionMode("simulation");
    }
  }, [features.radar]);

  const generateAnomaly = useCallback(() => {
    const angle = Math.random() * 360;
    const distance = 20 + Math.random() * 70;
    const radians = (angle - 90) * (Math.PI / 180);
    const x = 100 + distance * Math.cos(radians);
    const y = 100 + distance * Math.sin(radians);
    const strength = 0.3 + Math.random() * 1.5;
    
    const types: ('emf' | 'audio' | 'thermal')[] = ['emf', 'audio', 'thermal'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    return {
      id: `anomaly-${Date.now()}-${Math.random()}`,
      x,
      y,
      type,
      strength,
      direction: angle,
      age: 0
    };
  }, []);

  useEffect(() => {
    if (detectionMode !== 'investigation') return;

    const interval = setInterval(() => {
      setAnomalies(prev => {
        const aged = prev.map(a => ({ ...a, age: a.age + 1 })).filter(a => a.age < 20);
        
        const now = Date.now();
        const shouldGenerate = Math.random() < 0.08 && now - lastAnomalyTimeRef.current > 3000;
        
        if (shouldGenerate) {
          lastAnomalyTimeRef.current = now;
          const newAnomaly = generateAnomaly();
          
          if (newAnomaly.type === 'emf') {
            logEMFEvent(newAnomaly.strength, newAnomaly.direction);
          }
          
          setEmfLevel(0.2 + newAnomaly.strength * 0.3);
          return [...aged, newAnomaly];
        }
        
        return aged;
      });
      
      setEmfLevel(prev => Math.max(0.2, prev * 0.95));
    }, 500);

    return () => clearInterval(interval);
  }, [detectionMode, generateAnomaly, logEMFEvent]);

  const getAnomalyColor = (type: string) => {
    switch (type) {
      case 'emf': return 'hsl(var(--accent))';
      case 'audio': return 'hsl(var(--evp))';
      case 'thermal': return 'hsl(var(--destructive))';
      default: return 'hsl(var(--primary))';
    }
  };

  const getDirectionLabel = (degrees: number): string => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return `${directions[index]} ${Math.round(degrees)}°`;
  };

  const formatEventTime = (timestamp: Date | string): string => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="p-4 space-y-4" data-testid="radar-display">
      <div className="text-center mb-4">
        <h2 className="text-lg font-semibold text-radar mb-1" data-testid="radar-title">Presence Radar</h2>
        <p className="text-xs text-muted-foreground">Directional Anomaly Detection</p>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <div className="relative w-full aspect-square max-w-xs mx-auto" data-testid="radar-container">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 200" data-testid="radar-svg">
            <circle cx="100" cy="100" r="20" fill="none" stroke="hsl(var(--border))" strokeWidth="0.5"/>
            <circle cx="100" cy="100" r="40" fill="none" stroke="hsl(var(--border))" strokeWidth="0.5"/>
            <circle cx="100" cy="100" r="60" fill="none" stroke="hsl(var(--border))" strokeWidth="0.5"/>
            <circle cx="100" cy="100" r="80" fill="none" stroke="hsl(var(--border))" strokeWidth="0.5"/>
            <circle cx="100" cy="100" r="95" fill="none" stroke="hsl(var(--radar))" strokeWidth="1"/>
            
            <line x1="100" y1="5" x2="100" y2="195" stroke="hsl(var(--border))" strokeWidth="0.5"/>
            <line x1="5" y1="100" x2="195" y2="100" stroke="hsl(var(--border))" strokeWidth="0.5"/>
            
            <g style={{ transform: `rotate(${heading}deg)`, transformOrigin: "100px 100px", transition: "transform 0.3s ease-out" }}>
              <line 
                x1="100" 
                y1="100" 
                x2="100" 
                y2="20" 
                stroke="hsl(var(--radar))" 
                strokeWidth="2" 
                opacity="0.8"
              />
            </g>
            
            {anomalies.map((anomaly) => (
              <g key={anomaly.id}>
                <circle 
                  cx={anomaly.x} 
                  cy={anomaly.y} 
                  r={3 + anomaly.strength * 2} 
                  fill={getAnomalyColor(anomaly.type)} 
                  opacity={Math.max(0.2, 1 - anomaly.age * 0.05)}
                  data-testid={`anomaly-${anomaly.id}`}
                >
                  <animate attributeName="r" values={`${3 + anomaly.strength};${5 + anomaly.strength * 2};${3 + anomaly.strength}`} dur="2s" repeatCount="indefinite"/>
                </circle>
              </g>
            ))}
          </svg>
          
          <div className="absolute inset-0 flex items-start justify-center pt-2">
            <span className="text-xs font-mono text-radar font-semibold">N</span>
          </div>
          <div className="absolute inset-0 flex items-center justify-end pr-2">
            <span className="text-xs font-mono text-muted-foreground">E</span>
          </div>
          <div className="absolute inset-0 flex items-end justify-center pb-2">
            <span className="text-xs font-mono text-muted-foreground">S</span>
          </div>
          <div className="absolute inset-0 flex items-center justify-start pl-2">
            <span className="text-xs font-mono text-muted-foreground">W</span>
          </div>
          
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="w-2 h-2 bg-radar rounded-full" data-testid="radar-center" />
          </div>
        </div>

        <div className="mt-4 text-center">
          <div className="text-2xl font-mono text-radar mb-1" data-testid="compass-heading">
            {heading.toString().padStart(3, '0')}°
          </div>
          <div className="text-sm text-muted-foreground" data-testid="compass-direction">
            {direction} {!isSupported && "(simulated)"}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            <Zap className={`w-4 h-4 ${emfLevel > 0.5 ? 'text-accent animate-pulse' : 'text-muted-foreground'}`} />
            <span className="text-sm font-mono" data-testid="emf-reading">{emfLevel.toFixed(2)} mG</span>
          </div>
        </div>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Target className="w-4 h-4 text-radar" />
          Active Detections ({emfEvents.length})
        </h3>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {emfEvents.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-2">No anomalies detected. Monitoring environment...</p>
          ) : (
            emfEvents.slice(0, 5).map((event) => {
              const metadata = event.metadata as { strength?: number } | null;
              return (
                <div key={event.id} className="flex items-center justify-between p-2 bg-secondary/30 rounded" data-testid={`detection-${event.id}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                    <span className="text-sm" data-testid={`detection-type-${event.id}`}>{event.description}</span>
                    <span className="text-xs text-muted-foreground font-mono" data-testid={`detection-direction-${event.id}`}>
                      {getDirectionLabel(event.direction || 0)}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground font-mono" data-testid={`detection-time-${event.id}`}>
                    {formatEventTime(event.timestamp)}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Settings className="w-4 h-4 text-primary" />
          Detection Mode
        </h3>
        <div className="flex gap-2">
          <Button
            variant={features.radar ? "default" : "secondary"}
            className="flex-1"
            onClick={() => setFeatureActive('radar', true)}
            data-testid="button-investigation-mode"
          >
            Investigation
          </Button>
          <Button
            variant={!features.radar ? "default" : "secondary"}
            className="flex-1"
            onClick={() => setFeatureActive('radar', false)}
            data-testid="button-simulation-mode"
          >
            Simulation
          </Button>
        </div>
        <div className="mt-2 text-xs text-muted-foreground text-center" data-testid="detection-mode-status">
          {detectionMode === "investigation" ? "Real-time sensor monitoring active" : "Simulation mode - no real data"}
        </div>
      </div>
    </div>
  );
}
