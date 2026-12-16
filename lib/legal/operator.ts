// OWNER / LAWYER INPUT NEEDED. Every fact about the operator that the terms
// of service (app/terminos) and the privacy policy (app/privacidad) cannot
// derive from the code lives here, as an obvious bracketed placeholder. Do
// not ship to the public with any of them unfilled: the pages show a "draft"
// notice while one is left (legalPlaceholdersLeft), and both texts, filled
// in, still need a lawyer's review before launch.
//
// Each value is plain Spanish text shown as is in the pages. Keep the vos
// form in anything addressed to the user (tests/ui-copy-voice.test.ts).

import { PRO_MAX_TEAM_MEMBERS } from "@/lib/plans";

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
   * Proposed split: selling is never limited, so a vendor is never cut off
   * at a fair. The free plan is one puesto run by its owner alone (the owner
   * chose this); Pro and the event pass allow a team of up to
   * PRO_MAX_TEAM_MEMBERS (lib/plans.ts), more puestos, advanced reports and
   * exports. Keep it in step with the plan limits once the app enforces them.
   */
  planFeatures: `El plan Gratis incluye vender sin límite de ventas, con o sin conexión, el catálogo con fotos, categorías y stock, el historial de ventas con anulaciones y devoluciones, y los reportes de hoy y de la semana, para un puesto que atendés solo vos. Pro y el pase de evento te permiten tener un equipo de hasta ${PRO_MAX_TEAM_MEMBERS} personas, contándote a vos, más de un puesto, reportes avanzados (cualquier período, comparación con el período anterior y ventas por vendedor) y la exportación de tus datos`,
  /** For confirmed participants of Productora Glitter festivals. */
  festivalAccessPeriod:
    "desde que se confirma tu participación hasta 14 días después de que termina el festival",
  /**
   * Payment by QR in bolivianos, no auto-renewal (a QR payment cannot be
   * charged again on its own), no refunds, access kept until the end of the
   * paid period. TODO(lawyer): check "no refunds" against Bolivia's consumer
   * protection law (Ley 453).
   */
  billingTerms:
    "Pagás con un código QR, en bolivianos. Pro dura un mes desde que se confirma tu pago y no se renueva solo: para seguir, pagás el mes siguiente. Si no lo renovás, al terminar el período pagado tu puesto vuelve al plan Gratis, sin perder tus datos. Los pagos no son reembolsables, pero lo que pagaste te da acceso hasta el final de su período",
  /**
   * The owner's choice is 16. TODO(lawyer): confirm it, and the parental
   * permission under 18, for minors entering a contract in Bolivia.
   */
  minimumAge:
    "16 años. Si tenés menos de 18, necesitás el permiso de tu madre, padre o tutor",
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
