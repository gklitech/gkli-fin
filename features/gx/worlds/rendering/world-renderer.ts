import { resolveFarmWorld } from "../farm/farm-world"
import { resolveBodyWorld } from "../body/body-world"
import { resolveClassicWorld } from "../classic/classic-world"

export function renderWorld(world: string) {
  if (world === "farm") return resolveFarmWorld()
  if (world === "body") return resolveBodyWorld()
  return resolveClassicWorld()
}
