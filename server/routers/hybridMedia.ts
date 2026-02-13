import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  textToVideoHybrid,
  imageToVideoHybrid,
  textToImageHybrid,
  imageToImageHybrid,
  getReplicateVideoStatus,
  getAvailableModels,
} from "../_core/hybridMediaEngine";
import { TRPCError } from "@trpc/server";

export const hybridMediaRouter = router({
  // ==================== VIDEO GENERATION ====================

  generateVideo: protectedProcedure
    .input(
      z.object({
        prompt: z.string().min(10),
        duration: z.number().min(5).max(60).default(10),
        resolution: z
          .enum(["720p", "1080p", "2k", "4k", "8k"])
          .default("1080p"),
        fps: z.number().min(24).max(60).default(30),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await textToVideoHybrid(input.prompt, {
          duration: input.duration,
          resolution: input.resolution as any,
          fps: input.fps,
        });

        if (result.status === "failed") {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: result.error || "Failed to generate video",
          });
        }

        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Video generation failed",
        });
      }
    }),

  // ==================== IMAGE TO VIDEO ====================

  imageToVideo: protectedProcedure
    .input(
      z.object({
        imageUrl: z.string().url(),
        prompt: z.string().min(10),
        duration: z.number().min(5).max(60).default(10),
        resolution: z
          .enum(["720p", "1080p", "2k", "4k", "8k"])
          .default("1080p"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await imageToVideoHybrid(input.imageUrl, input.prompt, {
          duration: input.duration,
          resolution: input.resolution as any,
        });

        if (result.status === "failed") {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: result.error || "Failed to convert image to video",
          });
        }

        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Image to video conversion failed",
        });
      }
    }),

  // ==================== TEXT TO IMAGE ====================

  generateImage: protectedProcedure
    .input(
      z.object({
        prompt: z.string().min(10),
        resolution: z
          .enum(["512x512", "768x768", "1024x1024", "2048x2048", "4096x4096"])
          .default("1024x1024"),
        style: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await textToImageHybrid(input.prompt, {
          resolution: input.resolution as any,
          style: input.style,
        });

        if (result.status === "failed") {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: result.error || "Failed to generate image",
          });
        }

        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Image generation failed",
        });
      }
    }),

  // ==================== IMAGE TO IMAGE ====================

  enhanceImage: protectedProcedure
    .input(
      z.object({
        imageUrl: z.string().url(),
        prompt: z.string().min(10),
        resolution: z
          .enum(["512x512", "768x768", "1024x1024", "2048x2048", "4096x4096"])
          .default("1024x1024"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await imageToImageHybrid(
          input.imageUrl,
          input.prompt,
          {
            resolution: input.resolution as any,
          }
        );

        if (result.status === "failed") {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: result.error || "Failed to enhance image",
          });
        }

        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Image enhancement failed",
        });
      }
    }),

  // ==================== STATUS CHECKING ====================

  getVideoStatus: protectedProcedure
    .input(
      z.object({
        videoId: z.string(),
      })
    )
    .query(async ({ input }) => {
      try {
        const status = await getReplicateVideoStatus(input.videoId);
        return status;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get video status",
        });
      }
    }),

  // ==================== MODELS INFO ====================

  getAvailableModels: protectedProcedure.query(async () => {
    return getAvailableModels();
  }),

  getResolutionInfo: protectedProcedure.query(async () => {
    return {
      videoResolutions: [
        {
          id: "720p",
          name: "HD",
          width: 1280,
          height: 720,
          bitrate: "2.5 Mbps",
          quality: "Good",
        },
        {
          id: "1080p",
          name: "Full HD",
          width: 1920,
          height: 1080,
          bitrate: "5 Mbps",
          quality: "Excellent",
        },
        {
          id: "2k",
          name: "2K",
          width: 2560,
          height: 1440,
          bitrate: "10 Mbps",
          quality: "Professional",
        },
        {
          id: "4k",
          name: "4K Ultra HD",
          width: 3840,
          height: 2160,
          bitrate: "25 Mbps",
          quality: "Cinema",
        },
        {
          id: "8k",
          name: "8K Ultra HD",
          width: 7680,
          height: 4320,
          bitrate: "100 Mbps",
          quality: "Masterpiece",
        },
      ],
      imageResolutions: [
        {
          id: "512x512",
          name: "Small",
          pixels: "262K",
          quality: "Preview",
        },
        {
          id: "768x768",
          name: "Medium",
          pixels: "589K",
          quality: "Good",
        },
        {
          id: "1024x1024",
          name: "Large",
          pixels: "1M",
          quality: "Excellent",
        },
        {
          id: "2048x2048",
          name: "XL",
          pixels: "4M",
          quality: "Professional",
        },
        {
          id: "4096x4096",
          name: "XXL",
          pixels: "16M",
          quality: "Masterpiece",
        },
      ],
    };
  }),

  // ==================== BATCH OPERATIONS ====================

  batchGenerateVideos: protectedProcedure
    .input(
      z.object({
        prompts: z.array(z.string()),
        resolution: z
          .enum(["720p", "1080p", "2k", "4k", "8k"])
          .default("1080p"),
        duration: z.number().default(10),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const results = await Promise.all(
          input.prompts.map((prompt) =>
            textToVideoHybrid(prompt, {
              resolution: input.resolution as any,
              duration: input.duration,
            })
          )
        );

        return results;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Batch video generation failed",
        });
      }
    }),

  batchGenerateImages: protectedProcedure
    .input(
      z.object({
        prompts: z.array(z.string()),
        resolution: z
          .enum(["512x512", "768x768", "1024x1024", "2048x2048", "4096x4096"])
          .default("1024x1024"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const results = await Promise.all(
          input.prompts.map((prompt) =>
            textToImageHybrid(prompt, {
              resolution: input.resolution as any,
            })
          )
        );

        return results;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Batch image generation failed",
        });
      }
    }),
});
