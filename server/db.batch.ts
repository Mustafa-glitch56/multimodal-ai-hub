import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { batchJobs, queueTasks, batchStatistics, InsertBatchJob, InsertQueueTask, InsertBatchStatistic } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

function getDb() {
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

export async function createBatchJob(batchData: InsertBatchJob) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(batchJobs).values(batchData);
  return result;
}

export async function getBatchJob(batchId: number) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(batchJobs)
    .where(eq(batchJobs.id, batchId))
    .limit(1);

  return result[0] || null;
}

export async function getUserBatchJobs(userId: number, limit = 20) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(batchJobs)
    .where(eq(batchJobs.userId, userId))
    .orderBy((t) => t.createdAt)
    .limit(limit);

  return result;
}

export async function updateBatchJob(batchId: number, updates: Partial<InsertBatchJob>) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(batchJobs)
    .set({
      ...updates,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(batchJobs.id, batchId));
}

export async function createQueueTask(taskData: InsertQueueTask) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(queueTasks).values(taskData);
  return result;
}

export async function getQueueTask(taskId: number) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(queueTasks)
    .where(eq(queueTasks.id, taskId))
    .limit(1);

  return result[0] || null;
}

export async function getBatchTasks(batchId: number) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(queueTasks)
    .where(eq(queueTasks.batchJobId, batchId))
    .orderBy((t) => t.taskIndex);

  return result;
}

export async function getPendingTasks(limit = 10) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(queueTasks)
    .where(eq(queueTasks.status, "pending"))
    .orderBy((t) => t.priority)
    .limit(limit);

  return result;
}

export async function updateQueueTask(taskId: number, updates: Partial<InsertQueueTask>) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(queueTasks)
    .set({
      ...updates,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(queueTasks.id, taskId));
}

export async function createBatchStatistics(statsData: InsertBatchStatistic) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(batchStatistics).values(statsData);
  return result;
}

export async function getBatchStatistics(batchId: number) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(batchStatistics)
    .where(eq(batchStatistics.batchJobId, batchId))
    .limit(1);

  return result[0] || null;
}

export async function updateBatchStatistics(batchId: number, updates: Partial<InsertBatchStatistic>) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(batchStatistics)
    .set({
      ...updates,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(batchStatistics.batchJobId, batchId));
}

export async function calculateBatchProgress(batchId: number) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  const batch = await getBatchJob(batchId);
  if (!batch) return null;

  const tasks = await getBatchTasks(batchId);
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const failedTasks = tasks.filter((t) => t.status === "failed").length;
  const progress = Math.round((completedTasks / batch.totalTasks) * 100);

  return {
    totalTasks: batch.totalTasks,
    completedTasks,
    failedTasks,
    pendingTasks: batch.totalTasks - completedTasks - failedTasks,
    progress,
    successRate: (completedTasks / batch.totalTasks) * 100,
    failureRate: (failedTasks / batch.totalTasks) * 100,
  };
}

export async function getQueueStats(userId: number) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  const userBatches = await db
    .select()
    .from(batchJobs)
    .where(eq(batchJobs.userId, userId));

  const processingBatches = userBatches.filter((b) => b.status === "processing").length;
  const queuedBatches = userBatches.filter((b) => b.status === "queued").length;
  const completedBatches = userBatches.filter((b) => b.status === "completed").length;
  const failedBatches = userBatches.filter((b) => b.status === "failed").length;

  return {
    total: userBatches.length,
    processing: processingBatches,
    queued: queuedBatches,
    completed: completedBatches,
    failed: failedBatches,
  };
}
