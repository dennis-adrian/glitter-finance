// OWNER / LAWYER INPUT NEEDED. Every fact about the operator that the terms
// of service (app/terminos) and the privacy policy (app/privacidad) cannot
// derive from the code lives here, as an obvious bracketed placeholder. Do
// not ship to the public with any of them unfilled: the pages show a "draft"
// notice while one is left (legalPlaceholdersLeft), and both texts, filled
// in, still need a lawyer's review before launch.
//
// Each value is plain Spanish text shown as is in the pages. Keep the vos
// form in anything addressed to the user (tests/ui-copy-voice.test.ts).

export const legalOperator = {
  /**
   * Whoever operates Billetera Ferial. Productora Glitter has no NIT; add it
   * here if it gets one. TODO(lawyer): confirm this name identifies the
   * operator well enough without a registered company or NIT.
   */
  legalName: "Productora Glitter",
  /**
   * Where the operator is based. There is no postal address yet, only the
   * city, so the pages offer the email as the only contact. Add a street
   * address here, and back to the terms' contact section, if one is needed.
   */
  domicile: "Santa Cruz de la Sierra, Bolivia",
  /**
   * The email address for legal and privacy requests, shown as a mailto
   * link. It can differ from NEXT_PUBLIC_SUPPORT_EMAIL; the pages do not
   * read that variable.
   */
  contactEmail: "soporte@productoraglitter.com",
  /**
   * TODO(lawyer): the law that governs the terms and the courts that settle
   * disputes, e.g. "las leyes del Estado Plurinacional de Bolivia" and a
   * city's courts.
   */
  governingLaw: "[LEY APLICABLE]",
  jurisdiction: "[TRIBUNALES COMPETENTES]",
  /**
   * TODO(owner + lawyer): how long sales, products, stock and team data are
   * kept once a puesto stops being used or its owner deletes the account,
   * and how long backups keep them after that.
   */
  dataRetention:
    "[PLAZO DE CONSERVACIÓN DE LOS DATOS DEL PUESTO Y DE LAS COPIAS DE SEGURIDAD]",
  /**
   * TODO(owner): how long Sentry keeps error reports under the plan in use
   * (see the project's data retention settings).
   */
  errorReportRetention: "[PLAZO DE CONSERVACIÓN DE LOS REPORTES DE ERRORES]",
  /**
   * TODO(owner): how a user asks for access to, correction or deletion of
   * their data, or deletes their account. Update it when in-app account
   * deletion ships.
   */
  deletionRequest:
    "[CÓMO PEDIR EL ACCESO, LA CORRECCIÓN O LA ELIMINACIÓN DE TUS DATOS, O ELIMINAR TU CUENTA]",
  /**
   * TODO(owner): which features the free plan has and which ones need Pro or
   * the event pass. The prices themselves live in lib/plans.ts.
   */
  planFeatures:
    "[QUÉ INCLUYE EL PLAN GRATIS Y QUÉ FUNCIONES REQUIEREN PRO O EL PASE DE EVENTO]",
  /**
   * TODO(owner): how long a confirmed participant of a Productora Glitter
   * festival gets Pro at no cost, e.g. "desde que se confirma tu
   * participación hasta 14 días después de que termina el festival".
   */
  festivalAccessPeriod:
    "[PERÍODO DE ACCESO PRO PARA PARTICIPANTES DE FESTIVALES]",
  /**
   * TODO(owner + lawyer): how Pro and the event pass are paid (e.g. QR in
   * bolivianos), whether Pro renews on its own, how to cancel it, and
   * whether payments are refunded.
   */
  billingTerms:
    "[CÓMO SE PAGA, SI PRO SE RENUEVA SOLO, CÓMO CANCELARLO Y SI HAY REEMBOLSOS]",
  /**
   * TODO(owner + lawyer): the minimum age to use the service, if any.
   */
  minimumAge: "[EDAD MÍNIMA PARA USAR EL SERVICIO]",
  /** TODO(owner): the date the reviewed texts take effect, e.g. "1 de diciembre de 2026". */
  lastUpdated: "[FECHA DE ÚLTIMA ACTUALIZACIÓN]",
} as const;

export type LegalOperatorField = keyof typeof legalOperator;

/** A value still left as its bracketed placeholder. */
export function isLegalPlaceholder(value: string) {
  return /^\[[^]*\]$/.test(value.trim());
}

/** The fields still to fill in, for the pages' draft notice and the tests. */
export function legalPlaceholdersLeft(
  values: Record<string, string> = legalOperator
): string[] {
  return Object.entries(values)
    .filter(([, value]) => isLegalPlaceholder(value))
    .map(([field]) => field);
}
