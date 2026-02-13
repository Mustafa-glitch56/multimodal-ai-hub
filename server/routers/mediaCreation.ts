import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  generateKling3Video,
  generateSora2Video,
  generateVeo31Video,
  textToVideo,
  imageToVideo,
  textToImage,
  imageToImage,
} from "../_core/videoGeneration";
import { TRPCError } from "@trpc/server";

export const mediaCreationRouter = router({
  // ==================== VIDEO GENERATION ====================

  generateKling3: protectedProcedure
    .input(
      z.object({
        prompt: z.string(),
        duration: z.number().default(10),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await generateKling3Video(input.prompt, input.duration);
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate Kling 3 video",
        });
      }
    }),

  generateSora2: protectedProcedure
    .input(
      z.object({
        prompt: z.string(),
        duration: z.number().default(10),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await generateSora2Video(input.prompt, input.duration);
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate Sora 2 video",
        });
      }
    }),

  generateVeo31: protectedProcedure
    .input(
      z.object({
        prompt: z.string(),
        duration: z.number().default(10),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await generateVeo31Video(input.prompt, input.duration);
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate Veo 3.1 video",
        });
      }
    }),

  // ==================== TEXT TO VIDEO ====================

  textToVideo: protectedProcedure
    .input(
      z.object({
        text: z.string(),
        model: z.enum(["kling3", "sora2", "veo31"]),
        duration: z.number().default(10),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await textToVideo(input.text, input.model, input.duration);
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to convert text to video",
        });
      }
    }),

  // ==================== IMAGE TO VIDEO ====================

  imageToVideo: protectedProcedure
    .input(
      z.object({
        imageUrl: z.string(),
        prompt: z.string(),
        model: z.enum(["kling3", "sora2", "veo31"]),
        duration: z.number().default(10),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await imageToVideo(
          input.imageUrl,
          input.prompt,
          input.model,
          input.duration
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to convert image to video",
        });
      }
    }),

  // ==================== TEXT TO IMAGE ====================

  textToImage: protectedProcedure
    .input(
      z.object({
        text: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await textToImage(input.text);
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to convert text to image",
        });
      }
    }),

  // ==================== IMAGE TO IMAGE ====================

  imageToImage: protectedProcedure
    .input(
      z.object({
        imageUrl: z.string(),
        prompt: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await imageToImage(input.imageUrl, input.prompt);
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to convert image to image",
        });
      }
    }),

  // ==================== BATCH OPERATIONS ====================

  batchTextToVideo: protectedProcedure
    .input(
      z.object({
        prompts: z.array(z.string()),
        model: z.enum(["kling3", "sora2", "veo31"]),
        duration: z.number().default(10),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const results = await Promise.all(
          input.prompts.map((prompt) =>
            textToVideo(prompt, input.model, input.duration)
          )
        );
        return results;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to batch convert text to video",
        });
      }
    }),

  batchImageToVideo: protectedProcedure
    .input(
      z.object({
        images: z.array(
          z.object({
            imageUrl: z.string(),
            prompt: z.string(),
          })
        ),
        model: z.enum(["kling3", "sora2", "veo31"]),
        duration: z.number().default(10),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const results = await Promise.all(
          input.images.map((img) =>
            imageToVideo(img.imageUrl, img.prompt, input.model, input.duration)
          )
        );
        return results;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to batch convert images to videos",
        });
      }
    }),

  // ==================== MODELS INFO ====================

  getModelsInfo: protectedProcedure.query(async () => {
    return {
      models: [
        {
          id: "kling3",
          name: "Kling 3 AI",
          description: "Advanced AI video generation with realistic motion",
          maxDuration: 60,
          features: ["Text-to-Video", "Image-to-Video", "Motion synthesis"],
          free: true,
        },
        {
          id: "sora2",
          name: "Sora 2",
          description: "OpenAI Sora 2 - Advanced video generation",
          maxDuration: 60,
          features: ["Text-to-Video", "Image-to-Video", "High quality"],
          free: true,
        },
        {
          id: "veo31",
          name: "Veo 3.1",
          description: "Google Veo 3.1 - Professional video creation",
          maxDuration: 60,
          features: ["Text-to-Video", "Image-to-Video", "Cinematic quality"],
          free: true,
        },
      ],
    };
  }),

  getConversionMethods: protectedProcedure.query(async () => {
    return {
      methods: [
        {
          id: "text-to-video",
          name: "Text to Video",
          description: "Convert text prompts into videos",
          icon: "📝➡️🎬",
        },
        {
          id: "image-to-video",
          name: "Image to Video",
          description: "Animate static images into videos",
          icon: "🖼️➡️🎬",
        },
        {
          id: "text-to-image",
          name: "Text to Image",
          description: "Generate images from text descriptions",
          icon: "📝➡️🖼️",
        },
        {
          id: "image-to-image",
          name: "Image to Image",
          description: "Edit and enhance existing images",
          icon: "🖼️➡️🖼️",
        },
      ],
    };
  }),
});
