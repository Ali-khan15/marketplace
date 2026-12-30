"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { createSeed } from "../seed"
import type { DemoData } from "../types"
import { createAdminActions } from "./actions/admin"
import { createAuthActions } from "./actions/auth"
import { createConnectionActions } from "./actions/connections"
import { createListingActions } from "./actions/listings"
import { createMessagingActions } from "./actions/messaging"
import type { GetState, SetState } from "./context"

function createActions(set: SetState, get: GetState) {
  return {
    auth: createAuthActions(set, get),
    listings: createListingActions(set, get),
    connections: createConnectionActions(set, get),
    messaging: createMessagingActions(set, get),
    admin: createAdminActions(set, get),
    demo: {
      /** Restores the original sample data while keeping the presenter signed in. */
      reset() {
        const sessionUserId = get().sessionUserId
        set({ ...createSeed(), sessionUserId })
      },
    },
  }
}

export type DemoActions = ReturnType<typeof createActions>
export type DemoStore = DemoData & { actions: DemoActions }

const STORAGE_KEY = "publically-demo"
const STORAGE_VERSION = 2

export const useDemoStore = create<DemoStore>()(
  persist(
    (set, get) => ({
      ...createSeed(),
      actions: createActions(set as SetState, get as GetState),
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ actions: _actions, ...data }) => data,
      // Data from an older demo build is replaced rather than migrated.
      migrate: () => createSeed() as unknown as DemoStore,
    }
  )
)

export const useActions = () => useDemoStore((s) => s.actions)
