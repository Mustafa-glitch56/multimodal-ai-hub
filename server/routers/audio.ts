import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { textToSpeech, generateSoundEffect, getAvailableVoices } from "../_core/textToSpeech";
import { createMediaItem, createGenerationTask, updateGenerationTask, recordGenerationHistory } from "../db";
import { storagePut } from "../storage";

export const audioRouter = router({
  generateTTS: protectedProcedure
    .input(
      z.object({
        text: z.string().min(1).max(5000),
        language: z.enum(["ar", "en"]).default("en"),
        voiceId: z.string().optional(),
        voiceName: z.string().optional(),
        emotionalTone: z.enum(["neutral", "enthusiastic", "serious", "warm", "sad", "angry", "confused", "professional"]).default("neutral"),
        stability: z.number().min(0).max(1).default(0.5),
        similarityBoost: z.number().min(0).max(1).default(0.75),
        projectId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Create generation task
        const taskResult = await createGenerationTask(
          ctx.user.id,
          "audio_generation",
          input.text,
          undefined
        );

        const taskId = (taskResult as any).insertId;

        // Generate TTS
        const result = await textToSpeech({
          text: input.text,
          language: input.language,
          voiceId: input.voiceId,
          voiceName: input.voiceName,
          emotionalTone: input.emotionalTone as any,
          stability: input.stability,
          similarityBoost: input.similarityBoost,
        });

        // Convert base64 to buffer and upload to S3
        const buffer = Buffer.from(result.base64 || "", "base64");
        const fileName = `audio/tts/${ctx.user.id}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.mp3`;
        const { url: mediaUrl } = await storagePut(fileName, buffer, "audio/mpeg");

        // Create media item
        const mediaResult = await createMediaItem(
          ctx.user.id,
          `TTS Audio - ${input.text.substring(0, 50)}`,
          "audio",
          mediaUrl,
          fileName,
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
          "audio_generation",
          input.text,
          "success",
          mediaId,
          {
            language: input.language,
            emotionalTone: input.emotionalTone,
            voiceName: input.voiceName,
          }
        );

        return {
          success: true,
          mediaId,
          taskId,
          audioUrl: mediaUrl,
          text: input.text,
          voiceName: result.voiceName,
        };
      } catch (error) {
        console.error("TTS generation error:", error);

        await recordGenerationHistory(
          ctx.user.id,
          "audio_generation",
          input.text,
          "failed",
          undefined,
          { error: error instanceof Error ? error.message : "Unknown error" }
        );

        throw new Error(`Failed to generate audio: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  generateSoundEffect: protectedProcedure
    .input(
      z.object({
        description: z.string().min(1).max(1000),
        duration: z.number().min(1).max(60).default(10),
        intensity: z.enum(["low", "medium", "high"]).default("medium"),
        projectId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Create generation task
        const taskResult = await createGenerationTask(
          ctx.user.id,
          "sound_effects",
          input.description,
          undefined
        );

        const taskId = (taskResult as any).insertId;

        // Generate sound effect
        const result = await generateSoundEffect({
          description: input.description,
          duration: input.duration,
          intensity: input.intensity,
        });

        // Convert base64 to buffer and upload to S3
        const buffer = Buffer.from(result.base64 || "", "base64");
        const fileName = `audio/effects/${ctx.user.id}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.mp3`;
        const { url: mediaUrl } = await storagePut(fileName, buffer, "audio/mpeg");

        // Create media item
        const mediaResult = await createMediaItem(
          ctx.user.id,
          `Sound Effect - ${input.description.substring(0, 50)}`,
          "audio",
          mediaUrl,
          fileName,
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
          "sound_effects",
          input.description,
          "success",
          mediaId,
          {
            duration: input.duration,
            intensity: input.intensity,
          }
        );

        return {
          success: true,
          mediaId,
          taskId,
          audioUrl: mediaUrl,
          description: input.description,
        };
      } catch (error) {
        console.error("Sound effect generation error:", error);

        await recordGenerationHistory(
          ctx.user.id,
          "sound_effects",
          input.description,
          "failed",
          undefined,
          { error: error instanceof Error ? error.message : "Unknown error" }
        );

        throw new Error(`Failed to generate sound effect: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  getAvailableVoices: protectedProcedure
    .input(z.object({ language: z.enum(["ar", "en"]) }))
    .query(async ({ input }) => {
      try {
        return await getAvailableVoices(input.language);
      } catch (error) {
        console.error("Failed to get available voices:", error);
        return [];
      }
    }),

  getGenerationHistory: protectedProcedure
    .input(z.object({ limit: z.number().default(20), type: z.enum(["tts", "effects"]).optional() }))
    .query(async ({ ctx, input }) => {
      const { getUserGenerationHistory } = await import("../db");
      const history = await getUserGenerationHistory(ctx.user.id, input.limit);

      if (input.type === "tts") {
        return history.filter((h) => h.type === "audio_generation");
      } else if (input.type === "effects") {
        return history.filter((h) => h.type === "sound_effects");
      }

      return history.filter((h) => h.type === "audio_generation" || h.type === "sound_effects");
    }),
});
