// Billetera Ferial's plans, as the terms of service (app/terminos) state
// them. The app has no billing or plan limits yet: until it does,
// PAID_PLANS_ENABLED stays false and the terms say every feature is free.
// Keep these in step with the billing code once it exists.

/** Whether the app charges for Pro and the event pass yet. */
export const PAID_PLANS_ENABLED = false;

/** Pro: the advanced features, billed monthly. */
export const PRO_MONTHLY_PRICE_CENTS = 60_00;

/** The event pass: Pro's features for a set number of days. */
export const EVENT_PASS_PRICE_CENTS = 30_00;
export const EVENT_PASS_DAYS = 7;

/**
 * People per puesto, the owner included: Gratis is the owner alone, and Pro
 * and the event pass allow a team up to this size.
 */
export const FREE_MAX_TEAM_MEMBERS = 1;
export const PRO_MAX_TEAM_MEMBERS = 6;
