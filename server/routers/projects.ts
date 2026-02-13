import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createProject,
  getUserProjects,
  getProject,
  getProjectMedia,
} from "../db";

export const projectsRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(255),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await createProject(ctx.user.id, input.title, input.description);
      const projects = await getUserProjects(ctx.user.id);
      const newProject = projects[0];
      return { success: true, projectId: newProject?.id };
    }),

  list: protectedProcedure.query(async ({ ctx }) => {
    return await getUserProjects(ctx.user.id);
  }),

  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const project = await getProject(input.id, ctx.user.id);
      if (!project) {
        throw new Error("Project not found");
      }
      return project;
    }),

  getMedia: protectedProcedure
    .input(z.object({ projectId: z.number() }))
    .query(async ({ ctx, input }) => {
      const project = await getProject(input.projectId, ctx.user.id);
      if (!project) {
        throw new Error("Project not found");
      }
      return await getProjectMedia(input.projectId);
    }),
});
