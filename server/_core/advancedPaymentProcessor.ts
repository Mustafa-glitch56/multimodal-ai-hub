/**
 * نظام معالجة الدفع المتقدم والآمن
 * تأكيد فوري من Blockchain وتحديث تلقائي للرصيد
 */

import { getDb } from "../db";
import {
  cryptoPayments,
  coinTransactions,
  users,
  subscriptions,
} from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";

// ==================== TYPES ====================

export interface PaymentRequest {
  userId: number;
  cryptoType: "bitcoin" | "litecoin" | "tron" | "ethereum" | "usdt";
  amount: string;
  coinsAmount: number;
  walletAddress: string;
  network: string;
}

export interface PaymentConfirmation {
  success: boolean;
  transactionHash?: string;
  confirmations?: number;
  coinsAdded?: number;
  message?: string;
  error?: string;
}

export interface PaymentStatus {
  id: number;
  status: "pending" | "confirmed" | "failed" | "cancelled";
  confirmations: number;
  requiredConfirmations: number;
  transactionHash?: string;
  createdAt: string;
  confirmedAt?: string;
}

// ==================== CONSTANTS ====================

const REQUIRED_CONFIRMATIONS: { [key: string]: number } = {
  bitcoin: 3,
  litecoin: 6,
  ethereum: 12,
  tron: 20,
  usdt: 12, // USDT on Ethereum
};

const CONFIRMATION_CHECK_INTERVAL = 30000; // 30 seconds
const MAX_RETRY_ATTEMPTS = 5;

// ==================== PAYMENT VERIFICATION ====================

/**
 * التحقق من معاملة Ethereum/USDT
 */
async function verifyEthereumTransaction(
  txHash: string,
  expectedAmount: string
): Promise<{
  confirmed: boolean;
  confirmations: number;
  valid: boolean;
}> {
  try {
    const response = await fetch(
      `https://api.etherscan.io/api?module=proxy&action=eth_getTransactionReceipt&txhash=${txHash}&apikey=YourEtherscanAPIKey`
    );
    const data = await response.json();

    if (data.result && data.result.status === "0x1") {
      // Get confirmations
      const blockResponse = await fetch(
        `https://api.etherscan.io/api?module=proxy&action=eth_blockNumber&apikey=YourEtherscanAPIKey`
      );
      const blockData = await blockResponse.json();
      const currentBlock = parseInt(blockData.result, 16);
      const txBlock = parseInt(data.result.blockNumber, 16);
      const confirmations = currentBlock - txBlock;

      return {
        confirmed: confirmations >= REQUIRED_CONFIRMATIONS.ethereum,
        confirmations,
        valid: true,
      };
    }

    return { confirmed: false, confirmations: 0, valid: false };
  } catch (error) {
    console.error("Error verifying Ethereum transaction:", error);
    return { confirmed: false, confirmations: 0, valid: false };
  }
}

/**
 * التحقق من معاملة Bitcoin
 */
async function verifyBitcoinTransaction(
  txHash: string,
  expectedAmount: string
): Promise<{
  confirmed: boolean;
  confirmations: number;
  valid: boolean;
}> {
  try {
    const response = await fetch(`https://blockchair.com/bitcoin/transactions/${txHash}`);
    const data = await response.json();

    if (data.data && data.data[txHash]) {
      const tx = data.data[txHash];
      const confirmations = tx.confirmations || 0;

      return {
        confirmed: confirmations >= REQUIRED_CONFIRMATIONS.bitcoin,
        confirmations,
        valid: true,
      };
    }

    return { confirmed: false, confirmations: 0, valid: false };
  } catch (error) {
    console.error("Error verifying Bitcoin transaction:", error);
    return { confirmed: false, confirmations: 0, valid: false };
  }
}

/**
 * التحقق من معاملة Litecoin
 */
async function verifyLitecoinTransaction(
  txHash: string,
  expectedAmount: string
): Promise<{
  confirmed: boolean;
  confirmations: number;
  valid: boolean;
}> {
  try {
    const response = await fetch(`https://blockchair.com/litecoin/transactions/${txHash}`);
    const data = await response.json();

    if (data.data && data.data[txHash]) {
      const tx = data.data[txHash];
      const confirmations = tx.confirmations || 0;

      return {
        confirmed: confirmations >= REQUIRED_CONFIRMATIONS.litecoin,
        confirmations,
        valid: true,
      };
    }

    return { confirmed: false, confirmations: 0, valid: false };
  } catch (error) {
    console.error("Error verifying Litecoin transaction:", error);
    return { confirmed: false, confirmations: 0, valid: false };
  }
}

/**
 * التحقق من معاملة Tron
 */
