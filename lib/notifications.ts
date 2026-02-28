import { db } from "./db";
import { NotificationType } from "./generated/prisma/enums";

// ─── Create a notification for any user ──────────────────────────────────────
export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  options?: {
    actionUrl?: string;
    data?: object;
  },
) {
  return db.notification.create({
    data: {
      userId,
      type,
      title,
      message,
      actionUrl: options?.actionUrl,
      data: options?.data ?? {},
    },
  });
}

// ─── Notification presets (call these from exchange routes) ──────────────────
export async function notifyNewMatch(
  userId: string,
  matchUser: { id: string; name: string },
) {
  return createNotification(
    userId,
    "NEW_MATCH",
    "⚡ New Mutual Match!",
    `${matchUser.name} offers what you need and needs what you offer`,
    {
      actionUrl: `/profile/${matchUser.id}`,
      data: { matchUserId: matchUser.id },
    },
  );
}

export async function notifyRequestReceived(
  providerId: string,
  requester: { name: string },
  exchangeId: string,
  skillName: string,
) {
  return createNotification(
    providerId,
    "REQUEST_RECEIVED",
    "🤝 New Exchange Request",
    `${requester.name} wants to exchange ${skillName} with you`,
    { actionUrl: `/exchanges/${exchangeId}`, data: { exchangeId } },
  );
}

export async function notifyRequestAccepted(
  requesterId: string,
  provider: { name: string },
  exchangeId: string,
) {
  return createNotification(
    requesterId,
    "REQUEST_ACCEPTED",
    "✅ Request Accepted!",
    `${provider.name} accepted your exchange request`,
    { actionUrl: `/exchanges/${exchangeId}`, data: { exchangeId } },
  );
}

export async function notifyRequestDeclined(
  requesterId: string,
  provider: { name: string },
  exchangeId: string,
) {
  return createNotification(
    requesterId,
    "REQUEST_DECLINED",
    "❌ Request Declined",
    `${provider.name} declined your exchange request`,
    { actionUrl: `/exchanges`, data: { exchangeId } },
  );
}

export async function notifyExchangeCompleted(
  userId: string,
  otherUser: { name: string },
  exchangeId: string,
) {
  return createNotification(
    userId,
    "EXCHANGE_COMPLETED",
    "🏁 Exchange Completed!",
    `Your exchange with ${otherUser.name} is complete. Leave a review!`,
    { actionUrl: `/exchanges/${exchangeId}`, data: { exchangeId } },
  );
}

export async function notifyReviewReceived(
  userId: string,
  reviewer: { name: string },
  rating: number,
) {
  return createNotification(
    userId,
    "REVIEW_RECEIVED",
    "⭐ New Review Received",
    `${reviewer.name} left you a ${rating}-star review`,
    { actionUrl: `/profile/me` },
  );
}

export async function notifyBadgeEarned(
  userId: string,
  badgeName: string,
  badgeIcon: string,
) {
  return createNotification(
    userId,
    "BADGE_EARNED",
    "🏆 Badge Earned!",
    `You earned the ${badgeIcon} ${badgeName} badge`,
    { actionUrl: `/profile/me` },
  );
}
