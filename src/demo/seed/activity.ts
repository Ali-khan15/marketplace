import type { ConnectionRequest } from "@/modules/connections/types"
import type { Conversation, Message } from "@/modules/messaging/types"
import type { AuditEntry, Report } from "@/modules/moderation/types"
import type { AppNotification, OutboundEmail } from "@/modules/notifications/types"
import type { ListingView, SavedListing } from "@/modules/saved/types"
import type { Clock } from "./clock"

export function seedRequests(clock: Clock): ConnectionRequest[] {
  return [
    {
      id: "r_ingrid_marula",
      listingId: "l_marula",
      investorId: "u_ingrid",
      ownerId: "u_amara",
      intent: "invest",
      message: "I invest in small food producers. Could you share your 2025 accounts and the cold-room quote?",
      status: "pending",
      createdAt: clock.ago(0, 5),
    },
    {
      id: "r_tomas_marula",
      listingId: "l_marula",
      investorId: "u_tomas",
      ownerId: "u_amara",
      intent: "partnership",
      message: "We distribute juice to 70 hotels in Chile and Peru and are looking for new premium lines.",
      status: "pending",
      createdAt: clock.ago(1, 3),
    },
    {
      id: "r_daniel_marula",
      listingId: "l_marula",
      investorId: "u_daniel",
      ownerId: "u_amara",
      intent: "invest",
      message: "Impressive growth. I'd like to understand fruit supply risk before committing.",
      status: "accepted",
      conversationId: "c_daniel_amara",
      createdAt: clock.ago(7, 2),
      respondedAt: clock.ago(6, 20),
    },
    {
      id: "r_aiko_marula",
      listingId: "l_marula",
      investorId: "u_aiko",
      ownerId: "u_amara",
      intent: "invest",
      message: "We back consumer brands with export potential. Is Japan a market you have considered?",
      status: "accepted",
      conversationId: "c_aiko_amara",
      createdAt: clock.ago(12),
      respondedAt: clock.ago(11, 4),
    },
    {
      id: "r_daniel_tidewater",
      listingId: "l_tidewater",
      investorId: "u_daniel",
      ownerId: "u_erik",
      intent: "information",
      message: "What offtake agreements do you have for next season?",
      status: "pending",
      createdAt: clock.ago(2, 6),
    },
    {
      id: "r_daniel_loopline",
      listingId: "l_loopline",
      investorId: "u_daniel",
      ownerId: "u_jack",
      intent: "franchise",
      message: "Is a UK master franchise on the table?",
      status: "declined",
      createdAt: clock.ago(20),
      respondedAt: clock.ago(18),
    },
    {
      id: "r_sofia_altura",
      listingId: "l_altura",
      investorId: "u_sofia",
      ownerId: "u_mateo",
      intent: "franchise",
      message: "I'd consider a Porto franchise. Could we talk about territory terms?",
      status: "accepted",
      conversationId: "c_sofia_mateo",
      createdAt: clock.ago(9),
      respondedAt: clock.ago(8),
    },
    {
      id: "r_daniel_azenha",
      listingId: "l_azenha",
      investorId: "u_daniel",
      ownerId: "u_sofia",
      intent: "partnership",
      message: "I have export contacts in London hospitality. Open to a call?",
      status: "pending",
      createdAt: clock.ago(0, 9),
    },
  ]
}

export function seedConversations(clock: Clock): { conversations: Conversation[]; messages: Message[] } {
  const conversations: Conversation[] = [
    {
      id: "c_daniel_amara",
      listingId: "l_marula",
      requestId: "r_daniel_marula",
      participantIds: ["u_daniel", "u_amara"],
      lastReadAt: { u_daniel: clock.ago(0, 1), u_amara: clock.ago(1) },
      createdAt: clock.ago(6, 20),
    },
    {
      id: "c_aiko_amara",
      listingId: "l_marula",
      requestId: "r_aiko_marula",
      participantIds: ["u_aiko", "u_amara"],
      lastReadAt: { u_aiko: clock.ago(0, 2), u_amara: clock.ago(3) },
      createdAt: clock.ago(11, 4),
    },
    {
      id: "c_sofia_mateo",
      listingId: "l_altura",
      requestId: "r_sofia_altura",
      participantIds: ["u_sofia", "u_mateo"],
      lastReadAt: { u_sofia: clock.ago(1), u_mateo: clock.ago(1) },
      createdAt: clock.ago(8),
    },
  ]

  const thread = (conversationId: string, lines: [sender: string, body: string, daysAgo: number, hoursAgo: number][]) =>
    lines.map(([senderId, body, d, h], i) => ({
      id: `${conversationId}_m${i}`,
      conversationId,
      senderId,
      body,
      createdAt: clock.ago(d, h),
    }))

  const messages: Message[] = [
    ...thread("c_daniel_amara", [
      ["u_amara", "Thank you for your interest, Daniel. Happy to talk. The accounts for 2023 to 2025 are now open to you on the listing.", 6, 19],
      ["u_daniel", "Thanks Amara. I've read them. How many tonnes of fruit did you buy last season, and from how many harvesters?", 5, 2],
      ["u_amara", "Just over 310 tonnes from 140 registered harvesters. We have letters of intent covering 450 tonnes next season.", 4, 22],
      ["u_daniel", "That's reassuring. Could we schedule a video call next week to go through the cold-room quote?", 0, 3],
    ]),
    ...thread("c_aiko_amara", [
      ["u_amara", "Konnichiwa Aiko, thank you for reaching out. Japan is very interesting to us.", 11, 3],
      ["u_aiko", "Thank you, the cold room quote is helpful. When does the season start?", 3, 1],
    ]),
    ...thread("c_sofia_mateo", [
      ["u_mateo", "Hola Sofia, Porto would be a beautiful first European site. I've attached our franchise outline.", 8, 0],
      ["u_sofia", "Lovely. Let me review and come back with questions on territory size.", 1, 2],
    ]),
  ]

  return { conversations, messages }
}

