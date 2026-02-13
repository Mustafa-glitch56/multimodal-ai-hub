import { getDb } from "../db";
import { paymentHistory, userCoins, subscriptions } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export interface PaymentInput {
  userId: number;
  amount: number;
  currency: "BTC" | "ETH" | "USDT" | "LTC" | "TRON";
  coinsToAdd: number;
  walletAddress: string;
  transactionHash?: string;
}

export interface PaymentResult {
  success: boolean;
  paymentId?: number;
  message: string;
  error?: string;
}

/**
 * Validates payment amount and currency
 */
export function validatePaymentInput(input: PaymentInput): { valid: boolean; error?: string } {
  if (input.amount <= 0) {
    return { valid: false, error: "Invalid amount" };
  }

  if (input.coinsToAdd <= 0) {
    return { valid: false, error: "Invalid coins amount" };
  }

  const validCurrencies = ["BTC", "ETH", "USDT", "LTC", "TRON"];
  if (!validCurrencies.includes(input.currency)) {
    return { valid: false, error: "Invalid currency" };
  }

  if (!input.walletAddress || input.walletAddress.length < 10) {
    return { valid: false, error: "Invalid wallet address" };
  }

  return { valid: true };
}

/**
 * Verifies payment on blockchain (mock implementation)
 * In production, this would check actual blockchain transactions
 */
export async function verifyPaymentOnBlockchain(
  currency: string,
  transactionHash: string,
  walletAddress: string,
  expectedAmount: number
): Promise<{ verified: boolean; error?: string }> {
  try {
    // Mock verification - in production, use blockchain APIs
    console.log(`Verifying ${currency} transaction: ${transactionHash}`);

    // Simulate blockchain verification
    if (!transactionHash || transactionHash.length < 10) {
      return { verified: false, error: "Invalid transaction hash" };
    }

    // In production, call actual blockchain APIs:
    // - For Bitcoin: use blockchain.com API or similar
    // - For Ethereum: use etherscan API or web3.js
    // - For USDT: check on Ethereum or Tron network
    // - For Litecoin: use blockchair API
    // - For Tron: use tronscan API

    return { verified: true };
  } catch (error) {
    return { verified: false, error: String(error) };
  }
}

/**
 * Creates a payment record in the database
 */
export async function createPaymentRecord(
  input: PaymentInput,
  status: "pending" | "succeeded" | "failed"
): Promise<number | null> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const result = await db.insert(paymentHistory).values({
      userId: input.userId,
      amount: Math.round(input.amount * 100), // Store in cents
      currency: input.currency,
      walletAddress: input.walletAddress,
      transactionHash: input.transactionHash || null,
      status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    // Get the inserted ID
    const payments = await db
      .select()
      .from(paymentHistory)
      .where(eq(paymentHistory.userId, input.userId))
      .orderBy((t) => t.createdAt);

    return payments[payments.length - 1]?.id || null;
  } catch (error) {
    console.error("Failed to create payment record:", error);
    return null;
  }
}

/**
 * Updates user's coin balance
 */
