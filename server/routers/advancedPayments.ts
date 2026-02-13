import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createPaymentRequest,
  confirmPayment,
  getPaymentStatus,
  verifyTransaction,
  addCoinsToUser,
} from "../_core/advancedPaymentProcessor";
import { TRPCError } from "@trpc/server";

export const advancedPaymentsRouter = router({
  // ==================== CREATE PAYMENT ====================

  createPaymentRequest: protectedProcedure
    .input(
      z.object({
        cryptoType: z.enum(["bitcoin", "litecoin", "tron", "ethereum", "usdt"]),
        amount: z.string(),
        coinsAmount: z.number().positive(),
        walletAddress: z.string(),
        network: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await createPaymentRequest({
          userId: ctx.user.id,
          cryptoType: input.cryptoType,
          amount: input.amount,
          coinsAmount: input.coinsAmount,
          walletAddress: input.walletAddress,
          network: input.network,
        });

        if (!result.success) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: result.error || "Failed to create payment request",
          });
        }

        return {
          success: true,
          paymentId: result.paymentId,
          expiresAt: result.expiresAt,
          message: `تم إنشاء طلب الدفع. يرجى إرسال ${input.amount} ${input.cryptoType.toUpperCase()} إلى: ${input.walletAddress}`,
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create payment request",
        });
      }
    }),

  // ==================== CONFIRM PAYMENT ====================

  confirmPayment: protectedProcedure
    .input(
      z.object({
        paymentId: z.number(),
        transactionHash: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await confirmPayment(input.paymentId, input.transactionHash);

        if (!result.success) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: result.error || "Failed to confirm payment",
          });
        }

        return result;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to confirm payment",
        });
      }
    }),

  // ==================== GET PAYMENT STATUS ====================

  getPaymentStatus: protectedProcedure
    .input(z.object({ paymentId: z.number() }))
    .query(async ({ input }) => {
      try {
        const status = await getPaymentStatus(input.paymentId);

        if (!status) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Payment not found",
          });
        }

        return status;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get payment status",
        });
      }
    }),

  // ==================== VERIFY TRANSACTION ====================

  verifyTransaction: protectedProcedure
    .input(
      z.object({
        cryptoType: z.enum(["bitcoin", "litecoin", "tron", "ethereum", "usdt"]),
        txHash: z.string(),
        expectedAmount: z.string(),
      })
    )
    .query(async ({ input }) => {
      try {
        const result = await verifyTransaction(
          input.cryptoType,
          input.txHash,
          input.expectedAmount
        );

        return {
          confirmed: result.confirmed,
          confirmations: result.confirmations,
          valid: result.valid,
          message: result.confirmed
            ? "تم تأكيد المعاملة بنجاح!"
            : `جاري التحقق... (${result.confirmations} تأكيدات)`,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to verify transaction",
        });
      }
    }),

  // ==================== ADD COINS MANUALLY ====================

  addCoinsManually: protectedProcedure
    .input(z.object({ amount: z.number().positive() }))
    .mutation(async ({ ctx, input }) => {
      try {
        // فقط للمسؤولين
        const userRole = (ctx.user as any).role;
        if (userRole !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only admins can add coins manually",
          });
        }

        const success = await addCoinsToUser(
          ctx.user.id,
          input.amount,
          "admin_adjustment"
        );

        if (!success) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to add coins",
          });
        }

        return {
          success: true,
          amount: input.amount,
          message: `تم إضافة ${input.amount} عملة بنجاح!`,
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to add coins",
        });
      }
    }),
});
