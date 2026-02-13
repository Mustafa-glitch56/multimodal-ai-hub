import { describe, it, expect, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext; clearedCookies: any[] } {
  const clearedCookies: any[] = [];

  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: any) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };

  return { ctx, clearedCookies };
}

describe("tRPC Routers", () => {
  describe("auth router", () => {
    it("should return current user with me query", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const user = await caller.auth.me();

      expect(user).toBeDefined();
      expect(user?.id).toBe(1);
      expect(user?.email).toBe("test@example.com");
    });

    it("should clear cookie on logout", async () => {
      const { ctx, clearedCookies } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.logout();

      expect(result).toEqual({ success: true });
      expect(clearedCookies).toHaveLength(1);
      expect(clearedCookies[0]?.name).toBe("app_session_id");
    });
  });

  describe("image router", () => {
    it("should have image generation endpoint", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      expect(caller.image).toBeDefined();
      expect(caller.image.generate).toBeDefined();
      expect(caller.image.getGenerationHistory).toBeDefined();
    });
  });

  describe("video router", () => {
    it("should have video generation endpoints", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      expect(caller.video).toBeDefined();
      expect(caller.video.generate).toBeDefined();
      expect(caller.video.generateWithCharacterConsistency).toBeDefined();
      expect(caller.video.getGenerationHistory).toBeDefined();
    });
  });

  describe("audio router", () => {
    it("should have audio generation endpoints", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      expect(caller.audio).toBeDefined();
      expect(caller.audio.generateTTS).toBeDefined();
      expect(caller.audio.generateSoundEffect).toBeDefined();
      expect(caller.audio.getAvailableVoices).toBeDefined();
      expect(caller.audio.getGenerationHistory).toBeDefined();
    });
  });

  describe("projects router", () => {
    it("should have project management endpoints", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      expect(caller.projects).toBeDefined();
      expect(caller.projects.create).toBeDefined();
      expect(caller.projects.list).toBeDefined();
      expect(caller.projects.get).toBeDefined();
      expect(caller.projects.getMedia).toBeDefined();
    });
  });

  describe("gallery router", () => {
    it("should have gallery management endpoints", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      expect(caller.gallery).toBeDefined();
      expect(caller.gallery.add).toBeDefined();
      expect(caller.gallery.list).toBeDefined();
    });
  });

  describe("settings router", () => {
    it("should have settings management endpoints", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      expect(caller.settings).toBeDefined();
      expect(caller.settings.getPreferences).toBeDefined();
      expect(caller.settings.updatePreferences).toBeDefined();
      expect(caller.settings.getAudioConfigs).toBeDefined();
      expect(caller.settings.saveAudioConfig).toBeDefined();
    });
  });
});
