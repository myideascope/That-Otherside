import { Mic, MessageCircle, Target, Camera, BookOpen } from "lucide-react";

interface BottomNavigationProps {
  activeTab: string;
  onTabChange: (tab: "evp" | "vox" | "radar" | "sls" | "journal") => void;
}

export default function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  const tabs = [
    { id: "evp", icon: Mic, label: "EVP", color: "text-evp" },
    { id: "vox", icon: MessageCircle, label: "VOX", color: "text-vox" },
    { id: "radar", icon: Target, label: "Radar", color: "text-radar" },
    { id: "sls", icon: Camera, label: "SLS", color: "text-sls" },
    { id: "journal", icon: BookOpen, label: "Journal", color: "text-primary" },
  ] as const;

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-card border-t border-border p-2" data-testid="bottom-navigation">
      <div className="flex items-center justify-around">
        {tabs.map(({ id, icon: Icon, label, color }) => (
          <button
            key={id}
            onClick={() => onTabChange(id as any)}
            className={`flex flex-col items-center p-2 transition-colors ${
              activeTab === id
                ? `${color} tab-button active`
                : "text-muted-foreground hover:text-primary"
            }`}
            data-testid={`tab-${id}`}
          >
            <Icon className="w-5 h-5 mb-1" />
            <span className="text-xs">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
