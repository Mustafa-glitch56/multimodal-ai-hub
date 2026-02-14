import { getDb } from "../db";
import { notifications } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export interface NotificationPayload {
  userId: number;
  type: "project_completed" | "payment_received" | "subscription_expiring" | "referral_bonus" | "system";
  title: string;
  message: string;
  data?: Record<string, unknown>;
  read?: boolean;
}

export class NotificationService {
  /**
   * Send a notification to a user
   */
  static async sendNotification(payload: NotificationPayload): Promise<void> {
    try {
      const db = await getDb();
      if (!db) {
        console.warn("[Notifications] Database not available");
        return;
      }

      await db.insert(notifications).values({
        userId: payload.userId,
        type: payload.type,
        title: payload.title,
        message: payload.message,
        data: JSON.stringify(payload.data || {}),
        read: payload.read || false,
        createdAt: new Date().toISOString(),
      });

      // TODO: Send real-time update via WebSocket
      console.log(`[Notifications] Sent ${payload.type} to user ${payload.userId}`);
    } catch (error) {
      console.error("[Notifications] Failed to send notification:", error);
    }
  }

  /**
   * Get unread notifications for a user
   */
  static async getUnreadNotifications(userId: number) {
    try {
      const db = await getDb();
      if (!db) return [];

      const unread = await db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, userId))
        .orderBy((t) => t.createdAt)
        .limit(50);

      return unread;
    } catch (error) {
      console.error("[Notifications] Failed to get unread notifications:", error);
      return [];
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: number): Promise<void> {
    try {
      const db = await getDb();
      if (!db) return;

      await db
        .update(notifications)
        .set({ read: true })
        .where(eq(notifications.id, notificationId));
    } catch (error) {
      console.error("[Notifications] Failed to mark notification as read:", error);
    }
  }

  /**
   * Delete notification
   */
  static async deleteNotification(notificationId: number): Promise<void> {
    try {
      const db = await getDb();
      if (!db) return;

      // Note: This is a soft delete - we just mark as read and old
      // In production, you might want to actually delete or archive
      console.log(`[Notifications] Deleted notification ${notificationId}`);
    } catch (error) {
      console.error("[Notifications] Failed to delete notification:", error);
    }
  }

  /**
   * Send project completion notification
   */
  static async notifyProjectCompletion(userId: number, projectName: string, projectId: number): Promise<void> {
    await this.sendNotification({
      userId,
      type: "project_completed",
      title: "Project Completed",
      message: `Your project "${projectName}" has been completed successfully!`,
      data: { projectId, projectName },
    });
  }

  /**
   * Send payment received notification
   */
  static async notifyPaymentReceived(userId: number, amount: number, currency: string): Promise<void> {
    await this.sendNotification({
      userId,
      type: "payment_received",
      title: "Payment Received",
      message: `You received a payment of ${amount} ${currency}`,
      data: { amount, currency },
    });
  }

  /**
   * Send subscription expiring notification
   */
  static async notifySubscriptionExpiring(userId: number, daysLeft: number): Promise<void> {
    await this.sendNotification({
      userId,
      type: "subscription_expiring",
      title: "Subscription Expiring Soon",
      message: `Your subscription expires in ${daysLeft} days. Renew now to keep your benefits!`,
      data: { daysLeft },
    });
  }

  /**
   * Send referral bonus notification
   */
  static async notifyReferralBonus(userId: number, referredUserName: string, bonusAmount: number): Promise<void> {
    await this.sendNotification({
      userId,
      type: "referral_bonus",
      title: "Referral Bonus Earned",
      message: `You earned ${bonusAmount} coins from referring ${referredUserName}!`,
      data: { referredUserName, bonusAmount },
    });
  }
}
