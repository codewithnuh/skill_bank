import { z } from "zod";

// ─────────────────────────────────────────────────────────────────────────────
// SHARED ENUMS
// ─────────────────────────────────────────────────────────────────────────────

export const SkillCategoryEnum = z.enum([
  "HOME_GARDEN",
  "TECH",
  "EDUCATION",
  "CREATIVE",
  "FOOD",
  "WELLNESS",
  "TRANSPORT",
  "PET_CARE",
]);

export const AvailabilityEnum = z.enum([
  "WEEKDAYS",
  "WEEKENDS",
  "EVENINGS",
  "MORNINGS",
  "FLEXIBLE",
  "BY_APPOINTMENT",
]);

export const ExchangeStatusEnum = z.enum([
  "PENDING",
  "ACCEPTED",
  "COMPLETED",
  "DECLINED",
  "CANCELLED",
]);

export const ExchangeFormatEnum = z.enum(["IN_PERSON", "VIRTUAL", "EITHER"]);

export const ExchangeActionEnum = z.enum([
  "accept",
  "decline",
  "complete",
  "cancel",
]);

export const DayEnum = z.enum([
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
]);

// ─────────────────────────────────────────────────────────────────────────────
// USER / PROFILE SCHEMAS
// ─────────────────────────────────────────────────────────────────────────────

export const updateProfileSchema = z.object({
  bio: z.string().max(300, "Bio must be under 300 characters").optional(),
  neighborhood: z.string().max(100).optional(),
  zipCode: z.string().max(20).optional(),
  city: z.string().max(100).optional(),
});

export const onboardingStep1Schema = z.object({
  bio: z.string().max(300).optional(),
  neighborhood: z.string().min(1, "Neighborhood is required"),
  zipCode: z.string().min(1, "Zip code is required").max(20),
  city: z.string().min(1, "City is required").max(100),
});

// ─────────────────────────────────────────────────────────────────────────────
// SKILLS SCHEMAS
// ─────────────────────────────────────────────────────────────────────────────

export const addOfferedSkillSchema = z.object({
  skillId: z.string().min(1, "Skill is required"),
  description: z.string().max(200).optional(),
  availability: AvailabilityEnum.default("FLEXIBLE"),
  yearsExp: z.number().int().min(0).max(50).optional(),
});

export const addNeededSkillSchema = z.object({
  skillId: z.string().min(1, "Skill is required"),
  description: z.string().max(200).optional(),
  urgency: z.enum(["asap", "this_month", "no_rush"]).optional(),
});

export const skillsQuerySchema = z.object({
  category: SkillCategoryEnum.optional(),
  search: z.string().max(100).optional(),
});

// ─────────────────────────────────────────────────────────────────────────────
// FEED SCHEMA
// ─────────────────────────────────────────────────────────────────────────────

export const feedQuerySchema = z.object({
  category: SkillCategoryEnum.optional(),
  search: z.string().max(100).optional(),
  availability: AvailabilityEnum.optional(),
  minRating: z
    .string()
    .regex(/^\d+(\.\d+)?$/)
    .transform(Number)
    .optional(),
  page: z.string().regex(/^\d+$/).transform(Number).default("1"),
  limit: z.string().regex(/^\d+$/).transform(Number).default("12"),
});

// ─────────────────────────────────────────────────────────────────────────────
// EXCHANGE SCHEMAS
// ─────────────────────────────────────────────────────────────────────────────

export const createExchangeSchema = z.object({
  providerId: z.string().min(1, "Provider is required"),
  offeredSkillId: z.string().min(1, "Offered skill is required"),
  neededSkillId: z.string().min(1, "Needed skill is required"),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(300, "Message must be under 300 characters"),
  format: ExchangeFormatEnum.default("EITHER"),
  proposedDays: z.array(DayEnum).optional(),
});

export const updateExchangeSchema = z.object({
  action: ExchangeActionEnum,
});

export const exchangeQuerySchema = z.object({
  status: ExchangeStatusEnum.optional(),
  page: z.string().regex(/^\d+$/).transform(Number).default("1"),
  limit: z.string().regex(/^\d+$/).transform(Number).default("10"),
});

export const sendMessageSchema = z.object({
  content: z
    .string()
    .min(1, "Message cannot be empty")
    .max(1000, "Message too long"),
});

// ─────────────────────────────────────────────────────────────────────────────
// REVIEW SCHEMA
// ─────────────────────────────────────────────────────────────────────────────

export const createReviewSchema = z.object({
  exchangeId: z.string().min(1, "Exchange ID is required"),
  rating: z.number().int().min(1, "Min rating is 1").max(5, "Max rating is 5"),
  comment: z.string().max(500).optional(),
  isPublic: z.boolean().default(true),
});

export const reviewQuerySchema = z.object({
  userId: z.string().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).default("1"),
  limit: z.string().regex(/^\d+$/).transform(Number).default("10"),
});

// ─────────────────────────────────────────────────────────────────────────────
// REPORT SCHEMA
// ─────────────────────────────────────────────────────────────────────────────

export const createReportSchema = z.object({
  reportedId: z.string().min(1, "Reported user is required"),
  reason: z.enum(["spam", "no_show", "inappropriate", "scam"]),
  description: z.string().max(500).optional(),
});

// ─────────────────────────────────────────────────────────────────────────────
// NOTIFICATION SCHEMA
// ─────────────────────────────────────────────────────────────────────────────

export const notificationQuerySchema = z.object({
  unreadOnly: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  page: z.string().regex(/^\d+$/).transform(Number).default("1"),
  limit: z.string().regex(/^\d+$/).transform(Number).default("20"),
});

// ─────────────────────────────────────────────────────────────────────────────
// INFERRED TYPES — use these in components and hooks
// ─────────────────────────────────────────────────────────────────────────────

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type OnboardingStep1Input = z.infer<typeof onboardingStep1Schema>;
export type AddOfferedSkillInput = z.infer<typeof addOfferedSkillSchema>;
export type AddNeededSkillInput = z.infer<typeof addNeededSkillSchema>;
export type SkillsQueryInput = z.infer<typeof skillsQuerySchema>;
export type FeedQueryInput = z.infer<typeof feedQuerySchema>;
export type CreateExchangeInput = z.infer<typeof createExchangeSchema>;
export type UpdateExchangeInput = z.infer<typeof updateExchangeSchema>;
export type ExchangeQueryInput = z.infer<typeof exchangeQuerySchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type ReviewQueryInput = z.infer<typeof reviewQuerySchema>;
export type CreateReportInput = z.infer<typeof createReportSchema>;
