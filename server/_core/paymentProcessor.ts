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
 */
export async function verifyPaymentOnBlockchain(
  currency: string,
  transactionHash: string
): Promise<{ verified: boolean; confirmations: number }> {
  // Mock verification - in production, use actual blockchain APIs
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return {
    verified: true,
    confirmations: 6,
  };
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

    // stripePaymentIntentId is required in schema, use a crypto-payment identifier
    const paymentRef = `crypto_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    await db.insert(paymentHistory).values({
      userId: input.userId,
      amount: Math.round(input.amount * 100),
      currency: input.currency.substring(0, 3),
      walletAddress: input.walletAddress,
      transactionHash: input.transactionHash || null,
      stripePaymentIntentId: paymentRef,
      status,
    });

    // Get the inserted ID
    const payments = await db
      .select()
      .from(paymentHistory)
      .where(eq(paymentHistory.userId, input.userId));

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

    // Get current balance - userCoins uses totalCoins, not balance
    const currentCoins = await db
      .select()
      .from(userCoins)
      .where(eq(userCoins.userId, userId))
      .limit(1);

    const currentTotal = currentCoins[0]?.totalCoins || 0;
    const newBalance = currentTotal + coinsToAdd;

    if (currentCoins[0]) {
      // Update existing record
      await db
        .update(userCoins)
        .set({
          totalCoins: newBalance,
        })
        .where(eq(userCoins.userId, userId));
    } else {
      // Create new record
      await db.insert(userCoins).values({
        userId,
        totalCoins: newBalance,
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
    const periodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days

    if (existing[0]) {
      // Update existing subscription - use currentPeriodEnd instead of expiresAt
      await db
        .update(subscriptions)
        .set({
          status: "active",
          planType,
          currentPeriodStart: now.toISOString(),
          currentPeriodEnd: periodEnd.toISOString(),
        })
        .where(eq(subscriptions.userId, userId));
    } else {
      // Create new subscription - use currentPeriodEnd instead of expiresAt
      await db.insert(subscriptions).values({
        userId,
        planType,
        status: "active",
        currentPeriodStart: now.toISOString(),
        currentPeriodEnd: periodEnd.toISOString(),
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Failed to activate subscription:", error);
    return { success: false, error: String(error) };
  }
}

/**
 * Processes a complete payment flow
 */
export async function processPayment(input: PaymentInput): Promise<PaymentResult> {
  // Validate input
  const validation = validatePaymentInput(input);
  if (!validation.valid) {
    return { success: false, message: validation.error || "Validation failed" };
  }

  // Create pending payment record
  const paymentId = await createPaymentRecord(input, "pending");
  if (!paymentId) {
    return { success: false, message: "Failed to create payment record" };
  }

  try {
    // Verify on blockchain if transaction hash provided
    if (input.transactionHash) {
      const verification = await verifyPaymentOnBlockchain(
        input.currency,
        input.transactionHash
      );

      if (!verification.verified) {
        await createPaymentRecord(input, "failed");
        return {
          success: false,
          paymentId,
          message: "Payment verification failed",
        };
      }
    }

    // Update coins
    const coinsResult = await updateUserCoins(input.userId, input.coinsToAdd);
    if (!coinsResult.success) {
      return {
        success: false,
        paymentId,
        message: "Failed to update coin balance",
        error: coinsResult.error,
      };
    }

    // Activate subscription
    await activateSubscription(input.userId, "premium");

    // Update payment status to succeeded
    const db = await getDb();
    if (db) {
      await db
        .update(paymentHistory)
        .set({ status: "succeeded" })
        .where(eq(paymentHistory.id, paymentId));
    }

    return {
      success: true,
      paymentId,
      message: `Payment processed successfully. ${input.coinsToAdd} coins added.`,
    };
  } catch (error) {
    console.error("Payment processing error:", error);
    return {
      success: false,
      paymentId,
      message: "Payment processing failed",
      error: String(error),
    };
  }
}

/**
 * Gets user's current coin balance
 */
export async function getUserCoinBalance(userId: number): Promise<number> {
  try {
    const db = await getDb();
    if (!db) return 0;

    const coins = await db
      .select()
      .from(userCoins)
      .where(eq(userCoins.userId, userId))
      .limit(1);

    return coins[0]?.totalCoins || 0;
  } catch (error) {
    console.error("Failed to get coin balance:", error);
    return 0;
  }
}

/**
 * Gets user's subscription status
 */
export async function getUserSubscription(userId: number) {
  try {
    const db = await getDb();
    if (!db) return null;

    const sub = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .limit(1);

    return sub[0] || null;
  } catch (error) {
    console.error("Failed to get subscription:", error);
    return null;
  }
}
