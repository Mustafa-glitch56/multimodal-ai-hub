import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { projectsRouter } from "./routers/projects";
import { galleryRouter } from "./routers/gallery";
import { settingsRouter } from "./routers/settings";
import { imageRouter } from "./routers/image";
import { videoRouter } from "./routers/video";
import { audioRouter } from "./routers/audio";
import { batchRouter } from "./routers/batch";
import { userRouter } from "./routers/user";
import { advancedPaymentsRouter } from "./routers/advancedPayments";
import { hybridMediaRouter } from "./routers/hybridMedia";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  projects: projectsRouter,
  gallery: galleryRouter,
  settings: settingsRouter,
  image: imageRouter,
  video: videoRouter,
  audio: audioRouter,
  batch: batchRouter,
  user: userRouter,
  advancedPayments: advancedPaymentsRouter,
  hybridMedia: hybridMediaRouter,
});

export type AppRouter = typeof appRouter;
