import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { walletIntegration } from "../_core/walletIntegration";
import { TRPCError } from "@trpc/server";

export const walletsRouter = router({
  // ==================== CONNECTION ====================

  connectMetaMask: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      // في الواقع، هذا يتم من جانب العميل
      return {
        message: "Use connectMetaMask() from client-side walletIntegration",
      };
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to connect MetaMask",
      });
    }
  }),

  connectTrustWallet: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      return {
        message: "Use connectTrustWallet() from client-side walletIntegration",
      };
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to connect Trust Wallet",
      });
    }
  }),

  // ==================== BALANCE ====================

  getWalletBalance: protectedProcedure
    .input(
      z.object({
        address: z.string(),
        network: z.string().default("ethereum"),
      })
    )
    .query(async ({ input }) => {
      try {
        const result = await walletIntegration.getWalletBalance(
          input.address,
          input.network
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get wallet balance",
        });
      }
    }),

  getTokenBalance: protectedProcedure
    .input(
      z.object({
        address: z.string(),
        tokenAddress: z.string(),
        network: z.string().default("ethereum"),
      })
    )
    .query(async ({ input }) => {
      try {
        const result = await walletIntegration.getTokenBalance(
          input.address,
          input.tokenAddress,
          input.network
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get token balance",
        });
      }
    }),

  // ==================== SIGNING ====================

  signMessage: protectedProcedure
    .input(
      z.object({
        message: z.string(),
        address: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await walletIntegration.signMessage(
          input.message,
          input.address
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to sign message",
        });
      }
    }),

  verifySignature: protectedProcedure
    .input(
      z.object({
        message: z.string(),
        signature: z.string(),
        address: z.string(),
      })
    )
    .query(async ({ input }) => {
      try {
        const valid = walletIntegration.verifySignature(
          input.message,
          input.signature,
          input.address
        );
        return { valid };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to verify signature",
        });
      }
    }),

  // ==================== TRANSACTIONS ====================

  sendETHTransaction: protectedProcedure
    .input(
      z.object({
        toAddress: z.string(),
        amount: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await walletIntegration.sendETHTransaction(
          input.toAddress,
          input.amount
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to send ETH transaction",
        });
      }
    }),

  sendTokenTransaction: protectedProcedure
    .input(
      z.object({
        toAddress: z.string(),
        amount: z.string(),
        tokenAddress: z.string(),
        decimals: z.number().default(6),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await walletIntegration.sendTokenTransaction(
          input.toAddress,
          input.amount,
          input.tokenAddress,
          input.decimals
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to send token transaction",
        });
      }
    }),

  // ==================== SMART CONTRACTS ====================

  callSmartContract: protectedProcedure
    .input(
      z.object({
        contractAddress: z.string(),
        abi: z.array(z.any()),
        functionName: z.string(),
        args: z.array(z.any()).default([]),
        value: z.string().default("0"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await walletIntegration.callSmartContract(
          input.contractAddress,
          input.abi,
          input.functionName,
          input.args,
          input.value
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to call smart contract",
        });
      }
    }),

  // ==================== NETWORK ====================

  switchNetwork: protectedProcedure
    .input(z.object({ chainId: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const result = await walletIntegration.switchNetwork(input.chainId);
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to switch network",
        });
      }
    }),

  addNetwork: protectedProcedure
    .input(
      z.object({
        chainId: z.number(),
        chainName: z.string(),
        rpcUrl: z.string(),
        symbol: z.string(),
        explorerUrl: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await walletIntegration.addNetwork(
          input.chainId,
          input.chainName,
          input.rpcUrl,
          input.symbol,
          input.explorerUrl
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to add network",
        });
      }
    }),

  // ==================== MONITORING ====================

  monitorTransaction: protectedProcedure
    .input(
      z.object({
        txHash: z.string(),
        network: z.string().default("ethereum"),
      })
    )
    .query(async ({ input }) => {
      try {
        const result = await walletIntegration.monitorTransaction(
          input.txHash,
          input.network
        );
        return result;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to monitor transaction",
        });
      }
    }),

  // ==================== CONFIGURATION ====================

  getNetworkConfig: protectedProcedure.query(async () => {
    return walletIntegration.NETWORK_CONFIG;
  }),

  getSupportedTokens: protectedProcedure.query(async () => {
    return walletIntegration.SUPPORTED_TOKENS;
  }),
});
