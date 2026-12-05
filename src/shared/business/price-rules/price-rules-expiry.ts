/** Whether a rule stopped being given; one with no date never does. */
export const isPriceRuleExpired = (
  expiresAt: Date | string | null | undefined,
  now: Date = new Date(),
): boolean => !!expiresAt && new Date(expiresAt).getTime() <= now.getTime();
