/**
 * نظام الإحالات الذكي المتقدم
 * تتبع فوري للإحالات مع حساب العمولات التلقائي
 */

import { getDb } from "../db";
import { referralProgram, referralCommissions, users, subscriptions } from "../../drizzle/schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import crypto from "crypto";

// ==================== TYPES ====================

export interface ReferralStats {
  totalReferrals: number;
  completedReferrals: number;
  pendingReferrals: number;
  totalEarnings: number;
  totalEarningsCurrency: string;
  referralCode: string;
  referralLink: string;
}

export interface ReferralCommissionInfo {
  level: number;
  percentage: number;
  description: string;
}

// ==================== CONSTANTS ====================

const REFERRAL_COMMISSION_STRUCTURE: ReferralCommissionInfo[] = [
  { level: 1, percentage: 100, description: "Direct referral - 10 coins" },
  { level: 2, percentage: 50, description: "Level 2 referral - 5 coins" },
  { level: 3, percentage: 20, description: "Level 3 referral - 2 coins" },
];

const REFERRAL_EXPIRY_DAYS = 90;
const REFERRAL_CODE_LENGTH = 12;

// ==================== GENERATE REFERRAL CODE ====================

/**
 * توليد رمز إحالة فريد وآمن
 */
export function generateReferralCode(): string {
  return crypto
    .randomBytes(REFERRAL_CODE_LENGTH / 2)
    .toString("hex")
    .toUpperCase()
    .substring(0, REFERRAL_CODE_LENGTH);
}

// ==================== CREATE REFERRAL ====================

/**
 * إنشاء رمز إحالة جديد للمستخدم
 */
export async function createReferralCode(userId: number): Promise<string> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const existingReferral = await db
      .select()
      .from(referralProgram)
      .where(eq(referralProgram.referrerId, userId))
      .limit(1);

    if (existingReferral.length > 0) {
      return existingReferral[0].referralCode;
    }

    const referralCode = generateReferralCode();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFERRAL_EXPIRY_DAYS);
    const expiresAtString = expiresAt.toISOString();

    await db.insert(referralProgram).values({
      referrerId: userId,
      referralCode,
      status: "pending",
      commissionAmount: 0,
      commissionCurrency: "coins",
      expiresAt: expiresAtString,
    });

    return referralCode;
  } catch (error) {
    console.error("Error creating referral code:", error);
    throw error;
  }
}

// ==================== VALIDATE REFERRAL ====================

/**
 * التحقق من صحة رمز الإحالة
 */
export async function validateReferralCode(
  referralCode: string
): Promise<{
  valid: boolean;
  referrerId?: number;
  referrerName?: string;
  error?: string;
}> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const referral = await db
      .select()
      .from(referralProgram)
      .where(eq(referralProgram.referralCode, referralCode))
      .limit(1);

    if (referral.length === 0) {
      return { valid: false, error: "Referral code not found" };
    }

    const ref = referral[0];

    // التحقق من انتهاء الصلاحية
    if (new Date(ref.expiresAt) < new Date()) {
      return { valid: false, error: "Referral code expired" };
    }

    // الحصول على بيانات المحيل
    const referrer = await db
      .select()
      .from(users)
      .where(eq(users.id, ref.referrerId))
      .limit(1);

    return {
      valid: true,
      referrerId: ref.referrerId,
      referrerName: referrer[0]?.name || "Unknown",
    };
  } catch (error) {
    console.error("Error validating referral code:", error);
    return { valid: false, error: String(error) };
  }
}

// ==================== PROCESS REFERRAL ====================

/**
 * معالجة الإحالة الناجحة وإضافة العمولة
 */
export async function processSuccessfulReferral(
  referralCode: string,
  newUserId: number
): Promise<{
  success: boolean;
  commissionAmount?: number;
  error?: string;
}> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // التحقق من الرمز
    const validation = await validateReferralCode(referralCode);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    const referrerId = validation.referrerId!;

    // تحديث الإحالة
    await db
      .update(referralProgram)
      .set({
        referredUserId: newUserId,
        status: "completed",
        completedAt: new Date().toISOString(),
      })
      .where(eq(referralProgram.referralCode, referralCode));

    // إضافة العمولة (10 عملات للمستوى الأول)
    const commissionAmount = 10;
    await db.insert(referralCommissions).values({
      referrerId,
      referralId: (
        await db
          .select()
          .from(referralProgram)
          .where(eq(referralProgram.referralCode, referralCode))
      )[0].id,
      amount: commissionAmount,
      currency: "coins",
      status: "pending",
    });

    return { success: true, commissionAmount };
  } catch (error) {
    console.error("Error processing referral:", error);
    return { success: false, error: String(error) };
  }
}

