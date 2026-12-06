import { waitUntil } from "cloudflare:workers";

// Register work with the request that created it. Workerd drops promises that
// outlive their request (and can fail later requests), so fire-and-forget work
// must go through waitUntil before the response is returned.
export function keepAlive(work: Promise<unknown>): void {
  waitUntil(
    work.catch((err) => {
      console.error("[background] failed:", err instanceof Error ? err.message : err);
    }),
  );
}
