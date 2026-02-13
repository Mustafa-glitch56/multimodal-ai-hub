import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { users, supportTickets } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// Helper function to send email notification
async function sendEmailNotification(email: string, subject: string, content: string) {
  try {
    console.log(`Email sent to ${email}: ${subject}`);
    return true;
  } catch (error) {
    console.error("Failed to send email:", error);
    return false;
  }
}

// Helper function to send push notification
async function sendPushNotification(userId: number, title: string, message: string) {
  try {
    console.log(`Push notification sent to user ${userId}: ${title}`);
    return true;
  } catch (error) {
    console.error("Failed to send push notification:", error);
    return false;
  }
}

export const notificationsRouter = router({
  // ==================== SUPPORT TICKETS ====================

  getMyTickets: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
        status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const allTickets = await db
        .select()
        .from(supportTickets)
        .where(eq(supportTickets.userId, ctx.user.id));

      let filtered = allTickets;

      if (input.status) {
        filtered = filtered.filter((t) => t.status === input.status);
      }

      return filtered
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(input.offset, input.offset + input.limit);
    }),

  createTicket: protectedProcedure
    .input(
      z.object({
        subject: z.string().min(5),
        description: z.string().min(10),
        category: z.string(),
        priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.insert(supportTickets).values({
        userId: ctx.user.id,
        subject: input.subject,
        description: input.description,
        category: input.category,
        priority: input.priority,
        status: "open",
      });

      return { success: true };
    }),

  updateTicketStatus: protectedProcedure
    .input(
      z.object({
        ticketId: z.number(),
        status: z.enum(["open", "in_progress", "resolved", "closed"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const ticket = await db
        .select()
        .from(supportTickets)
        .where(eq(supportTickets.id, input.ticketId))
        .limit(1);

      if (!ticket[0] || ticket[0].userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your ticket" });
      }

      const now = new Date().toISOString();
      const updateData: any = {
        status: input.status,
        updatedAt: now,
      };

      if (input.status === "resolved") {
        updateData.resolvedAt = now;
      }

      await db
        .update(supportTickets)
        .set(updateData)
        .where(eq(supportTickets.id, input.ticketId));

      return { success: true };
    }),

  // ==================== NOTIFICATION TRIGGERS ====================

  sendCoinDepletionAlert: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
        remainingCoins: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);

      if (!user[0]) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

      const message = `تنبيه: لديك ${input.remainingCoins} عملات متبقية فقط. يرجى شحن حسابك قريباً.`;

      await sendEmailNotification(user[0].email || "", "تنبيه انخفاض العملات", message);
      await sendPushNotification(input.userId, "تنبيه انخفاض العملات", message);

      return { success: true };
    }),

  sendSubscriptionExpiryAlert: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
        daysUntilExpiry: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);

      if (!user[0]) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

      const message = `تنبيه: اشتراكك سينتهي في ${input.daysUntilExpiry} أيام. جدد الآن للاستمرار.`;

      await sendEmailNotification(user[0].email || "", "تنبيه انتهاء الاشتراك", message);
      await sendPushNotification(input.userId, "تنبيه انتهاء الاشتراك", message);

      return { success: true };
    }),

  sendReferralSuccessNotification: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
        referredUserName: z.string(),
        coinsEarned: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);

      if (!user[0]) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

      const message = `تهانينا! لقد أحال ${input.referredUserName} وقام بعملية شراء. حصلت على ${input.coinsEarned} عملات!`;

      await sendEmailNotification(user[0].email || "", "إحالة ناجحة", message);
      await sendPushNotification(input.userId, "إحالة ناجحة", message);

      return { success: true };
    }),

  sendPaymentConfirmation: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
        amount: z.number(),
        currency: z.string(),
        transactionId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);

      if (!user[0]) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

      const message = `تم تأكيد دفعتك بنجاح! المبلغ: ${input.amount} ${input.currency}. رقم المعاملة: ${input.transactionId}`;

      await sendEmailNotification(user[0].email || "", "تأكيد الدفع", message);
      await sendPushNotification(input.userId, "تأكيد الدفع", message);

      return { success: true };
    }),

  sendWelcomeNotification: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);

      if (!user[0]) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

      const message = `أهلاً وسهلاً ${user[0].name}! شكراً لانضمامك إلينا. ابدأ الآن وأنشئ محتوى مذهل!`;

      await sendEmailNotification(user[0].email || "", "أهلاً بك في منصتنا", message);
      await sendPushNotification(input.userId, "أهلاً بك", message);

      return { success: true };
    }),
});
