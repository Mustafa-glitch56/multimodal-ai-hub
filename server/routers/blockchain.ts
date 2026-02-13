import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { blockchainVerification } from "../_core/blockchainVerification";
import { smartAutomation } from "../_core/smartAutomation";
import { TRPCError } from "@trpc/server";

export const blockchainRouter = router({
  // ==================== ETHEREUM ====================

  verifyEthereumTransaction: protectedProcedure
    .input(z.object({ txHash: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const result = await blockchainVerification.verifyEthereumTransaction(
          input.txHash
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to verify Ethereum transaction",
        });
      }
    }),

  verifyUSDTEthereum: protectedProcedure
    .input(
      z.object({
        txHash: z.string(),
        expectedAmount: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result =
          await blockchainVerification.verifyUSDTEthereumTransaction(
            input.txHash,
            input.expectedAmount
          );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to verify USDT Ethereum transaction",
        });
      }
    }),

  // ==================== BITCOIN ====================

  verifyBitcoinTransaction: protectedProcedure
    .input(
      z.object({
        txHash: z.string(),
        expectedAmount: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await blockchainVerification.verifyBitcoinTransaction(
          input.txHash,
          input.expectedAmount
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to verify Bitcoin transaction",
        });
      }
    }),

  // ==================== LITECOIN ====================

  verifyLitecoinTransaction: protectedProcedure
    .input(
      z.object({
        txHash: z.string(),
        expectedAmount: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await blockchainVerification.verifyLitecoinTransaction(
          input.txHash,
          input.expectedAmount
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to verify Litecoin transaction",
        });
      }
    }),

  // ==================== TRON ====================

  verifyTronTransaction: protectedProcedure
    .input(
      z.object({
        txHash: z.string(),
        expectedAmount: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await blockchainVerification.verifyTronTransaction(
          input.txHash,
          input.expectedAmount
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to verify Tron transaction",
        });
      }
    }),

  verifyUSDTTron: protectedProcedure
    .input(
      z.object({
        txHash: z.string(),
        expectedAmount: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await blockchainVerification.verifyUSDTTronTransaction(
          input.txHash,
          input.expectedAmount
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to verify USDT Tron transaction",
        });
      }
    }),

  // ==================== UNIVERSAL VERIFICATION ====================

  verifyTransaction: protectedProcedure
    .input(
      z.object({
        currency: z.enum(["BTC", "ETH", "LTC", "TRX", "USDT"]),
        txHash: z.string(),
        expectedAmount: z.number(),
        network: z.enum(["ethereum", "tron"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await blockchainVerification.verifyTransaction(
          input.currency,
          input.txHash,
          input.expectedAmount,
          input.network
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to verify transaction",
        });
      }
    }),

  // Automation operations handled in admin router
});
