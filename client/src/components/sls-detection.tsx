import { useState, useRef, useEffect, useCallback } from "react";
import { Filter, Video, Camera, Users, Settings, Eye, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useCamera } from "@/hooks/use-camera";
import { useCompass } from "@/hooks/use-compass";
import { useSessionStorage } from "@/hooks/use-session-storage";
import { useSessionEvents } from "@/hooks/use-session-events";
import { useActiveFeatures } from "@/hooks/use-active-features";

interface SkeletonJoint {
  x: number;
  y: number;
  confidence: number;
}

export default function SLSDetection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { stream, isActive, startCamera, stopCamera } = useCamera();
  const { heading } = useCompass();
  const { currentSession } = useSessionStorage();
  const { slsEvents, logSLSEvent } = useSessionEvents(currentSession?.id);
  const { features, setFeatureActive } = useActiveFeatures();
  
  const [isRecording, setIsRecording] = useState(false);

  // Keep camera active based on persistent state
  useEffect(() => {
    if (features.sls && !isActive) {
      startCamera();
    } else if (!features.sls && isActive) {
      stopCamera();
    }
  }, [features.sls, isActive, startCamera, stopCamera]);
  const [minSize, setMinSize] = useState("medium");
  const [confidenceThreshold, setConfidenceThreshold] = useState([75]);
  const [objectFiltering, setObjectFiltering] = useState(true);
  const [currentSkeleton, setCurrentSkeleton] = useState<SkeletonJoint[] | null>(null);
  const [entityCount, setEntityCount] = useState(0);
  
  const lastDetectionTimeRef = useRef<number>(0);

  const generateSkeleton = useCallback((): SkeletonJoint[] => {
    const centerX = 120 + (Math.random() - 0.5) * 80;
    const centerY = 100 + (Math.random() - 0.5) * 60;
    const baseConfidence = 0.5 + Math.random() * 0.4;
    
    return [
      { x: centerX, y: centerY - 50, confidence: baseConfidence * 0.95 },
      { x: centerX, y: centerY - 35, confidence: baseConfidence * 0.9 },
      { x: centerX, y: centerY, confidence: baseConfidence * 0.85 },
      { x: centerX - 25, y: centerY - 25, confidence: baseConfidence * 0.75 },
      { x: centerX - 45, y: centerY - 5, confidence: baseConfidence * 0.65 },
      { x: centerX + 25, y: centerY - 25, confidence: baseConfidence * 0.75 },
      { x: centerX + 45, y: centerY - 5, confidence: baseConfidence * 0.65 },
      { x: centerX - 15, y: centerY + 40, confidence: baseConfidence * 0.55 },
      { x: centerX - 18, y: centerY + 80, confidence: baseConfidence * 0.45 },
      { x: centerX + 15, y: centerY + 40, confidence: baseConfidence * 0.55 },
      { x: centerX + 18, y: centerY + 80, confidence: baseConfidence * 0.45 },
    ];
  }, []);

  const connections = [
    [0, 1], [1, 2], [1, 3], [3, 4], [1, 5], [5, 6],
    [2, 7], [7, 8], [2, 9], [9, 10]
  ];

  useEffect(() => {
    if (!isActive) {
      setCurrentSkeleton(null);
      setEntityCount(0);
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const detectionChance = objectFiltering ? 0.03 : 0.08;
      
      if (Math.random() < detectionChance && now - lastDetectionTimeRef.current > 5000) {
        const skeleton = generateSkeleton();
        const avgConfidence = skeleton.reduce((sum, j) => sum + j.confidence, 0) / skeleton.length;
        
        if (avgConfidence * 100 >= confidenceThreshold[0]) {
          lastDetectionTimeRef.current = now;
          setCurrentSkeleton(skeleton);
          setEntityCount(1);
          
          const detectionType = avgConfidence > 0.7 ? 'Humanoid Figure' : 'Partial Figure';
          logSLSEvent(detectionType, heading, avgConfidence);
          
          setTimeout(() => {
            setCurrentSkeleton(null);
            setEntityCount(0);
          }, 3000 + Math.random() * 4000);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive, objectFiltering, confidenceThreshold, heading, generateSkeleton, logSLSEvent]);

  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const handleToggleCamera = () => {
    setFeatureActive('sls', !features.sls);
  };

  const handleToggleRecording = () => {
    setIsRecording(!isRecording);
  };

  const handleCaptureSnapshot = () => {
    if (currentSkeleton) {
      const avgConfidence = currentSkeleton.reduce((sum, j) => sum + j.confidence, 0) / currentSkeleton.length;
      logSLSEvent('Snapshot Captured', heading, avgConfidence);
    }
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
    <div className="p-4 space-y-4" data-testid="sls-detection">
      <div className="text-center mb-4">
        <h2 className="text-lg font-semibold text-sls mb-1" data-testid="sls-title">SLS Detection</h2>
        <p className="text-xs text-muted-foreground">Structured Light Sensor Simulation</p>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <div className="relative bg-secondary/30 rounded-lg aspect-[4/3] mb-4 overflow-hidden" data-testid="camera-container">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover"
            data-testid="camera-video"
          />
          
          <div className="absolute inset-0 bg-gradient-to-b from-gray-900/50 via-gray-800/70 to-black/90" />
          
          {currentSkeleton && (
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 320 240" data-testid="skeleton-overlay">
              {currentSkeleton.map((joint, index) => (
                <circle
                  key={index}
                  className="skeleton-joint"
                  cx={joint.x}
                  cy={joint.y}
                  r={joint.confidence * 6}
                  fill="hsl(var(--sls))"
                  opacity={joint.confidence}
                  data-testid={`skeleton-joint-${index}`}
                />
              ))}
              
              {connections.map(([start, end], index) => (
                <line
                  key={index}
                  x1={currentSkeleton[start]?.x}
                  y1={currentSkeleton[start]?.y}
                  x2={currentSkeleton[end]?.x}
                  y2={currentSkeleton[end]?.y}
                  stroke="hsl(var(--sls))"
                  strokeWidth="2"
                  opacity="0.7"
                  data-testid={`skeleton-connection-${index}`}
                />
              ))}
            </svg>
          )}
          
          {!isActive && (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-muted-foreground text-sm">Camera inactive - tap to start</p>
            </div>
          )}
          
          <div className="absolute top-2 left-2 bg-black/70 rounded px-2 py-1 text-xs font-mono text-sls" data-testid="tracking-status">
            TRACKING: {entityCount} {entityCount === 1 ? 'ENTITY' : 'ENTITIES'}
          </div>
          <div className="absolute top-2 right-2 bg-black/70 rounded px-2 py-1 text-xs font-mono" data-testid="recording-status">
            <Video className="w-3 h-3 inline mr-1" />
            {isRecording ? <span className="text-destructive">REC</span> : "STANDBY"}
          </div>
          <div className="absolute bottom-2 left-2 bg-black/70 rounded px-2 py-1 text-xs font-mono text-muted-foreground" data-testid="entity-direction">
            Direction: {getDirectionLabel(heading)}
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          <Button
            variant="secondary"
            size="icon"
            className="w-12 h-12 rounded-full"
            onClick={handleToggleCamera}
            data-testid="button-toggle-camera"
          >
            {isActive ? <Square className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
          </Button>
          <Button
            variant={isRecording ? "destructive" : "default"}
            size="icon"
            className={`w-16 h-16 rounded-full ${!isRecording ? 'bg-sls hover:bg-sls/80' : ''}`}
            onClick={handleToggleRecording}
            disabled={!isActive}
            data-testid="button-toggle-recording"
          >
            <Video className={`w-6 h-6 ${!isRecording ? 'text-background' : ''}`} />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="w-12 h-12 rounded-full"
            onClick={handleCaptureSnapshot}
            disabled={!currentSkeleton}
            data-testid="button-capture-snapshot"
          >
            <Camera className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Users className="w-4 h-4 text-sls" />
          Detection Log ({slsEvents.length})
        </h3>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {slsEvents.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-2">No detections recorded. Activate camera to begin scanning.</p>
          ) : (
            slsEvents.slice(0, 5).map((event) => (
              <div key={event.id} className="flex items-center justify-between p-2 bg-secondary/30 rounded" data-testid={`sls-detection-${event.id}`}>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-sls rounded-full" />
                  <span className="text-sm" data-testid={`detection-type-${event.id}`}>{event.description}</span>
                  <span className="text-xs text-muted-foreground font-mono" data-testid={`detection-direction-${event.id}`}>
                    {getDirectionLabel(event.direction)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground font-mono" data-testid={`detection-confidence-${event.id}`}>
                    {event.confidence ? `${Math.round(event.confidence * 100)}%` : ''}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-6 h-6 bg-sls/20 hover:bg-sls/30 rounded"
                    data-testid={`button-view-snapshot-${event.id}`}
                  >
                    <Eye className="w-3 h-3 text-sls" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Settings className="w-4 h-4 text-primary" />
          Detection Filters
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Minimum Size</span>
            <Select value={minSize} onValueChange={setMinSize}>
              <SelectTrigger className="w-24" data-testid="select-min-size">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="large">Large</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Confidence Threshold</span>
            <div className="flex items-center gap-2 w-32">
              <span className="text-xs text-muted-foreground font-mono" data-testid="confidence-value">{confidenceThreshold[0]}%</span>
              <Slider
                value={confidenceThreshold}
                onValueChange={setConfidenceThreshold}
                max={95}
                min={50}
                step={5}
                className="flex-1"
                data-testid="slider-confidence"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Object Filtering</span>
            <div className="flex items-center gap-2">
              <Switch 
                checked={objectFiltering} 
                onCheckedChange={setObjectFiltering}
                data-testid="switch-object-filtering"
              />
              <span className="text-xs text-muted-foreground">Reduce false positives</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
