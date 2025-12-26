import { type Session, type SessionEvent, type VoxMessage, type SLSDetection } from "@shared/schema";

export interface SessionData {
  session: Session;
  events: SessionEvent[];
  voxMessages: VoxMessage[];
  slsDetections: SLSDetection[];
  audioFiles: { [key: string]: Blob };
  videoFiles: { [key: string]: Blob };
}

export class SessionManager {
  private dbName = 'OtherSideDB';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object stores
        if (!db.objectStoreNames.contains('sessions')) {
          db.createObjectStore('sessions', { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains('sessionEvents')) {
          const eventsStore = db.createObjectStore('sessionEvents', { keyPath: 'id' });
          eventsStore.createIndex('sessionId', 'sessionId', { unique: false });
        }

        if (!db.objectStoreNames.contains('voxMessages')) {
          const voxStore = db.createObjectStore('voxMessages', { keyPath: 'id' });
          voxStore.createIndex('sessionId', 'sessionId', { unique: false });
        }

        if (!db.objectStoreNames.contains('slsDetections')) {
          const slsStore = db.createObjectStore('slsDetections', { keyPath: 'id' });
          slsStore.createIndex('sessionId', 'sessionId', { unique: false });
        }

        if (!db.objectStoreNames.contains('audioFiles')) {
          db.createObjectStore('audioFiles', { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains('videoFiles')) {
          db.createObjectStore('videoFiles', { keyPath: 'id' });
        }
      };
    });
  }

  async saveSession(sessionData: SessionData): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const transaction = this.db.transaction(['sessions', 'sessionEvents', 'voxMessages', 'slsDetections', 'audioFiles', 'videoFiles'], 'readwrite');

    // Save session
    await this.putData(transaction.objectStore('sessions'), sessionData.session);

    // Save events
    for (const event of sessionData.events) {
      await this.putData(transaction.objectStore('sessionEvents'), event);
    }

    // Save VOX messages
    for (const message of sessionData.voxMessages) {
      await this.putData(transaction.objectStore('voxMessages'), message);
    }

    // Save SLS detections
    for (const detection of sessionData.slsDetections) {
      await this.putData(transaction.objectStore('slsDetections'), detection);
    }

    // Save audio files
    for (const [id, blob] of Object.entries(sessionData.audioFiles)) {
      await this.putData(transaction.objectStore('audioFiles'), { id, data: blob });
    }

    // Save video files
    for (const [id, blob] of Object.entries(sessionData.videoFiles)) {
      await this.putData(transaction.objectStore('videoFiles'), { id, data: blob });
    }

    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async loadSession(sessionId: string): Promise<SessionData | null> {
    if (!this.db) throw new Error('Database not initialized');

    const transaction = this.db.transaction(['sessions', 'sessionEvents', 'voxMessages', 'slsDetections', 'audioFiles', 'videoFiles'], 'readonly');

    try {
      const session = await this.getData(transaction.objectStore('sessions'), sessionId);
      if (!session) return null;

      const events = await this.getDataByIndex(transaction.objectStore('sessionEvents'), 'sessionId', sessionId);
      const voxMessages = await this.getDataByIndex(transaction.objectStore('voxMessages'), 'sessionId', sessionId);
      const slsDetections = await this.getDataByIndex(transaction.objectStore('slsDetections'), 'sessionId', sessionId);

      // Load audio and video files (simplified for this example)
      const audioFiles: { [key: string]: Blob } = {};
      const videoFiles: { [key: string]: Blob } = {};

      return {
        session,
        events,
        voxMessages,
        slsDetections,
        audioFiles,
        videoFiles
      };
    } catch (error) {
      console.error('Error loading session:', error);
      return null;
    }
  }

  async exportSessionData(sessionId: string, format: 'json' | 'zip' = 'json'): Promise<Blob> {
    const sessionData = await this.loadSession(sessionId);
    if (!sessionData) throw new Error('Session not found');

    if (format === 'json') {
      const exportData = {
        ...sessionData,
        audioFiles: {}, // Would need to convert blobs to base64
        videoFiles: {}  // Would need to convert blobs to base64
      };
      
      const jsonString = JSON.stringify(exportData, null, 2);
      return new Blob([jsonString], { type: 'application/json' });
    }

    // For ZIP format, would need a ZIP library
    throw new Error('ZIP export not implemented');
  }

  private putData(store: IDBObjectStore, data: any): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = store.put(data);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  private getData(store: IDBObjectStore, key: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  private getDataByIndex(store: IDBObjectStore, indexName: string, key: string): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const index = store.index(indexName);
      const request = index.getAll(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
}

export const sessionManager = new SessionManager();
