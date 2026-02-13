import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { generateVideo, generateVideoWithCharacterConsistency } from "../_core/videoGeneration";
import { createMediaItem, createGenerationTask, updateGenerationTask, recordGenerationHistory, addMediaReference } from "../db";

export const videoRouter = router({
  generate: protectedProcedure
    .input(
      z.object({
        prompt: z.string().min(1).max(2000),
        projectId: z.number().optional(),
        options: z.object({
          resolution: z.enum(["720p", "1080p", "2K", "4K"]).optional(),
          frameRate: z.enum(["24fps", "30fps", "60fps", "120fps"]).optional(),
          duration: z.number().min(5).max(60).optional(),
          codec: z.enum(["h264", "h265", "vp9", "av1"]).optional(),
          bitrate: z.enum(["low", "medium", "high", "ultra"]).optional(),
          enableMotionBlur: z.boolean().optional(),
          enableColorGrading: z.boolean().optional(),
        }).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Create generation task
        const taskResult = await createGenerationTask(
          ctx.user.id,
          "video_generation",
          input.prompt,
          undefined
        );

        const taskId = (taskResult as any).insertId;

        // Generate video
        const result = await generateVideo({
          prompt: input.prompt,
          duration: input.options?.duration || 10,
          resolution: (input.options?.resolution || "1080p") as any,
          frameRate: input.options?.frameRate || "60fps",
          codec: input.options?.codec || "h265",
          bitrate: input.options?.bitrate || "high",
          enableMotionBlur: input.options?.enableMotionBlur ?? true,
          enableColorGrading: input.options?.enableColorGrading ?? true,
        });

        // Create media item
        const mediaResult = await createMediaItem(
          ctx.user.id,
          `Generated Video - ${input.prompt.substring(0, 50)}`,
          "video",
          result.videoUrl,
          `video_${result.taskId}`,
          input.projectId
        );

        const mediaId = (mediaResult as any).insertId;

        // Update task
        await updateGenerationTask(taskId, {
          status: "completed",
          progress: 100,
          completedAt: new Date().toISOString(),
        });

        // Record history
        await recordGenerationHistory(
          ctx.user.id,
          "video_generation",
          input.prompt,
          "success",
          mediaId,
          {
            duration: input.options?.duration || 10,
            resolution: input.options?.resolution || "1080p",
            frameRate: input.options?.frameRate || "60fps",
            codec: input.options?.codec || "h265",
            bitrate: input.options?.bitrate || "high",
          }
        );

        return {
          success: true,
          mediaId,
          taskId,
          videoUrl: result.videoUrl,
          prompt: input.prompt,
          duration: result.duration,
        };
      } catch (error) {
        console.error("Video generation error:", error);

        await recordGenerationHistory(
          ctx.user.id,
          "video_generation",
          input.prompt,
          "failed",
          undefined,
          { error: error instanceof Error ? error.message : "Unknown error" }
        );

        throw new Error(`Failed to generate video: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  generateWithCharacterConsistency: protectedProcedure
    .input(
      z.object({
        prompt: z.string().min(1).max(2000),
        duration: z.enum(["5", "10", "15", "20", "25", "30"]).default("10"),
        resolution: z.enum(["720p", "1080p", "4k"]).default("1080p"),
        characterReferences: z.array(
          z.object({
            imageUrl: z.string(),
            characterName: z.string(),
          })
        ),
        projectId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Create generation task
        const taskResult = await createGenerationTask(
          ctx.user.id,
          "video_generation",
          input.prompt,
          undefined
        );

        const taskId = (taskResult as any).insertId;

        // Generate video with character consistency
        const result = await generateVideoWithCharacterConsistency({
          prompt: input.prompt,
          duration: parseInt(input.duration) as any,
          resolution: input.resolution as any,
          characterReferences: input.characterReferences,
        });

        // Create media item
        const mediaResult = await createMediaItem(
          ctx.user.id,
          `Generated Video (Character Consistent) - ${input.prompt.substring(0, 50)}`,
          "video",
          result.videoUrl,
          `video_cref_${result.taskId}`,
          input.projectId
        );

        const mediaId = (mediaResult as any).insertId;

        // Add character references
        for (let i = 0; i < input.characterReferences.length; i++) {
          const ref = input.characterReferences[i];
          await addMediaReference(
            mediaId,
            ref.imageUrl,
            `ref_${i}`,
            "character",
            ref.characterName,
            i
          );
        }

        // Update task
        await updateGenerationTask(taskId, {
          status: "completed",
          progress: 100,
          completedAt: new Date().toISOString(),
        });

        // Record history
        await recordGenerationHistory(
          ctx.user.id,
          "video_generation",
          input.prompt,
          "success",
          mediaId,
          {
            duration: input.duration,
            resolution: input.resolution,
            characterConsistency: true,
            characterCount: input.characterReferences.length,
          }
        );

        return {
          success: true,
          mediaId,
          taskId,
          videoUrl: result.videoUrl,
          prompt: input.prompt,
          characterConsistency: true,
        };
      } catch (error) {
        console.error("Video generation with character consistency error:", error);

        await recordGenerationHistory(
          ctx.user.id,
          "video_generation",
          input.prompt,
          "failed",
          undefined,
          { error: error instanceof Error ? error.message : "Unknown error" }
        );

        throw new Error(`Failed to generate video: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  getGenerationHistory: protectedProcedure
    .input(z.object({ limit: z.number().default(20) }))
    .query(async ({ ctx, input }) => {
      const { getUserGenerationHistory } = await import("../db");
      const history = await getUserGenerationHistory(ctx.user.id, input.limit);

      return history.filter((h) => h.type === "video_generation");
    }),
});
