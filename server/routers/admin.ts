import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { users, subscriptions, paymentHistory, userCoins, vipAccounts } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// Helper to check if user is admin
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Only admins can access this resource",
    });
  }
  return next({ ctx });
});

export const adminRouter = router({
  // ==================== USER MANAGEMENT ====================

  getAllUsers: adminProcedure
    .input(
      z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
        search: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const allUsers = await db.select().from(users);

      let filtered = allUsers;

      if (input.search) {
        const search = input.search.toLowerCase();
        filtered = filtered.filter(
          (u) =>
            (u.name && u.name.toLowerCase().includes(search)) ||
            (u.email && u.email.toLowerCase().includes(search))
        );
      }

      return filtered.slice(input.offset, input.offset + input.limit);
    }),

  getUserDetails: adminProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);

      if (!user[0]) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

      const coins = await db
        .select()
        .from(userCoins)
        .where(eq(userCoins.userId, input.userId))
        .limit(1);

      const subscription = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, input.userId))
        .limit(1);

      return {
        user: user[0],
        coins: coins[0] || null,
        subscription: subscription[0] || null,
      };
    }),

  updateUserRole: adminProcedure
    .input(
      z.object({
        userId: z.number(),
        role: z.enum(["user", "admin"]),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(users)
        .set({ role: input.role, updatedAt: new Date().toISOString() })
        .where(eq(users.id, input.userId));

      return { success: true };
    }),

  // ==================== SUBSCRIPTION MANAGEMENT ====================

  getAllSubscriptions: adminProcedure
    .input(
      z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
        status: z.enum(["active", "cancelled", "expired"]).optional(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const allSubs = await db.select().from(subscriptions);

      let filtered = allSubs;

      if (input.status) {
        filtered = filtered.filter((s) => s.status === input.status);
      }

      return filtered
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(input.offset, input.offset + input.limit);
    }),

  updateSubscriptionStatus: adminProcedure
    .input(
      z.object({
        subscriptionId: z.number(),
        status: z.enum(["active", "cancelled", "expired"]),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(subscriptions)
        .set({
          status: input.status,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(subscriptions.id, input.subscriptionId));

      return { success: true };
    }),

  // ==================== PAYMENT MANAGEMENT ====================

  getAllPayments: adminProcedure
    .input(
      z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
        status: z.enum(["pending", "succeeded", "failed", "cancelled"]).optional(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const allPayments = await db.select().from(paymentHistory);

      let filtered = allPayments;

      if (input.status) {
        filtered = filtered.filter((p) => p.status === input.status);
      }

      return filtered
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(input.offset, input.offset + input.limit);
    }),

  getPaymentDetails: adminProcedure
    .input(z.object({ paymentId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const payment = await db
        .select()
        .from(paymentHistory)
        .where(eq(paymentHistory.id, input.paymentId))
        .limit(1);

      if (!payment[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Payment not found" });

      return payment[0];
    }),

  // ==================== FINANCIAL REPORTS ====================

  getFinancialSummary: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const payments = await db.select().from(paymentHistory);

    const totalRevenue = payments
      .filter((p) => p.status === "succeeded")
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    const pendingPayments = payments
      .filter((p) => p.status === "pending")
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    const failedPayments = payments.filter((p) => p.status === "failed").length;
    const successfulPayments = payments.filter((p) => p.status === "succeeded").length;

    return {
      totalRevenue: totalRevenue / 100,
      pendingPayments: pendingPayments / 100,
      successfulTransactions: successfulPayments,
      failedTransactions: failedPayments,
      totalTransactions: payments.length,
    };
  }),

  getRevenueByDate: adminProcedure
    .input(
      z.object({
        startDate: z.string(),
        endDate: z.string(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const payments = await db.select().from(paymentHistory);

      const filtered = payments.filter((p) => {
        const date = new Date(p.createdAt);
        return (
          date >= new Date(input.startDate) &&
          date <= new Date(input.endDate) &&
          p.status === "succeeded"
        );
      });

      const byDate: Record<string, number> = {};
      filtered.forEach((p) => {
        const date = new Date(p.createdAt).toISOString().split("T")[0];
        byDate[date] = (byDate[date] || 0) + (p.amount || 0) / 100;
      });

      return Object.entries(byDate).map(([date, amount]) => ({
        date,
        amount,
      }));
    }),

  // ==================== VIP MANAGEMENT ====================

  getAllVipAccounts: adminProcedure
    .input(z.object({ limit: z.number().default(50) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const allVips = await db.select().from(vipAccounts);

      return allVips
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, input.limit);
    }),

  addVipUser: adminProcedure
    .input(
      z.object({
        userEmail: z.string().email(),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const existing = await db
        .select()
        .from(vipAccounts)
        .where(eq(vipAccounts.userEmail, input.userEmail))
        .limit(1);

      if (existing[0]) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "User is already a VIP member",
        });
      }

      await db.insert(vipAccounts).values({
        userEmail: input.userEmail,
        grantedBy: ctx.user.id,
        reason: input.reason || null,
      });

      return { success: true };
    }),

  revokeVipUser: adminProcedure
    .input(z.object({ vipAccountId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(vipAccounts)
        .set({
          updatedAt: new Date().toISOString(),
        })
        .where(eq(vipAccounts.id, input.vipAccountId));

      return { success: true };
    }),

  // ==================== STATISTICS ====================

  getDashboardStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const allUsers = await db.select().from(users);
    const allSubscriptions = await db.select().from(subscriptions);
    const allPayments = await db.select().from(paymentHistory);

    const activeSubscriptions = allSubscriptions.filter((s) => s.status === "active").length;
    const totalRevenue = allPayments
      .filter((p) => p.status === "succeeded")
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    return {
      totalUsers: allUsers.length,
      activeSubscriptions,
      totalRevenue: totalRevenue / 100,
      totalTransactions: allPayments.length,
      successfulTransactions: allPayments.filter((p) => p.status === "succeeded").length,
      failedTransactions: allPayments.filter((p) => p.status === "failed").length,
    };
  }),
});
