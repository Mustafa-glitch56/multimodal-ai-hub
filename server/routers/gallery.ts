import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { addToGallery, getUserGallery } from "../db";

export const galleryRouter = router({
  add: protectedProcedure
    .input(
      z.object({
        mediaId: z.number(),
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        tags: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await addToGallery(
        input.mediaId,
        ctx.user.id,
        input.title,
        input.description,
        input.tags
      );
      return { success: true };
    }),

  list: protectedProcedure.query(async ({ ctx }) => {
    return await getUserGallery(ctx.user.id);
  }),
});
