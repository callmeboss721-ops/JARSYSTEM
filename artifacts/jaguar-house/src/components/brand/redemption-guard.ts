export type RedemptionAttemptTracker = {
  getOrCreateRequestId: (rewardId: string) => string;
  clear: (rewardId?: string) => void;
};

/**
 * Preserves a deterministic idempotency request_id per reward selection across
 * retries so transient network errors never mint a second redemption row.
 */
export function createRedemptionAttemptTracker(
  makeId: () => string = () => crypto.randomUUID(),
): RedemptionAttemptTracker {
  const attempts = new Map<string, string>();
  return {
    getOrCreateRequestId(rewardId: string): string {
      const existing = attempts.get(rewardId);
      if (existing) return existing;
      const created = makeId();
      attempts.set(rewardId, created);
      return created;
    },
    clear(rewardId?: string): void {
      if (rewardId === undefined) attempts.clear();
      else attempts.delete(rewardId);
    },
  };
}

/**
 * Synchronous single-flight execution guard to block sub-frame double-taps
 * before React state re-renders disabled buttons.
 */
export function createSingleFlightGuard() {
  let busy = false;
  return {
    isBusy: () => busy,
    async run<T>(task: () => Promise<T>): Promise<T | undefined> {
      if (busy) return undefined;
      busy = true;
      try {
        return await task();
      } finally {
        busy = false;
      }
    },
  };
}

export function hasActivePendingRedemption(
  redemptions: ReadonlyArray<{ status: string }> | undefined,
): boolean {
  return (redemptions ?? []).some((item) => item.status.trim().toLowerCase() === "pending");
}

export function canRequestRewardRedemption(params: {
  balance: number;
  pointsCost: number;
  hasPending: boolean;
  isSubmitting: boolean;
}): boolean {
  if (!Number.isFinite(params.balance) || !Number.isFinite(params.pointsCost)) {
    return false;
  }
  const minCost = Math.max(params.pointsCost, 10);
  return (
    !params.isSubmitting &&
    !params.hasPending &&
    params.balance >= 10 &&
    params.balance >= minCost
  );
}
