"use client"

import { createContext, useContext } from "react"
import type { GXVisualRuntime } from "../shared/visual-types"
import { getSafeVisualRuntime } from "./motion-guard"

const GXVisualFxContext = createContext<GXVisualRuntime>(getSafeVisualRuntime())

export function GXVisualFxProvider({
  runtime,
  children,
}: {
  runtime?: Partial<GXVisualRuntime> | null
  children: React.ReactNode
}) {
  return (
    <GXVisualFxContext.Provider value={getSafeVisualRuntime(runtime)}>
      {children}
    </GXVisualFxContext.Provider>
  )
}

export function useGXVisualFx() {
  return useContext(GXVisualFxContext)
}
