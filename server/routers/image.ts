import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { generateImage as generateImageBuiltIn } from "../_core/imageGeneration";
import { createMediaItem, createGenerationTask, updateGenerationTask, recordGenerationHistory } from "../db";
import { storagePut } from "../storage";

export const imageRouter = router({
  generate: protectedProcedure
    .input(
      z.object({
        prompt: z.string().min(1).max(2000),
        projectId: z.number().optional(),
        options: z.object({
          resolution: z.enum(["1080p", "2K", "4K", "8K"]).optional(),
          format: z.enum(["jpeg", "png", "webp"]).optional(),
          style: z.enum(["realistic", "artistic", "cartoon", "anime", "cinematic"]).optional(),
          quality: z.number().min(1).max(100).optional(),
          aspectRatio: z.enum(["16:9", "4:3", "1:1", "9:16", "21:9"]).optional(),
        }).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Create generation task
        const taskResult = await createGenerationTask(
          ctx.user.id,
          "image_generation",
          input.prompt,
          undefined
        );

        const taskId = (taskResult as any).insertId;

        // Generate image using built-in service
        const result = await generateImageBuiltIn({
          prompt: input.prompt,
        });

        // Create media item with the generated URL
        const mediaResult = await createMediaItem(
          ctx.user.id,
          `Generated Image - ${input.prompt.substring(0, 50)}`,
          "image",
          result.url || "",
          `image_${Date.now()}`,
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
          "image_generation",
          input.prompt,
          "success",
          mediaId,
          {}
        );

        return {
          success: true,
          mediaId,
          taskId,
          imageUrl: result.url,
          prompt: input.prompt,
        };
      } catch (error) {
        console.error("Image generation error:", error);

        // Record failed attempt
        await recordGenerationHistory(
          ctx.user.id,
          "image_generation",
          input.prompt,
          "failed",
          undefined,
          { error: error instanceof Error ? error.message : "Unknown error" }
        );

        throw new Error(`Failed to generate image: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  getGenerationHistory: protectedProcedure
    .input(z.object({ limit: z.number().default(20) }))
    .query(async ({ ctx, input }) => {
      const { getUserGenerationHistory } = await import("../db");
      const history = await getUserGenerationHistory(ctx.user.id, input.limit);

      return history.filter((h) => h.type === "image_generation");
    }),
});
