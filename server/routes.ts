import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertSessionSchema, insertSessionEventSchema, insertVoxMessageSchema, insertSLSDetectionSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Session management routes
  app.post("/api/sessions", async (req, res) => {
    try {
      const sessionData = insertSessionSchema.parse(req.body);
      const session = await storage.createSession(sessionData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ error: "Invalid session data" });
    }
  });

  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch session" });
    }
  });

  app.put("/api/sessions/:id", async (req, res) => {
    try {
      const updates = req.body;
      const session = await storage.updateSession(req.params.id, updates);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to update session" });
    }
  });

  app.post("/api/sessions/:id/end", async (req, res) => {
    try {
      const session = await storage.endSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to end session" });
    }
  });

  app.get("/api/sessions", async (req, res) => {
    try {
      const sessions = await storage.getActiveSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  // Session events routes
  app.post("/api/sessions/:sessionId/events", async (req, res) => {
    try {
      const eventData = insertSessionEventSchema.parse({
        ...req.body,
        sessionId: req.params.sessionId
      });
      const event = await storage.createSessionEvent(eventData);
      res.json(event);
    } catch (error) {
      res.status(400).json({ error: "Invalid event data" });
    }
  });

  app.get("/api/sessions/:sessionId/events", async (req, res) => {
    try {
      const events = await storage.getSessionEvents(req.params.sessionId);
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  app.delete("/api/sessions/:sessionId/events/:type", async (req, res) => {
    try {
      const deletedCount = await storage.deleteEventsByType(req.params.sessionId, req.params.type);
      res.json({ deletedCount });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete events" });
    }
  });

  // VOX messages routes
  app.post("/api/sessions/:sessionId/vox", async (req, res) => {
    try {
      const messageData = insertVoxMessageSchema.parse({
        ...req.body,
        sessionId: req.params.sessionId
      });
      const message = await storage.createVoxMessage(messageData);
      res.json(message);
    } catch (error) {
      res.status(400).json({ error: "Invalid VOX message data" });
    }
  });

  app.get("/api/sessions/:sessionId/vox", async (req, res) => {
    try {
      const messages = await storage.getVoxMessages(req.params.sessionId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch VOX messages" });
    }
  });

  // SLS detections routes
  app.post("/api/sessions/:sessionId/sls", async (req, res) => {
    try {
      const detectionData = insertSLSDetectionSchema.parse({
        ...req.body,
        sessionId: req.params.sessionId
      });
      const detection = await storage.createSLSDetection(detectionData);
      res.json(detection);
    } catch (error) {
      res.status(400).json({ error: "Invalid SLS detection data" });
    }
  });

  app.get("/api/sessions/:sessionId/sls", async (req, res) => {
    try {
      const detections = await storage.getSLSDetections(req.params.sessionId);
      res.json(detections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch SLS detections" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('Client connected to WebSocket');

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        // Broadcast to all connected clients
        wss.clients.forEach((client) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
          }
        });
      } catch (error) {
        console.error('Invalid WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected from WebSocket');
    });
  });

  return httpServer;
}
