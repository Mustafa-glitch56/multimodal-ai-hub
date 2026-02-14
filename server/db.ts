import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  projects,
  mediaItems,
  generationTasks,
  galleryItems,
  audioConfigurations,
  userPreferences,
  generationHistory,
  mediaReferences,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Export db getter for direct access
export { getDb as db };

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date().toISOString();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date().toISOString();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Project queries
export async function createProject(
  userId: number,
  title: string,
  description?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(projects).values({
    userId,
    title,
    description,
    status: "draft",
  });

  return result;
}

export async function getUserProjects(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(desc(projects.createdAt));
}

export async function getProject(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, userId)))
    .limit(1);

  return result[0] || null;
}

// Media queries
export async function createMediaItem(
  userId: number,
  title: string,
  type: "image" | "video" | "audio",
  mediaUrl: string,
  mediaKey: string,
  projectId?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(mediaItems).values({
    userId,
    title,
    type,
    mediaUrl,
    mediaKey,
    projectId,
    generatedAt: new Date().toISOString(),
  });
}

export async function getProjectMedia(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(mediaItems)
    .where(eq(mediaItems.projectId, projectId))
    .orderBy(desc(mediaItems.createdAt));
}

export async function getUserMedia(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(mediaItems)
    .where(eq(mediaItems.userId, userId))
    .orderBy(desc(mediaItems.createdAt))
    .limit(limit);
}

// Generation task queries
export async function createGenerationTask(
  userId: number,
  type: "image_generation" | "video_generation" | "audio_generation" | "sound_effects",
  prompt: string,
  mediaId?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(generationTasks).values({
    userId,
    type,
    prompt,
    mediaId,
    status: "pending",
  });
}

export async function updateGenerationTask(
  taskId: number,
  updates: {
    status?: "pending" | "processing" | "completed" | "failed";
    progress?: number;
    apiResponse?: Record<string, unknown>;
    errorMessage?: string;
    completedAt?: string;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(generationTasks)
    .set(updates)
    .where(eq(generationTasks.id, taskId));
}

// Gallery queries
export async function addToGallery(
  mediaId: number,
  userId: number,
  title: string,
  description?: string,
  tags?: string[]
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(galleryItems).values({
    mediaId,
    userId,
    galleryTitle: title,
    galleryDescription: description,
    tags: tags ? JSON.stringify(tags) : null,
    isPublic: false,
  });
}

export async function getUserGallery(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(galleryItems)
    .where(eq(galleryItems.userId, userId))
    .orderBy(desc(galleryItems.addedAt));
}

// Audio configuration queries
export async function saveAudioConfiguration(
  userId: number,
  name: string,
  type: "tts" | "sound_effects",
  config: {
    language?: string;
    voiceId?: string;
    voiceName?: string;
    emotionalTone?: string;
    stability?: number;
    similarityBoost?: number;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(audioConfigurations).values({
    userId,
    name,
    type,
    language: config.language,
    voiceId: config.voiceId,
    voiceName: config.voiceName,
    emotionalTone: config.emotionalTone as any,
    stability: config.stability,
    similarityBoost: config.similarityBoost,
  });
}

export async function getUserAudioConfigs(userId: number, type?: "tts" | "sound_effects") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions = [eq(audioConfigurations.userId, userId)];
  if (type) {
    conditions.push(eq(audioConfigurations.type, type));
  }

  return await db
    .select()
    .from(audioConfigurations)
    .where(and(...conditions))
    .orderBy(desc(audioConfigurations.createdAt));
}

// User preferences queries
export async function getUserPreferences(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(userPreferences)
    .where(eq(userPreferences.userId, userId))
    .limit(1);

  return result[0] || null;
}

export async function updateUserPreferences(
  userId: number,
  preferences: Partial<typeof userPreferences.$inferInsert>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(userPreferences)
    .set(preferences)
    .where(eq(userPreferences.userId, userId));
}

// Generation history queries
export async function recordGenerationHistory(
  userId: number,
  type: "image_generation" | "video_generation" | "audio_generation" | "sound_effects",
  prompt: string,
  result: "success" | "failed",
  mediaId?: number,
  parameters?: Record<string, unknown>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(generationHistory).values({
    userId,
    type,
    prompt,
    result,
    mediaId,
    parameters: parameters ? JSON.stringify(parameters) : null,
  });
}

export async function getUserGenerationHistory(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(generationHistory)
    .where(eq(generationHistory.userId, userId))
    .orderBy(desc(generationHistory.generatedAt))
    .limit(limit);
}

// Media references queries
export async function addMediaReference(
  mediaId: number,
  referenceImageUrl: string,
  referenceImageKey: string,
  referenceType: "character" | "object" | "scene" | "style",
  description?: string,
  orderIndex = 0
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(mediaReferences).values({
    mediaId,
    referenceImageUrl,
    referenceImageKey,
    referenceType,
    description,
    orderIndex,
  });
}

export async function getMediaReferences(mediaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(mediaReferences)
    .where(eq(mediaReferences.mediaId, mediaId))
    .orderBy(mediaReferences.orderIndex);
}
