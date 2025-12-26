import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Wifi, Battery } from "lucide-react";
import EVPRecorder from "@/components/evp-recorder";
import VOXCommunication from "@/components/vox-communication";
import RadarDisplay from "@/components/radar-display";
import SLSDetection from "@/components/sls-detection";
import SessionJournal from "@/components/session-journal";
import BottomNavigation from "@/components/bottom-navigation";
import { useSessionStorage } from "@/hooks/use-session-storage";

type TabType = "evp" | "vox" | "radar" | "sls" | "journal";

export default function Investigation() {
  const [activeTab, setActiveTab] = useState<TabType>("evp");
  const [currentTime, setCurrentTime] = useState(new Date());
  const { currentSession, sessionDuration } = useSessionStorage();

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case "evp":
        return <EVPRecorder />;
      case "vox":
        return <VOXCommunication />;
      case "radar":
        return <RadarDisplay />;
      case "sls":
        return <SLSDetection />;
      case "journal":
        return <SessionJournal />;
      default:
        return <EVPRecorder />;
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-background relative overflow-hidden" data-testid="investigation-app">
      {/* Status Bar */}
      <div className="flex justify-between items-center px-4 py-2 text-xs text-muted-foreground bg-card/30">
        <span className="font-mono" data-testid="status-time">{formatTime(currentTime)}</span>
        <div className="flex items-center gap-1">
          <Wifi className="w-3 h-3" data-testid="icon-wifi" />
          <Battery className="w-3 h-3" data-testid="icon-battery" />
        </div>
      </div>

      {/* Header */}
      <header className="bg-card border-b border-border p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-primary" data-testid="app-title">OtherSide</h1>
            <p className="text-xs text-muted-foreground font-mono" data-testid="app-subtitle">
              {currentSession ? "Investigation Mode Active" : "Ready to Investigate"}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm font-mono text-accent" data-testid="session-duration">
              {currentSession ? formatDuration(sessionDuration) : "00:00:00"}
            </div>
            <div className="text-xs text-muted-foreground" data-testid="session-status">
              {currentSession ? "Session Active" : "No Session"}
            </div>
          </div>
        </div>
        
        {/* Environmental Data Bar */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <div className="bg-secondary/50 rounded px-2 py-1">
            <div className="font-mono text-accent" data-testid="env-temperature">68°F</div>
            <div className="text-muted-foreground">Temp</div>
          </div>
          <div className="bg-secondary/50 rounded px-2 py-1">
            <div className="font-mono text-primary" data-testid="env-emf">0.3 mG</div>
            <div className="text-muted-foreground">EMF</div>
          </div>
          <div className="bg-secondary/50 rounded px-2 py-1">
            <div className="font-mono text-evp" data-testid="env-noise">-42 dB</div>
            <div className="text-muted-foreground">Noise</div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative pb-20">
        {renderActiveTab()}
      </main>

      {/* Bottom Navigation */}
      <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
