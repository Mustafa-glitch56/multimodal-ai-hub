/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";


// Image Generation Options
export type ImageResolution = "720p" | "1080p" | "2K" | "4K" | "8K";
export type ImageFormat = "jpeg" | "png" | "webp";
export type ImageStyle = "realistic" | "artistic" | "cartoon" | "anime" | "cinematic";

export interface ImageGenerationOptions {
  resolution: ImageResolution;
  format: ImageFormat;
  style: ImageStyle;
  quality: number; // 1-100
  aspectRatio: "16:9" | "4:3" | "1:1" | "9:16" | "21:9";
}

// Video Generation Options
export type VideoResolution = "720p" | "1080p" | "2K" | "4K";
export type VideoFrameRate = "24fps" | "30fps" | "60fps" | "120fps";
export type VideoCodec = "h264" | "h265" | "vp9" | "av1";

export interface VideoGenerationOptions {
  resolution: VideoResolution;
  frameRate: VideoFrameRate;
  duration: number; // in seconds
  codec: VideoCodec;
  bitrate: "low" | "medium" | "high" | "ultra";
  enableMotionBlur: boolean;
  enableColorGrading: boolean;
}

// Audio Generation Options
export type AudioLanguage = "ar" | "en";
export type AudioVoice = string;
export type AudioTone = "neutral" | "enthusiastic" | "serious" | "friendly" | "sad" | "angry" | "calm" | "energetic";

export interface AudioGenerationOptions {
  language: AudioLanguage;
  voice: AudioVoice;
  tone: AudioTone;
  speed: number; // 0.5-2.0
  pitch: number; // -20 to 20
}

// Resolution Details
export const RESOLUTION_DETAILS = {
  image: {
    "720p": { width: 1280, height: 720, label: "720p (1280x720)" },
    "1080p": { width: 1920, height: 1080, label: "1080p (1920x1080)" },
    "2K": { width: 2560, height: 1440, label: "2K (2560x1440)" },
    "4K": { width: 3840, height: 2160, label: "4K (3840x2160)" },
    "8K": { width: 7680, height: 4320, label: "8K (7680x4320)" },
  },
  video: {
    "720p": { width: 1280, height: 720, label: "720p (1280x720)" },
    "1080p": { width: 1920, height: 1080, label: "1080p (1920x1080)" },
    "2K": { width: 2560, height: 1440, label: "2K (2560x1440)" },
    "4K": { width: 3840, height: 2160, label: "4K (3840x2160)" },
  },
};

// Frame Rate Details
export const FRAME_RATE_DETAILS = {
  "24fps": { value: 24, label: "24 fps (Cinema)", quality: "high" },
  "30fps": { value: 30, label: "30 fps (Standard)", quality: "high" },
  "60fps": { value: 60, label: "60 fps (Smooth)", quality: "ultra" },
  "120fps": { value: 120, label: "120 fps (Super Slow Motion)", quality: "ultra" },
};

// Bitrate Presets
export const BITRATE_PRESETS = {
  low: { "720p": "2500k", "1080p": "5000k", "2K": "8000k", "4K": "15000k" },
  medium: { "720p": "5000k", "1080p": "10000k", "2K": "15000k", "4K": "30000k" },
  high: { "720p": "8000k", "1080p": "15000k", "2K": "25000k", "4K": "50000k" },
  ultra: { "720p": "12000k", "1080p": "25000k", "2K": "40000k", "4K": "100000k" },
};
