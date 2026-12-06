// Vitest runs in plain Node, where workerd's module does not exist.
export function waitUntil(work: Promise<unknown>): void {
  void work;
}

export const env = {};
