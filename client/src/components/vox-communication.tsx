import { useState, useEffect, useCallback, useRef } from "react";
import { Globe, Mic, Trash2, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useSessionStorage } from "@/hooks/use-session-storage";
import { useSessionEvents } from "@/hooks/use-session-events";
import { useCompass } from "@/hooks/use-compass";
import { useActiveFeatures } from "@/hooks/use-active-features";
import { VoxSynthesizer } from "@/lib/vox-synthesizer";
import { useToast } from "@/hooks/use-toast";

const voxSynthesizer = new VoxSynthesizer();
const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Japanese', 'Chinese'];

export default function VOXCommunication() {
  const { currentSession } = useSessionStorage();
  const { voxEvents, logVOXEvent, deleteVoxEvents } = useSessionEvents(currentSession?.id);
  const { emfEvents } = useSessionEvents(currentSession?.id);
  const { heading, direction } = useCompass();
  const { toast } = useToast();
  const { features, setFeatureActive } = useActiveFeatures();
  
  const [isVoxActive, setIsVoxActive] = useState(features.vox);
  const [sensitivity, setSensitivity] = useState([75]);
  const [dictionarySize, setDictionarySize] = useState("medium");
  const [triggerSource, setTriggerSource] = useState("compass-emf");
  const [freqModulation, setFreqModulation] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  
  const lastHeadingRef = useRef<number>(0);
  const lastTriggerTimeRef = useRef<number>(0);
  const lastEmfEventCountRef = useRef<number>(0);

  useEffect(() => {
    setIsVoxActive(features.vox);
  }, [features.vox]);

  useEffect(() => {
    voxSynthesizer.setActive(isVoxActive);
    voxSynthesizer.setSensitivity(sensitivity[0]);
    voxSynthesizer.setDictionarySize(dictionarySize as 'small' | 'medium' | 'large');
  }, [isVoxActive, sensitivity, dictionarySize]);

  useEffect(() => {
    if (!isVoxActive || triggerSource === 'manual') return;

    const now = Date.now();
    
    if (triggerSource === 'compass-emf' || triggerSource === 'emf-only') {
      // Trigger on new EMF detections from radar
      const newEmfCount = emfEvents.length;
      if (newEmfCount > lastEmfEventCountRef.current && now - lastTriggerTimeRef.current > 5000) {
        lastEmfEventCountRef.current = newEmfCount;
        lastTriggerTimeRef.current = now;
        const message = voxSynthesizer.generateMessage('emf', heading);
        if (message) {
          logVOXEvent(message.text, 'emf-trigger', heading);
          if (freqModulation) {
            voxSynthesizer.synthesizeVoice(message.text, true);
          }
        }
      }
    } else if (triggerSource === 'compass-emf') {
      // Also trigger on compass changes
      const headingChange = Math.abs(heading - lastHeadingRef.current);
      if (headingChange > 15 && now - lastTriggerTimeRef.current > 8000) {
        const message = voxSynthesizer.generateMessage('compass', heading);
        if (message) {
          lastTriggerTimeRef.current = now;
          lastHeadingRef.current = heading;
          logVOXEvent(message.text, 'compass', heading);
          if (freqModulation) {
            voxSynthesizer.synthesizeVoice(message.text, true);
          }
        }
      }
    }
  }, [heading, isVoxActive, triggerSource, freqModulation, logVOXEvent, emfEvents]);

  const handleManualTrigger = useCallback(() => {
    const message = voxSynthesizer.generateMessage('manual', heading);
    if (message) {
      logVOXEvent(message.text, 'manual', heading);
      if (freqModulation) {
        voxSynthesizer.synthesizeVoice(message.text, true);
      }
    }
  }, [heading, freqModulation, logVOXEvent]);

  const handleClearMessages = () => {
    deleteVoxEvents();
    toast({ title: "VOX Messages Cleared", description: "All VOX messages have been deleted." });
  };

  const handleLanguageSelect = (language: string) => {
    setSelectedLanguage(language);
    setShowLanguageMenu(false);
    toast({ title: "Language Updated", description: `VOX language set to ${language}` });
  };

  const formatEventTime = (timestamp: Date | string): string => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const getDirectionLabel = (degrees: number | null | undefined): string => {
    if (degrees === null || degrees === undefined) return "";
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return `${directions[index]} ${Math.round(degrees)}°`;
  };

  return (
    <div className="p-4 space-y-4" data-testid="vox-communication">
      <div className="text-center mb-4">
        <h2 className="text-lg font-semibold text-vox mb-1" data-testid="vox-title">VOX Communication</h2>
        <p className="text-xs text-muted-foreground">Spirit Communication Interface</p>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isVoxActive ? 'bg-vox animate-pulse' : 'bg-secondary'}`} data-testid="vox-indicator" />
            <span className="text-sm font-medium" data-testid="vox-status">
              {isVoxActive ? "VOX Active" : "VOX Inactive"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Sensitivity:</span>
            <span className="text-sm font-mono text-vox" data-testid="vox-sensitivity">{sensitivity[0]}%</span>
          </div>
        </div>

        <div className="bg-secondary/30 rounded-lg p-4 min-h-[120px] mb-4">
          <div className="text-center text-muted-foreground text-sm mb-4" data-testid="vox-listening">
            {isVoxActive ? `Listening... Compass: ${direction} ${heading}°` : "VOX system disabled"}
          </div>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {voxEvents.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center">No VOX messages received yet. Click the microphone button or wait for sensor triggers.</p>
            ) : (
              voxEvents.slice(0, 5).map((event) => {
                const metadata = event.metadata as { message?: string; triggerType?: string } | null;
                return (
                  <div key={event.id} className="bg-vox/20 rounded p-2 border-l-2 border-vox" data-testid={`vox-message-${event.id}`}>
                    <div className="text-sm font-mono text-vox" data-testid={`message-text-${event.id}`}>
                      "{metadata?.message || event.description}"
                    </div>
                    <div className="text-xs text-muted-foreground mt-1" data-testid={`message-metadata-${event.id}`}>
                      {formatEventTime(event.timestamp)} • {metadata?.triggerType || 'unknown'} trigger {event.direction ? `at ${getDirectionLabel(event.direction)}` : ''}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="flex items-center justify-center gap-4 relative">
          <div className="relative">
            <Button
              variant="secondary"
              size="icon"
              className="w-12 h-12 rounded-full"
              onClick={() => setShowLanguageMenu(!showLanguageMenu)}
              data-testid="button-language-pack"
              title={`Language: ${selectedLanguage}`}
            >
              <Globe className="w-5 h-5" />
            </Button>
            {showLanguageMenu && (
              <div className="absolute top-14 left-0 bg-card border border-border rounded-lg shadow-lg z-50" data-testid="language-menu">
                {LANGUAGES.map(lang => (
                  <button
                    key={lang}
                    onClick={() => handleLanguageSelect(lang)}
                    className={`block w-full text-left px-4 py-2 text-sm hover:bg-secondary ${selectedLanguage === lang ? 'text-vox font-semibold' : ''}`}
                    data-testid={`language-option-${lang}`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button
            variant={isVoxActive ? "default" : "secondary"}
            size="icon"
            className={`w-16 h-16 rounded-full ${isVoxActive ? 'bg-vox hover:bg-vox/80' : ''}`}
            onClick={() => {
              if (triggerSource === 'manual' && isVoxActive) {
                handleManualTrigger();
              } else {
                setFeatureActive('vox', !features.vox);
              }
            }}
            data-testid="button-toggle-vox"
          >
            <Mic className={`w-6 h-6 ${isVoxActive ? 'text-background' : ''}`} />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="w-12 h-12 rounded-full"
            onClick={handleClearMessages}
            data-testid="button-clear-vox"
            title="Clear all VOX messages"
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-lg p-4 border border-border">
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Settings className="w-4 h-4 text-vox" />
          VOX Configuration
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm">Sensitivity</span>
            <div className="flex items-center gap-2 w-32">
              <Slider
                value={sensitivity}
                onValueChange={setSensitivity}
                max={100}
                min={10}
                step={5}
                className="flex-1"
                data-testid="slider-sensitivity"
              />
              <span className="text-xs text-muted-foreground font-mono w-8">{sensitivity[0]}%</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Dictionary Size</span>
            <Select value={dictionarySize} onValueChange={setDictionarySize}>
              <SelectTrigger className="w-40" data-testid="select-dictionary-size">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small (300 words)</SelectItem>
                <SelectItem value="medium">Medium (1000 words)</SelectItem>
                <SelectItem value="large">Large (3000 words)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Trigger Source</span>
            <Select value={triggerSource} onValueChange={setTriggerSource}>
              <SelectTrigger className="w-40" data-testid="select-trigger-source">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="compass-emf">Compass + EMF</SelectItem>
                <SelectItem value="emf-only">EMF Only</SelectItem>
                <SelectItem value="audio">Audio Anomalies</SelectItem>
                <SelectItem value="manual">Manual Trigger</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Frequency Modulation</span>
            <div className="flex items-center gap-2">
              <Switch 
                checked={freqModulation} 
                onCheckedChange={setFreqModulation}
                data-testid="switch-freq-modulation"
              />
              <span className="text-xs text-muted-foreground">Ghost frequency tones</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