export function seedSaved(clock: Clock): SavedListing[] {
  return [
    { userId: "u_daniel", listingId: "l_marula", createdAt: clock.ago(8) },
    { userId: "u_daniel", listingId: "l_tidewater", createdAt: clock.ago(3) },
    { userId: "u_daniel", listingId: "l_kade", createdAt: clock.ago(2) },
    { userId: "u_sofia", listingId: "l_altura", createdAt: clock.ago(10) },
    { userId: "u_sofia", listingId: "l_vitalink", createdAt: clock.ago(4) },
  ]
}

export function seedViews(clock: Clock): ListingView[] {
  return [
    { userId: "u_daniel", listingId: "l_azenha", viewedAt: clock.ago(0, 2) },
    { userId: "u_daniel", listingId: "l_jacaranda", viewedAt: clock.ago(0, 6) },
    { userId: "u_daniel", listingId: "l_abacus", viewedAt: clock.ago(1, 1) },
    { userId: "u_daniel", listingId: "l_vitalink", viewedAt: clock.ago(2, 4) },
  ]
}

export function seedNotifications(clock: Clock): AppNotification[] {
  return [
    {
      id: "n1",
      userId: "u_amara",
      type: "interest_received",
      title: "New investor interest",
      body: "Ingrid Sørensen is interested in investing in Marula Cold Press.",
      href: "/dashboard/business?tab=requests",
      createdAt: clock.ago(0, 5),
    },
    {
      id: "n2",
      userId: "u_amara",
      type: "interest_received",
      title: "New partnership request",
      body: "Tomás Rojas would like to discuss a partnership with Marula Cold Press.",
      href: "/dashboard/business?tab=requests",
      createdAt: clock.ago(1, 3),
    },
    {
      id: "n3",
      userId: "u_amara",
      type: "message_received",
      title: "New message from Daniel Okafor",
      body: "Could we schedule a video call next week to go through the cold-room quote?",
      href: "/messages?c=c_daniel_amara",
      createdAt: clock.ago(0, 3),
    },
    {
      id: "n4",
      userId: "u_amara",
      type: "listing_submitted",
      title: "Marula Mobile Bar sent for review",
      body: "Our team usually reviews listings within one working day.",
      href: "/dashboard/business",
      createdAt: clock.ago(1),
      readAt: clock.ago(1),
    },
    {
      id: "n5",
      userId: "u_daniel",
      type: "request_accepted",
      title: "Amara Haufiku accepted your request",
      body: "You can now message each other and open the private documents for Marula Cold Press.",
      href: "/messages?c=c_daniel_amara",
      createdAt: clock.ago(6, 20),
      readAt: clock.ago(6),
    },
    {
      id: "n6",
      userId: "u_daniel",
      type: "request_declined",
      title: "Loopline Repair declined your request",
      body: "The owner is not offering UK territories at the moment.",
      href: "/dashboard/investor?tab=requests",
      createdAt: clock.ago(18),
      readAt: clock.ago(17),
    },
    {
      id: "n7",
      userId: "u_sofia",
      type: "interest_received",
      title: "New partnership request",
      body: "Daniel Okafor would like to discuss a partnership with Azenha Tile Works.",
      href: "/dashboard/business?tab=requests",
      createdAt: clock.ago(0, 9),
    },
  ]
}

export function seedReports(clock: Clock): Report[] {
  return [
    {
      id: "rep1",
      listingId: "l_quickgold",
      reporterId: "u_daniel",
      reason: "Promises guaranteed returns, which is not allowed on Publically.",
      status: "open",
      createdAt: clock.ago(0, 20),
    },
    {
      id: "rep2",
      listingId: "l_quickgold",
      reporterId: "u_ingrid",
      reason: "Asks people to send money directly.",
      status: "open",
      createdAt: clock.ago(0, 11),
    },
  ]
}

export function seedAudit(clock: Clock): AuditEntry[] {
  return [
    { id: "a1", actorId: "u_admin", action: "Featured listing", target: "Casa Jacaranda", createdAt: clock.ago(0, 4) },
    { id: "a2", actorId: "u_admin", action: "Approved listing", target: "Kumo Studio", createdAt: clock.ago(7) },
    { id: "a3", actorId: "u_admin", action: "Approved listing", target: "Vitalink Clinics", createdAt: clock.ago(9) },
    { id: "a4", actorId: "u_admin", action: "Renamed category", target: "E-commerce", createdAt: clock.ago(15) },
  ]
}

export function seedEmails(clock: Clock): OutboundEmail[] {
  return [
    {
      id: "e1",
      to: "amara@marulacoldpress.example",
      subject: "New investor interest in Marula Cold Press",
      preview: "Ingrid Sørensen is interested in investing in Marula Cold Press.",
      createdAt: clock.ago(0, 5),
    },
  ]
}
