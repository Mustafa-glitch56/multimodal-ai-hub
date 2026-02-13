import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import {
  subscriptions,
  userCoins,
  coinTransactions,
  paymentHistory,
  cryptoPayments,
  cryptoWallets,
  vipAccounts,
} from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export const paymentsRouter = router({
  // ==================== SUBSCRIPTION PROCEDURES ====================

  getSubscription: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const result = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, ctx.user.id))
      .limit(1);

    return result[0] || null;
  }),

  createSubscription: protectedProcedure
    .input(
      z.object({
        plan: z.enum(["free", "premium"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const existing = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, ctx.user.id))
        .limit(1);

      const now = new Date().toISOString();
      const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

      if (existing.length > 0) {
        await db
          .update(subscriptions)
          .set({
            planType: input.plan,
            status: "active",
            currentPeriodStart: now,
            currentPeriodEnd: periodEnd,
            updatedAt: now,
          })
          .where(eq(subscriptions.userId, ctx.user.id));
      } else {
        await db.insert(subscriptions).values({
          userId: ctx.user.id,
          planType: input.plan,
          status: "active",
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
        });
      }

      return { success: true };
    }),

  cancelSubscription: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const now = new Date().toISOString();
    await db
      .update(subscriptions)
      .set({
        status: "cancelled",
        planType: "free",
        cancelledAt: now,
        updatedAt: now,
      })
      .where(eq(subscriptions.userId, ctx.user.id));

    return { success: true };
  }),

  // ==================== COIN PROCEDURES ====================

  getUserCoins: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const result = await db
      .select()
      .from(userCoins)
      .where(eq(userCoins.userId, ctx.user.id))
      .limit(1);

    if (!result[0]) {
      // Initialize coins for new user
      await db.insert(userCoins).values({
        userId: ctx.user.id,
        totalCoins: 25,
        maxCoins: 1000,
      });

      return {
        userId: ctx.user.id,
        totalCoins: 25,
        maxCoins: 1000,
      };
    }

    return result[0];
  }),

  getCoinTransactions: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      return await db
        .select()
        .from(coinTransactions)
        .where(eq(coinTransactions.userId, ctx.user.id))
        .orderBy(desc(coinTransactions.createdAt))
        .limit(input.limit);
    }),

  // ==================== CRYPTO PAYMENT PROCEDURES ====================

  getCryptoWallets: protectedProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    return await db
      .select()
      .from(cryptoWallets)
      .where(eq(cryptoWallets.isActive, true));
  }),

  createCryptoPayment: protectedProcedure
    .input(
      z.object({
        cryptocurrency: z.enum(["bitcoin", "litecoin", "tron", "ethereum", "usdt"]),
        amountUSD: z.number().positive(),
        coinsAmount: z.number().positive(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get wallet for this cryptocurrency
      const wallet = await db
        .select()
        .from(cryptoWallets)
        .where(eq(cryptoWallets.cryptoType, input.cryptocurrency))
        .limit(1);

      if (!wallet[0]) {
        throw new Error(`No wallet available for ${input.cryptocurrency}`);
      }

      const now = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

      // Create payment record
      const paymentResult = await db.insert(paymentHistory).values({
        userId: ctx.user.id,
        stripePaymentIntentId: `crypto_${Date.now()}`,
        amount: Math.round(input.amountUSD * 100),
        currency: "USD",
        status: "pending",
        description: `Crypto payment for ${input.coinsAmount} coins`,
      });

      // Create crypto payment record
      const cryptoPaymentResult = await db.insert(cryptoPayments).values({
        userId: ctx.user.id,
        cryptoType: input.cryptocurrency,
        network: wallet[0].network,
        amount: input.amountUSD.toString(),
        coinsAmount: input.coinsAmount,
        walletAddress: wallet[0].walletAddress,
        status: "pending",
        confirmations: 0,
        requiredConfirmations: 3,
        expiresAt: expiresAt,
      });

      return {
        walletAddress: wallet[0].walletAddress,
        amount: input.amountUSD,
        cryptocurrency: input.cryptocurrency,
        network: wallet[0].network,
        expiresAt: expiresAt,
      };
    }),

  getCryptoPaymentStatus: protectedProcedure
    .input(z.object({ paymentId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db
        .select()
        .from(cryptoPayments)
        .where(eq(cryptoPayments.id, input.paymentId))
        .limit(1);

      if (!result[0] || result[0].userId !== ctx.user.id) {
        throw new Error("Payment not found");
      }

      return result[0];
    }),

  // ==================== VIP ACCOUNT PROCEDURES ====================

  getVipStatus: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const result = await db
      .select()
      .from(vipAccounts)
      .where(eq(vipAccounts.userEmail, ctx.user.email || ""))
      .limit(1);

    return result[0] || null;
  }),

  // ==================== PAYMENT HISTORY ====================

  getPaymentHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      return await db
        .select()
        .from(paymentHistory)
        .where(eq(paymentHistory.userId, ctx.user.id))
        .orderBy(desc(paymentHistory.createdAt))
        .limit(input.limit);
    }),
});