export async function updateUserCoins(
  userId: number,
  coinsToAdd: number
): Promise<{ success: boolean; newBalance?: number; error?: string }> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Get current balance
    const currentCoins = await db
      .select()
      .from(userCoins)
      .where(eq(userCoins.userId, userId))
      .limit(1);

    const newBalance = (currentCoins[0]?.balance || 0) + coinsToAdd;

    if (currentCoins[0]) {
      // Update existing record
      await db
        .update(userCoins)
        .set({
          balance: newBalance,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(userCoins.userId, userId));
    } else {
      // Create new record
      await db.insert(userCoins).values({
        userId,
        balance: newBalance,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    return { success: true, newBalance };
  } catch (error) {
    console.error("Failed to update user coins:", error);
    return { success: false, error: String(error) };
  }
}

/**
 * Activates or renews user subscription
 */
export async function activateSubscription(
  userId: number,
  planType: "free" | "premium" = "premium"
): Promise<{ success: boolean; error?: string }> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Check if subscription exists
    const existing = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .limit(1);

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days

    if (existing[0]) {
      // Update existing subscription
      await db
        .update(subscriptions)
        .set({
          status: "active",
          planType,
          expiresAt: expiresAt.toISOString(),
          updatedAt: now.toISOString(),
        })
        .where(eq(subscriptions.userId, userId));
    } else {
      // Create new subscription
      await db.insert(subscriptions).values({
        userId,
        planType,
        status: "active",
        expiresAt: expiresAt.toISOString(),
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Failed to activate subscription:", error);
    return { success: false, error: String(error) };
  }
}

/**
 * Main payment processing function
 */
export async function processPayment(input: PaymentInput): Promise<PaymentResult> {
  try {
    // 1. Validate input
    const validation = validatePaymentInput(input);
    if (!validation.valid) {
      return {
        success: false,
        message: "Payment validation failed",
        error: validation.error,
      };
    }

    // 2. Create pending payment record
    const paymentId = await createPaymentRecord(input, "pending");
    if (!paymentId) {
      return {
        success: false,
        message: "Failed to create payment record",
      };
    }

    // 3. Verify payment on blockchain
    let verified = false;
    if (input.transactionHash) {
      const verification = await verifyPaymentOnBlockchain(
        input.currency,
        input.transactionHash,
        input.walletAddress,
        input.amount
      );
      verified = verification.verified;

      if (!verified) {
        // Update payment status to failed
        const db = await getDb();
        if (db) {
          await db
            .update(paymentHistory)
            .set({
              status: "failed",
              updatedAt: new Date().toISOString(),
            })
            .where(eq(paymentHistory.id, paymentId));
        }

        return {
          success: false,
          paymentId,
          message: "Payment verification failed",
          error: verification.error,
        };
      }
    }

    // 4. Update user coins
    const coinsResult = await updateUserCoins(input.userId, input.coinsToAdd);
    if (!coinsResult.success) {
      // Update payment status to failed
      const db = await getDb();
      if (db) {
        await db
          .update(paymentHistory)
          .set({
            status: "failed",
            updatedAt: new Date().toISOString(),
          })
          .where(eq(paymentHistory.id, paymentId));
      }

      return {
        success: false,
        paymentId,
        message: "Failed to update user coins",
        error: coinsResult.error,
      };
    }

    // 5. Activate subscription if payment is for subscription
    await activateSubscription(input.userId, "premium");

    // 6. Update payment status to succeeded
    const db = await getDb();
    if (db) {
      await db
        .update(paymentHistory)
        .set({
          status: "succeeded",
          updatedAt: new Date().toISOString(),
        })
        .where(eq(paymentHistory.id, paymentId));
    }

    return {
      success: true,
      paymentId,
      message: `Payment processed successfully. ${input.coinsToAdd} coins added to your account.`,
    };
  } catch (error) {
    console.error("Payment processing error:", error);
    return {
      success: false,
      message: "Payment processing failed",
      error: String(error),
    };
  }
}

/**
 * Handles payment webhook from blockchain
 */
export async function handlePaymentWebhook(
  transactionHash: string,
  walletAddress: string,
  amount: number,
  currency: string
): Promise<{ success: boolean; message: string }> {
  try {
    // Find pending payment
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const payments = await db
      .select()
      .from(paymentHistory)
      .where(eq(paymentHistory.status, "pending"));

    const payment = payments.find(
      (p) =>
        p.walletAddress === walletAddress &&
        p.currency === currency &&
        p.amount === Math.round(amount * 100)
    );

    if (!payment) {
      return {
        success: false,
        message: "No matching pending payment found",
      };
    }

    // Verify on blockchain
    const verification = await verifyPaymentOnBlockchain(
      currency,
      transactionHash,
      walletAddress,
      amount
    );

    if (!verification.verified) {
      return {
        success: false,
        message: "Payment verification failed",
      };
    }

    // Update payment status
    await db
      .update(paymentHistory)
      .set({
        transactionHash,
        status: "succeeded",
        updatedAt: new Date().toISOString(),
      })
      .where(eq(paymentHistory.id, payment.id));

    // Update user coins
    const coinsResult = await updateUserCoins(payment.userId, payment.amount / 100);

    if (!coinsResult.success) {
      return {
        success: false,
        message: "Failed to update user coins",
      };
    }

    // Activate subscription
    await activateSubscription(payment.userId, "premium");

    return {
      success: true,
      message: "Payment webhook processed successfully",
    };
  } catch (error) {
    console.error("Webhook processing error:", error);
    return {
      success: false,
      message: String(error),
    };
  }
}
