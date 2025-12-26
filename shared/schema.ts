import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, json, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  startTime: timestamp("start_time").notNull().defaultNow(),
  endTime: timestamp("end_time"),
  duration: real("duration"), // in seconds
  location: json("location").$type<{ lat: number; lng: number; address?: string }>(),
  notes: text("notes"),
  environmentalData: json("environmental_data").$type<{
    temperature?: number;
    emf?: number;
    noise?: number;
  }>(),
  isActive: boolean("is_active").default(true),
});

export const sessionEvents = pgTable("session_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => sessions.id).notNull(),
  type: text("type").notNull(), // 'evp', 'vox', 'emf', 'sls', 'manual'
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  direction: real("direction"), // compass direction in degrees
  confidence: real("confidence"), // 0-1 confidence score
  metadata: json("metadata").$type<Record<string, any>>(),
  audioData: text("audio_data"), // base64 encoded audio
  videoData: text("video_data"), // base64 encoded video
  description: text("description"),
});

export const voxMessages = pgTable("vox_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => sessions.id).notNull(),
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  triggerType: text("trigger_type").notNull(), // 'compass', 'emf', 'audio', 'manual'
  triggerDirection: real("trigger_direction"),
  confidence: real("confidence"),
});

export const slsDetections = pgTable("sls_detections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => sessions.id).notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  direction: real("direction"),
  confidence: real("confidence"),
  skeletonData: json("skeleton_data").$type<{
    joints: Array<{ x: number; y: number; confidence: number }>;
    boundingBox: { x: number; y: number; width: number; height: number };
  }>(),
  snapshotData: text("snapshot_data"), // base64 encoded image
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
});

export const insertSessionEventSchema = createInsertSchema(sessionEvents).omit({
  id: true,
});

export const insertVoxMessageSchema = createInsertSchema(voxMessages).omit({
  id: true,
});

export const insertSLSDetectionSchema = createInsertSchema(slsDetections).omit({
  id: true,
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type SessionEvent = typeof sessionEvents.$inferSelect;
export type InsertSessionEvent = z.infer<typeof insertSessionEventSchema>;
export type VoxMessage = typeof voxMessages.$inferSelect;
export type InsertVoxMessage = z.infer<typeof insertVoxMessageSchema>;
export type SLSDetection = typeof slsDetections.$inferSelect;
export type InsertSLSDetection = z.infer<typeof insertSLSDetectionSchema>;
