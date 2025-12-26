interface SkeletonJoint {
  x: number;
  y: number;
  confidence: number;
}

interface SkeletonData {
  joints: SkeletonJoint[];
  connections: number[][];
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  confidence: number;
}

export class SLSTracker {
  private canvas: HTMLCanvasElement | null = null;
  private context: CanvasRenderingContext2D | null = null;
  private isTracking: boolean = false;
  private minConfidence: number = 0.75;
  private minSize: number = 50; // Minimum bounding box size

  initialize(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
  }

  setConfidenceThreshold(confidence: number): void {
    this.minConfidence = confidence / 100;
  }

  setMinimumSize(size: 'small' | 'medium' | 'large'): void {
    const sizeMap = {
      small: 30,
      medium: 50,
      large: 80
    };
    this.minSize = sizeMap[size];
  }

  startTracking(): void {
    this.isTracking = true;
  }

  stopTracking(): void {
    this.isTracking = false;
  }

  // Simulate skeleton detection (in real implementation, this would use ML models)
  detectSkeleton(videoFrame: ImageData): SkeletonData[] {
    if (!this.isTracking) return [];

    // Simulate detection with random chance
    if (Math.random() < 0.3) { // 30% chance of detection
      return [this.generateMockSkeleton()];
    }

    return [];
  }

  private generateMockSkeleton(): SkeletonData {
    const centerX = 160 + (Math.random() - 0.5) * 100;
    const centerY = 120 + (Math.random() - 0.5) * 80;
    
    // Define skeleton joints (simplified human skeleton)
    const joints: SkeletonJoint[] = [
      { x: centerX, y: centerY - 60, confidence: 0.9 }, // Head
      { x: centerX, y: centerY - 40, confidence: 0.8 }, // Neck
      { x: centerX, y: centerY, confidence: 0.7 }, // Torso center
      { x: centerX - 20, y: centerY - 30, confidence: 0.6 }, // Left shoulder
      { x: centerX - 40, y: centerY - 10, confidence: 0.5 }, // Left elbow
      { x: centerX + 20, y: centerY - 30, confidence: 0.6 }, // Right shoulder
      { x: centerX + 40, y: centerY - 10, confidence: 0.5 }, // Right elbow
      { x: centerX - 10, y: centerY + 40, confidence: 0.4 }, // Left hip
      { x: centerX - 15, y: centerY + 80, confidence: 0.3 }, // Left knee
      { x: centerX + 10, y: centerY + 40, confidence: 0.4 }, // Right hip
      { x: centerX + 15, y: centerY + 80, confidence: 0.3 }, // Right knee
    ];

    // Define connections between joints
    const connections: number[][] = [
      [0, 1], // Head to neck
      [1, 2], // Neck to torso
      [1, 3], // Neck to left shoulder
      [3, 4], // Left shoulder to elbow
      [1, 5], // Neck to right shoulder
      [5, 6], // Right shoulder to elbow
      [2, 7], // Torso to left hip
      [7, 8], // Left hip to knee
      [2, 9], // Torso to right hip
      [9, 10], // Right hip to knee
    ];

    // Calculate bounding box
    const xs = joints.map(j => j.x);
    const ys = joints.map(j => j.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const boundingBox = {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY
    };

    // Calculate overall confidence
    const avgConfidence = joints.reduce((sum, joint) => sum + joint.confidence, 0) / joints.length;

    return {
      joints,
      connections,
      boundingBox,
      confidence: avgConfidence
    };
  }

  // Filter detections based on confidence and size
  filterDetections(detections: SkeletonData[]): SkeletonData[] {
    return detections.filter(detection => {
      const { confidence, boundingBox } = detection;
      const size = Math.max(boundingBox.width, boundingBox.height);
      
      return confidence >= this.minConfidence && size >= this.minSize;
    });
  }

  // Render skeleton overlay on canvas
  renderSkeleton(detection: SkeletonData): void {
    if (!this.context || !this.canvas) return;

    const { joints, connections } = detection;
    
    this.context.strokeStyle = 'hsl(120, 100%, 50%)';
    this.context.fillStyle = 'hsl(120, 100%, 50%)';
    this.context.lineWidth = 2;

    // Draw connections
    connections.forEach(([startIdx, endIdx]) => {
      const start = joints[startIdx];
      const end = joints[endIdx];
      
      if (start && end) {
        this.context!.beginPath();
        this.context!.moveTo(start.x, start.y);
        this.context!.lineTo(end.x, end.y);
        this.context!.stroke();
      }
    });

    // Draw joints
    joints.forEach((joint, index) => {
      const radius = joint.confidence * 5;
      this.context!.beginPath();
      this.context!.arc(joint.x, joint.y, radius, 0, 2 * Math.PI);
      this.context!.fill();
      
      // Add glow effect
      this.context!.shadowBlur = 10;
      this.context!.shadowColor = 'hsl(120, 100%, 50%)';
      this.context!.fill();
      this.context!.shadowBlur = 0;
    });
  }

  dispose(): void {
    this.isTracking = false;
    this.canvas = null;
    this.context = null;
  }
}
