import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  generateReferralCode,
  createReferralCode,
  validateReferralCode,
  processSuccessfulReferral,
  getReferralStats,
  getReferralHistory,
  claimCommission,
  getCommissionStructure,
} from "../_core/referralSystem";
import { TRPCError } from "@trpc/server";

export const referralsRouter = router({
  // ==================== REFERRAL CODE ====================

  getMyReferralCode: protectedProcedure.query(async ({ ctx }) => {
    try {
      const stats = await getReferralStats(ctx.user.id);
      return {
        code: stats.referralCode,
        link: stats.referralLink,
        totalReferrals: stats.totalReferrals,
        completedReferrals: stats.completedReferrals,
        pendingReferrals: stats.pendingReferrals,
        totalEarnings: stats.totalEarnings,
      };
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to get referral code",
      });
    }
  }),

  generateNewReferralCode: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      const newCode = await createReferralCode(ctx.user.id);
      return { code: newCode };
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to generate new referral code",
      });
    }
  }),

  // ==================== REFERRAL TRACKING ====================

  validateReferralCode: protectedProcedure
    .input(z.object({ referralCode: z.string() }))
    .query(async ({ input }) => {
      const validation = await validateReferralCode(input.referralCode);
      return validation;
    }),

  useReferralCode: protectedProcedure
    .input(z.object({ referralCode: z.string() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const validation = await validateReferralCode(input.referralCode);

        if (!validation.valid) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: validation.error || "Invalid referral code",
          });
        }

        const result = await processSuccessfulReferral(
          input.referralCode,
          ctx.user.id
        );

        if (!result.success) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: result.error || "Failed to apply referral code",
          });
        }

        return {
          success: true,
          commissionAmount: result.commissionAmount,
          message: `Referral applied! You earned ${result.commissionAmount} coins`,
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to use referral code",
        });
      }
    }),

  // ==================== REFERRAL HISTORY ====================

  getReferralHistory: protectedProcedure
    .input(z.object({ limit: z.number().default(50) }))
    .query(async ({ ctx, input }) => {
      try {
        const history = await getReferralHistory(ctx.user.id, input.limit);
        return history;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get referral history",
        });
      }
    }),

  // ==================== COMMISSIONS ====================

  getMyCommissions: protectedProcedure.query(async ({ ctx }) => {
    try {
      const stats = await getReferralStats(ctx.user.id);
      return {
        totalEarnings: stats.totalEarnings,
        currency: stats.totalEarningsCurrency,
        structure: getCommissionStructure(),
      };
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to get commissions",
      });
    }
  }),

  claimCommission: protectedProcedure
    .input(z.object({ commissionId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await claimCommission(ctx.user.id, input.commissionId);

        if (!result.success) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: result.error || "Failed to claim commission",
          });
        }

        return {
          success: true,
          amount: result.amount,
          message: `Commission claimed! You received ${result.amount} coins`,
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to claim commission",
        });
      }
    }),

  // ==================== COMMISSION STRUCTURE ====================

  getCommissionStructure: protectedProcedure.query(async () => {
    return getCommissionStructure();
  }),
});
