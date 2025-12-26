import { 
  type Session, 
  type InsertSession,
  type SessionEvent,
  type InsertSessionEvent,
  type VoxMessage,
  type InsertVoxMessage,
  type SLSDetection,
  type InsertSLSDetection
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Session management
  createSession(session: InsertSession): Promise<Session>;
  getSession(id: string): Promise<Session | undefined>;
  updateSession(id: string, updates: Partial<Session>): Promise<Session | undefined>;
  getActiveSessions(): Promise<Session[]>;
  endSession(id: string): Promise<Session | undefined>;

  // Session events
  createSessionEvent(event: InsertSessionEvent): Promise<SessionEvent>;
  getSessionEvents(sessionId: string): Promise<SessionEvent[]>;
  deleteEventsByType(sessionId: string, type: string): Promise<number>;
  
  // VOX messages
  createVoxMessage(message: InsertVoxMessage): Promise<VoxMessage>;
  getVoxMessages(sessionId: string): Promise<VoxMessage[]>;
  
  // SLS detections
  createSLSDetection(detection: InsertSLSDetection): Promise<SLSDetection>;
  getSLSDetections(sessionId: string): Promise<SLSDetection[]>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, Session>;
  private sessionEvents: Map<string, SessionEvent>;
  private voxMessages: Map<string, VoxMessage>;
  private slsDetections: Map<string, SLSDetection>;

  constructor() {
    this.sessions = new Map();
    this.sessionEvents = new Map();
    this.voxMessages = new Map();
    this.slsDetections = new Map();
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const session: Session = { 
      ...insertSession,
      location: insertSession.location ? {
        lat: insertSession.location.lat,
        lng: insertSession.location.lng,
        address: insertSession.location.address as string | undefined
      } : null,
      notes: insertSession.notes || null,
      environmentalData: insertSession.environmentalData ? {
        temperature: insertSession.environmentalData.temperature as number | undefined,
        emf: insertSession.environmentalData.emf as number | undefined,
        noise: insertSession.environmentalData.noise as number | undefined
      } : null,
      id,
      startTime: new Date(),
      endTime: null,
      duration: null,
      isActive: true
    };
    this.sessions.set(id, session);
    return session;
  }

  async getSession(id: string): Promise<Session | undefined> {
    return this.sessions.get(id);
  }

  async updateSession(id: string, updates: Partial<Session>): Promise<Session | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.sessions.set(id, updatedSession);
    return updatedSession;
  }

  async getActiveSessions(): Promise<Session[]> {
    return Array.from(this.sessions.values()).filter(session => session.isActive);
  }

  async endSession(id: string): Promise<Session | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;

    const endTime = new Date();
    const duration = session.startTime ? (endTime.getTime() - session.startTime.getTime()) / 1000 : 0;
    
    const updatedSession = { 
      ...session, 
      endTime,
      duration,
      isActive: false 
    };
    this.sessions.set(id, updatedSession);
    return updatedSession;
  }

  async createSessionEvent(insertEvent: InsertSessionEvent): Promise<SessionEvent> {
    const id = randomUUID();
    const event: SessionEvent = { 
      ...insertEvent,
      metadata: insertEvent.metadata || null,
      direction: insertEvent.direction || null,
      confidence: insertEvent.confidence || null,
      audioData: insertEvent.audioData || null,
      videoData: insertEvent.videoData || null,
      description: insertEvent.description || null,
      id,
      timestamp: new Date()
    };
    this.sessionEvents.set(id, event);
    return event;
  }

  async getSessionEvents(sessionId: string): Promise<SessionEvent[]> {
    return Array.from(this.sessionEvents.values())
      .filter(event => event.sessionId === sessionId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async deleteEventsByType(sessionId: string, type: string): Promise<number> {
    let deletedCount = 0;
    const keysToDelete: string[] = [];
    
    this.sessionEvents.forEach((event, key) => {
      if (event.sessionId === sessionId && event.type === type) {
        keysToDelete.push(key);
        deletedCount++;
      }
    });
    
    keysToDelete.forEach(key => this.sessionEvents.delete(key));
    return deletedCount;
  }

  async createVoxMessage(insertMessage: InsertVoxMessage): Promise<VoxMessage> {
    const id = randomUUID();
    const message: VoxMessage = { 
      ...insertMessage,
      confidence: insertMessage.confidence || null,
      triggerDirection: insertMessage.triggerDirection || null,
      id,
      timestamp: new Date()
    };
    this.voxMessages.set(id, message);
    return message;
  }

  async getVoxMessages(sessionId: string): Promise<VoxMessage[]> {
    return Array.from(this.voxMessages.values())
      .filter(message => message.sessionId === sessionId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async createSLSDetection(insertDetection: InsertSLSDetection): Promise<SLSDetection> {
    const id = randomUUID();
    const detection: SLSDetection = { 
      ...insertDetection,
      direction: insertDetection.direction || null,
      confidence: insertDetection.confidence || null,
      skeletonData: insertDetection.skeletonData ? {
        joints: insertDetection.skeletonData.joints as Array<{ x: number; y: number; confidence: number }>,
        boundingBox: insertDetection.skeletonData.boundingBox
      } : null,
      snapshotData: insertDetection.snapshotData || null,
      id,
      timestamp: new Date()
    };
    this.slsDetections.set(id, detection);
    return detection;
  }

  async getSLSDetections(sessionId: string): Promise<SLSDetection[]> {
    return Array.from(this.slsDetections.values())
      .filter(detection => detection.sessionId === sessionId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }
}

export const storage = new MemStorage();
