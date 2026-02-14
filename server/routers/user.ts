import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { userPreferences, users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const userRouter = router({
  // Get user preferences
  getPreferences: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const prefs = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, ctx.user.id))
      .limit(1);

    return prefs[0] || null;
  }),

  // Update user preferences
  updatePreferences: protectedProcedure
    .input(
      z.object({
        defaultLanguage: z.string().optional(),
        defaultImageResolution: z.string().optional(),
        defaultVideoResolution: z.string().optional(),
        defaultAspectRatio: z.string().optional(),
        defaultAudioLanguage: z.string().optional(),
        defaultAudioVoiceId: z.string().optional(),
        autoSaveToGallery: z.boolean().optional(),
        emailNotifications: z.boolean().optional(),
        theme: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Check if preferences exist
      const existing = await db
        .select()
        .from(userPreferences)
        .where(eq(userPreferences.userId, ctx.user.id))
        .limit(1);

      if (existing.length > 0) {
        // Update existing preferences
        await db
          .update(userPreferences)
          .set({
            ...input,
            updatedAt: new Date().toISOString(),
          })
          .where(eq(userPreferences.userId, ctx.user.id));
      } else {
        // Create new preferences
        await db.insert(userPreferences).values({
          userId: ctx.user.id,
          ...input,
        });
      }

      return { success: true };
    }),

  // Update user profile
  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().optional(),
        email: z.string().email().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(users)
        .set({
          name: input.name,
          email: input.email,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(users.id, ctx.user.id));

      return { success: true };
    }),

  // Get user profile
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, ctx.user.id))
      .limit(1);

    return user[0] || null;
  }),
});
