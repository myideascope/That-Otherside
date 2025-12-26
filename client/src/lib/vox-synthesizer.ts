interface VoxMessage {
  text: string;
  confidence: number;
  triggerType: 'compass' | 'emf' | 'audio' | 'manual';
  direction?: number;
}

export class VoxSynthesizer {
  private wordBank: string[] = [];
  private isActive: boolean = false;
  private sensitivity: number = 0.75;
  private audioContext: AudioContext | null = null;

  constructor() {
    this.loadWordBank();
  }

  private loadWordBank(): void {
    // Common paranormal investigation vocabulary
    this.wordBank = [
      // Basic responses
      'YES', 'NO', 'MAYBE', 'HERE', 'THERE', 'HELLO', 'GOODBYE',
      
      // Emotions/states
      'COLD', 'WARM', 'ANGRY', 'SAD', 'HAPPY', 'AFRAID', 'LOST', 'HELP',
      
      // Actions
      'GO', 'STAY', 'COME', 'LEAVE', 'LOOK', 'LISTEN', 'TOUCH', 'MOVE',
      
      // People/relationships
      'MOTHER', 'FATHER', 'CHILD', 'FAMILY', 'FRIEND', 'STRANGER',
      
      // Places
      'HOME', 'ROOM', 'DOOR', 'WINDOW', 'BASEMENT', 'ATTIC', 'OUTSIDE',
      
      // Time
      'NOW', 'BEFORE', 'AFTER', 'NIGHT', 'DAY', 'LONG', 'AGO',
      
      // Common phrases
      'HELP ME', 'GET OUT', 'OVER HERE', 'BEHIND YOU', 'WATCH OUT', 'I SEE YOU'
    ];
  }

  setDictionarySize(size: 'small' | 'medium' | 'large'): void {
    const sizeMap = {
      small: 300,
      medium: 1000, 
      large: 3000
    };
    
    // In a real implementation, this would load different sized dictionaries
    console.log(`Dictionary size set to ${size} (${sizeMap[size]} words)`);
  }

  setSensitivity(sensitivity: number): void {
    this.sensitivity = Math.max(0, Math.min(1, sensitivity / 100));
  }

  setActive(active: boolean): void {
    this.isActive = active;
  }

  // Generate VOX message based on trigger - ALWAYS returns a message if active
  generateMessage(triggerType: 'compass' | 'emf' | 'audio' | 'manual', direction?: number): VoxMessage | null {
    if (!this.isActive) return null;

    // Select words based on trigger type and context
    let possibleWords = [...this.wordBank];
    
    if (triggerType === 'compass' && direction !== undefined) {
      // Add direction-based context
      possibleWords = possibleWords.concat(['HERE', 'OVER HERE', 'BEHIND YOU', 'LOOK']);
    }
    
    if (triggerType === 'emf') {
      // EMF spikes might indicate stronger presence
      possibleWords = possibleWords.concat(['YES', 'HERE', 'HELLO', 'I SEE YOU']);
    }

    if (triggerType === 'manual') {
      // Manual trigger always works
      possibleWords = possibleWords.concat(['YES', 'HELLO', 'HERE', 'I SEE YOU', 'WATCH OUT']);
    }

    // Generate message (1-3 words)
    const messageLength = Math.random() < 0.7 ? 1 : Math.random() < 0.9 ? 2 : 3;
    const selectedWords: string[] = [];
    
    for (let i = 0; i < messageLength; i++) {
      const randomIndex = Math.floor(Math.random() * possibleWords.length);
      selectedWords.push(possibleWords[randomIndex]);
    }

    const text = selectedWords.join(' ');
    // Higher confidence for manual triggers
    const confidence = triggerType === 'manual' 
      ? 0.8 + Math.random() * 0.2 
      : Math.random() * 0.4 + 0.6;

    const message = {
      text,
      confidence,
      triggerType,
      direction
    };

    console.log('[VOX] Generated message:', message);
    return message;
  }

  // Synthesize speech with paranormal effects
  async synthesizeVoice(text: string, useFrequencyModulation: boolean = true): Promise<void> {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }

    try {
      // Use Web Speech API for basic synthesis
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.7; // Slower speech
      utterance.pitch = 0.6; // Lower pitch
      utterance.volume = 0.8;

      if (useFrequencyModulation) {
        // Add some distortion/modulation effects
        utterance.pitch = 0.4 + Math.random() * 0.4; // Vary pitch
        utterance.rate = 0.5 + Math.random() * 0.4; // Vary rate
      }

      speechSynthesis.speak(utterance);
      console.log('[VOX] Speaking:', text);
    } catch (error) {
      console.error('Voice synthesis failed:', error);
    }
  }

  dispose(): void {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}
