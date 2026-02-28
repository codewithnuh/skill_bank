import { db } from "./db";
import { notifyBadgeEarned } from "@/lib/notifications";
import { BadgeType } from "./generated/prisma/enums";

// ─── Check and award badges after exchange completion ─────────────────────────
export async function checkAndAwardBadges(userId: string) {
  // Count completed exchanges for this user
  const completedCount = await db.exchange.count({
    where: {
      OR: [{ requesterId: userId }, { providerId: userId }],
      status: "COMPLETED",
    },
  });

  // Count accepted incoming requests
  const acceptedCount = await db.exchange.count({
    where: { providerId: userId, status: { in: ["ACCEPTED", "COMPLETED"] } },
  });

  // Count offered skills
  const offeredSkillsCount = await db.userSkillOffered.count({
    where: { userId },
  });

  // Get average rating
  const reviews = await db.review.findMany({
    where: { revieweeId: userId },
    select: { rating: true },
  });
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((a, b) => a + b.rating, 0) / reviews.length
      : 0;

  // Badges to potentially award
  const badgesToCheck: { type: BadgeType; condition: boolean }[] = [
    { type: "FIRST_EXCHANGE", condition: completedCount >= 1 },
    { type: "FIVE_EXCHANGES", condition: completedCount >= 5 },
    { type: "TEN_EXCHANGES", condition: completedCount >= 10 },
    { type: "VERIFIED_NEIGHBOR", condition: completedCount >= 3 },
    { type: "HELPFUL_NEIGHBOR", condition: acceptedCount >= 10 },
    { type: "SKILL_SHARER", condition: offeredSkillsCount >= 5 },
    { type: "TOP_RATED", condition: avgRating === 5 && reviews.length >= 5 },
  ];

  for (const { type, condition } of badgesToCheck) {
    if (!condition) continue;

    // Check if already earned
    const badge = await db.badge.findUnique({ where: { type } });
    if (!badge) continue;

    const alreadyEarned = await db.userBadge.findUnique({
      where: { userId_badgeId: { userId, badgeId: badge.id } },
    });
    if (alreadyEarned) continue;

    // Award the badge
    await db.userBadge.create({
      data: { userId, badgeId: badge.id },
    });

    // Notify user
    await notifyBadgeEarned(userId, badge.name, badge.icon);
  }

  // Update isVerified if 3+ exchanges
  if (completedCount >= 3) {
    await db.user.update({
      where: { id: userId },
      data: { isVerified: true },
    });
  }
}
