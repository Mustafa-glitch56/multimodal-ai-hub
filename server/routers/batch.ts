import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createBatchJob,
  getBatchJob,
  getUserBatchJobs,
  updateBatchJob,
  createQueueTask,
  getBatchTasks,
  updateQueueTask,
  createBatchStatistics,
  getBatchStatistics,
  calculateBatchProgress,
  getQueueStats,
  getPendingTasks,
} from "../db.batch";

export const batchRouter = router({
  createBatch: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(255),
        description: z.string().optional(),
        type: z.enum(["image_batch", "video_batch", "audio_batch", "mixed_batch"]),
        tasks: z.array(
          z.object({
            prompt: z.string().min(1),
            parameters: z.record(z.string(), z.any()).optional(),
            priority: z.number().default(5),
          })
        ),
        projectId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Create batch job
        const batchResult = await createBatchJob({
          userId: ctx.user.id,
          projectId: input.projectId || undefined,
          name: input.name,
          description: input.description,
          type: input.type,
          status: "queued",
          totalTasks: input.tasks.length,
          completedTasks: 0,
          failedTasks: 0,
          overallProgress: 0,
          priority: 5,
        } as any);

        const batchId = (batchResult as any).insertId;

        // Create queue tasks
        for (let i = 0; i < input.tasks.length; i++) {
          const task = input.tasks[i];
          await createQueueTask({
            batchJobId: batchId,
            userId: ctx.user.id,
            taskIndex: i,
            type: input.type.includes("image")
              ? "image_generation"
              : input.type.includes("video")
                ? "video_generation"
                : input.type.includes("audio")
                  ? "audio_generation"
                  : "image_generation",
            prompt: task.prompt,
            parameters: task.parameters,
            status: "pending",
            progress: 0,
            priority: task.priority,
            maxRetries: 3,
          });
        }

        // Create statistics record
        await createBatchStatistics({
          batchJobId: batchId,
          userId: ctx.user.id,
          totalTokensUsed: 0,
          successRate: 0,
          failureRate: 0,
        });

        return {
          success: true,
          batchId,
          totalTasks: input.tasks.length,
        };
      } catch (error) {
        console.error("Batch creation error:", error);
        throw new Error(`Failed to create batch: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  getBatch: protectedProcedure
    .input(z.object({ batchId: z.number() }))
    .query(async ({ ctx, input }) => {
      const batch = await getBatchJob(input.batchId);

      if (!batch || batch.userId !== ctx.user.id) {
        throw new Error("Batch not found or unauthorized");
      }

      const progress = await calculateBatchProgress(input.batchId);
      const tasks = await getBatchTasks(input.batchId);
      const stats = await getBatchStatistics(input.batchId);

      return {
        batch,
        progress,
        tasks,
        stats,
      };
    }),

  getUserBatches: protectedProcedure
    .input(z.object({ limit: z.number().default(20) }))
    .query(async ({ ctx, input }) => {
      const batches = await getUserBatchJobs(ctx.user.id, input.limit);
      return batches;
    }),

  updateBatchStatus: protectedProcedure
    .input(
      z.object({
        batchId: z.number(),
        status: z.enum(["queued", "processing", "completed", "failed", "paused", "cancelled"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const batch = await getBatchJob(input.batchId);

      if (!batch || batch.userId !== ctx.user.id) {
        throw new Error("Batch not found or unauthorized");
      }

      await updateBatchJob(input.batchId, {
        status: input.status,
        startedAt: input.status === "processing" ? new Date().toISOString() : batch.startedAt,
        completedAt: input.status === "completed" ? new Date().toISOString() : batch.completedAt,
      });

      return { success: true };
    }),

  getQueueStats: protectedProcedure.query(async ({ ctx }) => {
    return await getQueueStats(ctx.user.id);
  }),

  getPendingTasks: protectedProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async () => {
      return await getPendingTasks();
    }),

  retryTask: protectedProcedure
    .input(z.object({ taskId: z.number() }))
    .mutation(async ({ input }) => {
      await updateQueueTask(input.taskId, {
        status: "pending",
        retryCount: 1,
        errorMessage: null,
      });

      return { success: true };
    }),

  cancelBatch: protectedProcedure
    .input(z.object({ batchId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const batch = await getBatchJob(input.batchId);

      if (!batch || batch.userId !== ctx.user.id) {
        throw new Error("Batch not found or unauthorized");
      }

      await updateBatchJob(input.batchId, {
        status: "cancelled",
      });

      return { success: true };
    }),

  pauseBatch: protectedProcedure
    .input(z.object({ batchId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const batch = await getBatchJob(input.batchId);

      if (!batch || batch.userId !== ctx.user.id) {
        throw new Error("Batch not found or unauthorized");
      }

      await updateBatchJob(input.batchId, {
        status: "paused",
      });

      return { success: true };
    }),

  resumeBatch: protectedProcedure
    .input(z.object({ batchId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const batch = await getBatchJob(input.batchId);

      if (!batch || batch.userId !== ctx.user.id) {
        throw new Error("Batch not found or unauthorized");
      }

      await updateBatchJob(input.batchId, {
        status: "processing",
      });

      return { success: true };
    }),
});
