import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  questions: defineTable({
    userId: v.id("users"),
    question: v.string(),
    answer: v.string(),
    category: v.optional(v.string()),
  }).index("by_user", ["userId"]),
  
  userProfiles: defineTable({
    userId: v.id("users"),
    age: v.number(),
    parentEmail: v.optional(v.string()),
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