// ==================== GET REFERRAL STATS ====================

/**
 * الحصول على إحصائيات الإحالات للمستخدم
 */
export async function getReferralStats(userId: number): Promise<ReferralStats> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // الحصول على رمز الإحالة
    const referrals = await db
      .select()
      .from(referralProgram)
      .where(eq(referralProgram.referrerId, userId));

    if (referrals.length === 0) {
      const code = await createReferralCode(userId);
      return {
        totalReferrals: 0,
        completedReferrals: 0,
        pendingReferrals: 0,
        totalEarnings: 0,
        totalEarningsCurrency: "coins",
        referralCode: code,
        referralLink: `${process.env.VITE_FRONTEND_URL}/register?ref=${code}`,
      };
    }

    const referral = referrals[0];

    // حساب الإحالات المكتملة والمعلقة
    const completedCount = referrals.filter(
      (r) => r.status === "completed"
    ).length;
    const pendingCount = referrals.filter(
      (r) => r.status === "pending"
    ).length;

    // حساب إجمالي الأرباح
    const commissions = await db
      .select()
      .from(referralCommissions)
      .where(eq(referralCommissions.referrerId, userId));

    const totalEarnings = commissions.reduce((sum, c) => sum + c.amount, 0);

    return {
      totalReferrals: referrals.length,
      completedReferrals: completedCount,
      pendingReferrals: pendingCount,
      totalEarnings,
      totalEarningsCurrency: "coins",
      referralCode: referral.referralCode,
      referralLink: `${process.env.VITE_FRONTEND_URL}/register?ref=${referral.referralCode}`,
    };
  } catch (error) {
    console.error("Error getting referral stats:", error);
    throw error;
  }
}

// ==================== GET REFERRAL HISTORY ====================

/**
 * الحصول على سجل الإحالات
 */
export async function getReferralHistory(
  userId: number,
  limit = 50
): Promise<any[]> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const referrals = await db
      .select()
      .from(referralProgram)
      .where(eq(referralProgram.referrerId, userId))
      .orderBy(desc(referralProgram.createdAt))
      .limit(limit);

    // إثراء البيانات مع معلومات المستخدم المحال
    const enrichedReferrals = await Promise.all(
      referrals.map(async (ref) => {
        if (ref.referredUserId) {
          const referredUser = await db
            .select()
            .from(users)
            .where(eq(users.id, ref.referredUserId))
            .limit(1);

          return {
            ...ref,
            referredUserName: referredUser[0]?.name || "Unknown",
            referredUserEmail: referredUser[0]?.email || "Unknown",
          };
        }
        return ref;
      })
    );

    return enrichedReferrals;
  } catch (error) {
    console.error("Error getting referral history:", error);
    throw error;
  }
}

// ==================== CLAIM COMMISSION ====================

/**
 * المطالبة بالعمولة وتحويلها إلى عملات
 */
export async function claimCommission(
  userId: number,
  commissionId: number
): Promise<{
  success: boolean;
  amount?: number;
  error?: string;
}> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const commission = await db
      .select()
      .from(referralCommissions)
      .where(
        and(
          eq(referralCommissions.id, commissionId),
          eq(referralCommissions.referrerId, userId)
        )
      )
      .limit(1);

    if (commission.length === 0) {
      return { success: false, error: "Commission not found" };
    }

    const comm = commission[0];

    if (comm.status !== "pending") {
      return { success: false, error: "Commission already claimed" };
    }

    // تحديث حالة العمولة
    await db
      .update(referralCommissions)
      .set({
        status: "paid",
        paidAt: new Date().toISOString(),
      })
      .where(eq(referralCommissions.id, commissionId));

    return { success: true, amount: comm.amount };
  } catch (error) {
    console.error("Error claiming commission:", error);
    return { success: false, error: String(error) };
  }
}

// ==================== GET COMMISSION STRUCTURE ====================

/**
 * الحصول على هيكل العمولات
 */
export function getCommissionStructure(): ReferralCommissionInfo[] {
  return REFERRAL_COMMISSION_STRUCTURE;
}

// ==================== EXPORT ====================

export const referralSystemFixed = {
  generateReferralCode,
  createReferralCode,
  validateReferralCode,
  processSuccessfulReferral,
  getReferralStats,
  getReferralHistory,
  claimCommission,
  getCommissionStructure,
};