async function verifyTronTransaction(
  txHash: string,
  expectedAmount: string
): Promise<{
  confirmed: boolean;
  confirmations: number;
  valid: boolean;
}> {
  try {
    const response = await fetch(`https://api.trongrid.io/v1/transactions/${txHash}`);
    const data = await response.json();

    if (data.transaction) {
      // Tron transactions are confirmed after 19 blocks
      const confirmations = data.transaction.ret?.[0]?.contractRet === "Success" ? 20 : 0;

      return {
        confirmed: confirmations >= REQUIRED_CONFIRMATIONS.tron,
        confirmations,
        valid: true,
      };
    }

    return { confirmed: false, confirmations: 0, valid: false };
  } catch (error) {
    console.error("Error verifying Tron transaction:", error);
    return { confirmed: false, confirmations: 0, valid: false };
  }
}

// ==================== VERIFY TRANSACTION ====================

/**
 * التحقق من معاملة حسب نوع العملة
 */
export async function verifyTransaction(
  cryptoType: string,
  txHash: string,
  expectedAmount: string
): Promise<{
  confirmed: boolean;
  confirmations: number;
  valid: boolean;
}> {
  switch (cryptoType) {
    case "ethereum":
    case "usdt":
      return verifyEthereumTransaction(txHash, expectedAmount);
    case "bitcoin":
      return verifyBitcoinTransaction(txHash, expectedAmount);
    case "litecoin":
      return verifyLitecoinTransaction(txHash, expectedAmount);
    case "tron":
      return verifyTronTransaction(txHash, expectedAmount);
    default:
      return { confirmed: false, confirmations: 0, valid: false };
  }
}

// ==================== CREATE PAYMENT ====================

/**
 * إنشاء طلب دفع جديد
 */
export async function createPaymentRequest(
  request: PaymentRequest
): Promise<{
  success: boolean;
  paymentId?: number;
  expiresAt?: string;
  error?: string;
}> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // التحقق من المستخدم
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, request.userId))
      .limit(1);

    if (user.length === 0) {
      return { success: false, error: "User not found" };
    }

    // إنشاء طلب الدفع
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // ينتهي بعد ساعة

    const result = await db.insert(cryptoPayments).values({
      userId: request.userId,
      cryptoType: request.cryptoType as any,
      network: request.network,
      amount: request.amount,
      coinsAmount: request.coinsAmount,
      walletAddress: request.walletAddress,
      status: "pending",
      confirmations: 0,
      requiredConfirmations: REQUIRED_CONFIRMATIONS[request.cryptoType],
      expiresAt: expiresAt.toISOString(),
    });

    return {
      success: true,
      paymentId: result[0]?.insertId as number,
      expiresAt: expiresAt.toISOString(),
    };
  } catch (error) {
    console.error("Error creating payment request:", error);
    return { success: false, error: String(error) };
  }
}

// ==================== CONFIRM PAYMENT ====================

/**
 * تأكيد الدفع وتحديث الرصيد
 */
export async function confirmPayment(
  paymentId: number,
  transactionHash: string
): Promise<PaymentConfirmation> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // الحصول على بيانات الدفع
    const payment = await db
      .select()
      .from(cryptoPayments)
      .where(eq(cryptoPayments.id, paymentId))
      .limit(1);

    if (payment.length === 0) {
      return { success: false, error: "Payment not found" };
    }

    const pay = payment[0];

    // التحقق من المعاملة
    const verification = await verifyTransaction(
      pay.cryptoType,
      transactionHash,
      pay.amount
    );

    if (!verification.valid) {
      // تحديث حالة الدفع إلى فشل
      await db
        .update(cryptoPayments)
        .set({
          status: "failed",
          transactionHash,
        })
        .where(eq(cryptoPayments.id, paymentId));

      return { success: false, error: "Invalid transaction" };
    }

    // تحديث الدفع
    await db
      .update(cryptoPayments)
      .set({
        transactionHash,
        confirmations: verification.confirmations,
        status: verification.confirmed ? "confirmed" : "pending",
        confirmedAt: verification.confirmed ? new Date().toISOString() : undefined,
      })
      .where(eq(cryptoPayments.id, paymentId));

    // إذا تم تأكيد الدفع، أضف العملات
    if (verification.confirmed) {
      await addCoinsToUser(pay.userId, pay.coinsAmount, "crypto_payment");

      // تحديث الاشتراك إذا لزم الأمر
      await updateSubscriptionIfNeeded(pay.userId);

      return {
        success: true,
        transactionHash,
        confirmations: verification.confirmations,
        coinsAdded: pay.coinsAmount,
        message: `تم إضافة ${pay.coinsAmount} عملة إلى حسابك بنجاح!`,
      };
    }

    return {
      success: true,
      transactionHash,
      confirmations: verification.confirmations,
      message: `جاري التحقق من المعاملة... (${verification.confirmations}/${REQUIRED_CONFIRMATIONS[pay.cryptoType]} تأكيدات)`,
    };
  } catch (error) {
    console.error("Error confirming payment:", error);
    return { success: false, error: String(error) };
  }
}

