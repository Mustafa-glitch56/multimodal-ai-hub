import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  getUserPreferences,
  updateUserPreferences,
  getUserAudioConfigs,
  saveAudioConfiguration,
} from "../db";

export const settingsRouter = router({
  getPreferences: protectedProcedure.query(async ({ ctx }) => {
    return await getUserPreferences(ctx.user.id);
  }),

  updatePreferences: protectedProcedure
    .input(
      z.object({
        defaultLanguage: z.string().optional(),
        defaultImageResolution: z.string().optional(),
        defaultVideoResolution: z.string().optional(),
        defaultAspectRatio: z.string().optional(),
        defaultAudioLanguage: z.string().optional(),
        theme: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await updateUserPreferences(ctx.user.id, input);
      return { success: true };
    }),

  getAudioConfigs: protectedProcedure
    .input(z.object({ type: z.enum(["tts", "sound_effects"]).optional() }))
    .query(async ({ ctx, input }) => {
      return await getUserAudioConfigs(ctx.user.id, input.type);
    }),

  saveAudioConfig: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(255),
        type: z.enum(["tts", "sound_effects"]),
        language: z.string().optional(),
        voiceId: z.string().optional(),
        voiceName: z.string().optional(),
        emotionalTone: z.string().optional(),
        stability: z.number().optional(),
        similarityBoost: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await saveAudioConfiguration(ctx.user.id, input.name, input.type, {
        language: input.language,
        voiceId: input.voiceId,
        voiceName: input.voiceName,
        emotionalTone: input.emotionalTone,
        stability: input.stability,
        similarityBoost: input.similarityBoost,
      });
      return { success: true };
    }),
});
