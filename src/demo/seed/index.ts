import type { DemoData } from "../types"
import {
  seedAudit,
  seedConversations,
  seedEmails,
  seedNotifications,
  seedReports,
  seedRequests,
  seedSaved,
  seedViews,
} from "./activity"
import { seedCategories } from "./categories"
import { createClock } from "./clock"
import { seedListings } from "./listings"
import { seedUsers } from "./users"

export function createSeed(now: number = Date.now()): DemoData {
  const clock = createClock(now)
  const { conversations, messages } = seedConversations(clock)
  return {
    sessionUserId: null,
    users: seedUsers(clock),
    categories: seedCategories(),
    listings: seedListings(clock),
    saved: seedSaved(clock),
    views: seedViews(clock),
    requests: seedRequests(clock),
    conversations,
    messages,
    notifications: seedNotifications(clock),
    emails: seedEmails(clock),
    reports: seedReports(clock),
    audit: seedAudit(clock),
  }
}

export { DEMO_PASSWORD, DEMO_PERSONAS } from "./users"