// ==================== ADD COINS TO USER ====================

/**
 * إضافة عملات للمستخدم
 */
export async function addCoinsToUser(
  userId: number,
  amount: number,
  type: "crypto_payment" | "referral" | "admin_adjustment" = "crypto_payment"
): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // إضافة معاملة العملات
    await db.insert(coinTransactions).values({
      userId,
      amount,
      type: type as any,
      description:
        type === "crypto_payment"
          ? `إضافة عملات من دفع رقمي: ${amount} عملة`
          : type === "referral"
          ? `عمولة إحالة: ${amount} عملة`
          : `تعديل يدوي من الإدارة: ${amount} عملة`,
    });

    return true;
  } catch (error) {
    console.error("Error adding coins to user:", error);
    return false;
  }
}

// ==================== UPDATE SUBSCRIPTION ====================

/**
 * تحديث الاشتراك إذا لزم الأمر
 */
async function updateSubscriptionIfNeeded(userId: number): Promise<void> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const userSubs = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .limit(1);

    if (userSubs.length === 0) {
      // إنشاء اشتراك جديد
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1);

      await db.insert(subscriptions).values({
        userId,
        planType: "premium",
        status: "active",
        currentPeriodStart: new Date().toISOString(),
        currentPeriodEnd: endDate.toISOString(),
        autoRenew: true,
      });
    } else {
      // تحديث الاشتراك الموجود
      const sub = userSubs[0];
      const newEndDate = new Date(sub.currentPeriodEnd || new Date());
      newEndDate.setMonth(newEndDate.getMonth() + 1);

      await db
        .update(subscriptions)
        .set({
          status: "active",
          currentPeriodEnd: newEndDate.toISOString(),
        })
        .where(eq(subscriptions.userId, userId));
    }
  } catch (error) {
    console.error("Error updating subscription:", error);
  }
}

// ==================== GET PAYMENT STATUS ====================

/**
 * الحصول على حالة الدفع
 */
export async function getPaymentStatus(paymentId: number): Promise<PaymentStatus | null> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const payment = await db
      .select()
      .from(cryptoPayments)
      .where(eq(cryptoPayments.id, paymentId))
      .limit(1);

    if (payment.length === 0) {
      return null;
    }

    const pay = payment[0];

    return {
      id: pay.id,
      status: pay.status,
      confirmations: pay.confirmations,
      requiredConfirmations: pay.requiredConfirmations,
      transactionHash: pay.transactionHash || undefined,
      createdAt: pay.createdAt,
      confirmedAt: pay.confirmedAt || undefined,
    };
  } catch (error) {
    console.error("Error getting payment status:", error);
    return null;
  }
}

// ==================== MONITOR PENDING PAYMENTS ====================

/**
 * مراقبة الدفعات المعلقة وتحديثها تلقائياً
 */
export async function monitorPendingPayments(): Promise<void> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const pendingPayments = await db
      .select()
      .from(cryptoPayments)
      .where(eq(cryptoPayments.status, "pending"));

    for (const payment of pendingPayments) {
      if (!payment.transactionHash) continue;

      // التحقق من المعاملة
      const verification = await verifyTransaction(
        payment.cryptoType,
        payment.transactionHash,
        payment.amount
      );

      // تحديث الدفع
      if (verification.confirmed && payment.status === "pending") {
        await confirmPayment(payment.id, payment.transactionHash);
      } else if (verification.confirmations > payment.confirmations) {
        // تحديث عدد التأكيدات
        await db
          .update(cryptoPayments)
          .set({
            confirmations: verification.confirmations,
          })
          .where(eq(cryptoPayments.id, payment.id));
      }
    }
  } catch (error) {
    console.error("Error monitoring pending payments:", error);
  }
}

// ==================== SCHEDULE MONITORING ====================

/**
 * جدولة مراقبة الدفعات المعلقة
 */
export function schedulePaymentMonitoring(): void {
  // مراقبة الدفعات كل 30 ثانية
  setInterval(() => {
    monitorPendingPayments().catch(console.error);
  }, CONFIRMATION_CHECK_INTERVAL);

  // تشغيل أول مرة فوراً
  monitorPendingPayments().catch(console.error);
}

// ==================== EXPORT ====================

export const advancedPaymentProcessor = {
  createPaymentRequest,
  confirmPayment,
  addCoinsToUser,
  getPaymentStatus,
  monitorPendingPayments,
  schedulePaymentMonitoring,
  verifyTransaction,
};
