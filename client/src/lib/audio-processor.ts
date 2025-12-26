export class AudioProcessor {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private gainNode: GainNode | null = null;

  async initialize(stream: MediaStream): Promise<void> {
    this.audioContext = new AudioContext();
    const source = this.audioContext.createMediaStreamSource(stream);
    
    // Create analyser for frequency analysis
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.8;

    // Create gain node for volume control
    this.gainNode = this.audioContext.createGain();

    // Connect nodes
    source.connect(this.gainNode);
    this.gainNode.connect(this.analyser);
  }

  getFrequencyData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(0);
    
    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);
    
    return dataArray;
  }

  getWaveformData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(0);
    
    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteTimeDomainData(dataArray);
    
    return dataArray;
  }

  // Detect potential EVP anomalies
  detectAnomalies(threshold: number = 0.7): boolean {
    const frequencyData = this.getFrequencyData();
    const average = frequencyData.reduce((sum, value) => sum + value, 0) / frequencyData.length;
    
    // Look for spikes in specific frequency ranges (300-3000Hz for human voice)
    const voiceRange = frequencyData.slice(10, 100); // Approximate voice frequency range
    const voiceAverage = voiceRange.reduce((sum, value) => sum + value, 0) / voiceRange.length;
    
    return voiceAverage > (average * threshold);
  }

  // Apply noise reduction filter
  applyNoiseReduction(stream: MediaStream): MediaStream {
    if (!this.audioContext) return stream;

    const source = this.audioContext.createMediaStreamSource(stream);
    const filter = this.audioContext.createBiquadFilter();
    const destination = this.audioContext.createMediaStreamDestination();

    // High-pass filter to remove low-frequency noise
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(100, this.audioContext.currentTime);
    filter.Q.setValueAtTime(1, this.audioContext.currentTime);

    source.connect(filter);
    filter.connect(destination);

    return destination.stream;
  }

  dispose(): void {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}
