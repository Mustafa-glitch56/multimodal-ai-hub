/**
 * نظام الأتمتة الذكي المتقدم
 * إرسال إشعارات تلقائية وتحويل عمولات
 */

import { getDb } from "../db";
import { referralCommissions, subscriptions, coinTransactions, users } from "../../drizzle/schema";
import { eq, and, lte, gte } from "drizzle-orm";
import { notifyOwner } from "./notification";

// ==================== TYPES ====================

export interface AutomationRule {
  id: string;
  name: string;
  trigger: "commission_threshold" | "subscription_expiry" | "coin_depletion";
  condition: any;
  action: "send_notification" | "convert_coins" | "renew_subscription";
  enabled: boolean;
}

// ==================== AUTOMATION RULES ====================

const DEFAULT_AUTOMATION_RULES: AutomationRule[] = [
  {
    id: "commission-100",
    name: "تحويل عمولات عند الوصول إلى 100 عملة",
    trigger: "commission_threshold",
    condition: { amount: 100 },
    action: "convert_coins",
    enabled: true,
  },
  {
    id: "subscription-expiry",
    name: "إشعار قبل انتهاء الاشتراك بـ 7 أيام",
    trigger: "subscription_expiry",
    condition: { daysBeforeExpiry: 7 },
    action: "send_notification",
    enabled: true,
  },
  {
    id: "coin-depletion",
    name: "إشعار عند انخفاض العملات إلى 10",
    trigger: "coin_depletion",
    condition: { coinThreshold: 10 },
    action: "send_notification",
    enabled: true,
  },
];

// ==================== CHECK COMMISSION THRESHOLD ====================

/**
 * التحقق من تجاوز حد العمولة وتحويلها تلقائياً
 */
export async function checkCommissionThreshold(): Promise<void> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const rule = DEFAULT_AUTOMATION_RULES.find(
      (r) => r.id === "commission-100"
    );
    if (!rule || !rule.enabled) return;

    // الحصول على العمولات المعلقة
    const pendingCommissions = await db
      .select()
      .from(referralCommissions)
      .where(eq(referralCommissions.status, "pending"));

    // تجميع العمولات حسب المستخدم
    const commissionsByUser: { [key: number]: number } = {};
    pendingCommissions.forEach((comm) => {
      commissionsByUser[comm.referrerId] =
        (commissionsByUser[comm.referrerId] || 0) + comm.amount;
    });

    // معالجة العمولات التي تجاوزت الحد
    for (const [userId, totalAmount] of Object.entries(commissionsByUser)) {
      if (totalAmount >= rule.condition.amount) {
        await convertCommissionsToCoins(parseInt(userId), totalAmount);
      }
    }
  } catch (error) {
    console.error("Error checking commission threshold:", error);
  }
}

// ==================== CONVERT COMMISSIONS TO COINS ====================

/**
 * تحويل العمولات إلى عملات
 */
export async function convertCommissionsToCoins(
  userId: number,
  amount: number
): Promise<void> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // تحديث حالة العمولات
    await db
      .update(referralCommissions)
      .set({
        status: "paid",
        paidAt: new Date().toISOString(),
      })
      .where(
        and(
          eq(referralCommissions.referrerId, userId),
          eq(referralCommissions.status, "pending")
        )
      );

    // إضافة العملات
    await db.insert(coinTransactions).values({
      userId,
      amount,
      type: "admin_adjustment",
      description: `تحويل عمولات الإحالات: ${amount} عملة`,
    });

    // إرسال إشعار
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (user.length > 0) {
      await notifyOwner({
        title: "تحويل عمولات ناجح",
        content: `تم تحويل ${amount} عملة إلى حساب ${user[0].name}`,
      });
    }
  } catch (error) {
    console.error("Error converting commissions to coins:", error);
  }
}

// ==================== CHECK SUBSCRIPTION EXPIRY ====================

/**
 * التحقق من انتهاء الاشتراكات وإرسال إشعارات
 */
export async function checkSubscriptionExpiry(): Promise<void> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const rule = DEFAULT_AUTOMATION_RULES.find(
      (r) => r.id === "subscription-expiry"
    );
    if (!rule || !rule.enabled) return;

    const daysBeforeExpiry = rule.condition.daysBeforeExpiry || 7;
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + daysBeforeExpiry);

    // البحث عن الاشتراكات التي تنتهي قريباً
    const expiringSubscriptions = await db
      .select()
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.status, "active"),
          lte(subscriptions.currentPeriodEnd, expiryDate.toISOString()),
          gte(subscriptions.currentPeriodEnd, new Date().toISOString())
        )
      );

    // إرسال إشعارات
    for (const sub of expiringSubscriptions) {
      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, sub.userId))
        .limit(1);

      if (user.length > 0) {
        await notifyOwner({
          title: "تنبيه انتهاء الاشتراك",
          content: `الاشتراك الخاص بـ ${user[0].name} سينتهي في ${daysBeforeExpiry} أيام`,
        });
      }
    }
  } catch (error) {
    console.error("Error checking subscription expiry:", error);
  }
}

// ==================== CHECK COIN DEPLETION ====================

/**
 * التحقق من انخفاض العملات وإرسال إشعارات
 */
export async function checkCoinDepletion(): Promise<void> {
  try {
    const rule = DEFAULT_AUTOMATION_RULES.find(
      (r) => r.id === "coin-depletion"
    );
    if (!rule || !rule.enabled) return;

    const coinThreshold = rule.condition.coinThreshold || 10;

    // هنا يمكن إضافة منطق للتحقق من رصيد العملات
    // هذا يتطلب جدول لتخزين رصيد العملات الحالي للمستخدم
  } catch (error) {
    console.error("Error checking coin depletion:", error);
  }
}

// ==================== RUN ALL AUTOMATIONS ====================

/**
 * تشغيل جميع قواعد الأتمتة
 */
export async function runAllAutomations(): Promise<void> {
  try {
    console.log("Running automation rules...");
    await checkCommissionThreshold();
    await checkSubscriptionExpiry();
    await checkCoinDepletion();
    console.log("Automation rules completed");
  } catch (error) {
    console.error("Error running automations:", error);
  }
}

// ==================== SCHEDULE AUTOMATIONS ====================

/**
 * جدولة تشغيل الأتمتة كل ساعة
 */
export function scheduleAutomations(): void {
  // تشغيل الأتمتة كل ساعة
  setInterval(() => {
    runAllAutomations().catch(console.error);
  }, 60 * 60 * 1000);

  // تشغيل أول مرة فوراً
  runAllAutomations().catch(console.error);
}

// ==================== EXPORT ====================

export const smartAutomation = {
  checkCommissionThreshold,
  convertCommissionsToCoins,
  checkSubscriptionExpiry,
  checkCoinDepletion,
  runAllAutomations,
  scheduleAutomations,
};
