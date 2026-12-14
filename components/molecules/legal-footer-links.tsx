import Link from "next/link";
import { PRIVACY_PATH, TERMS_PATH } from "@/lib/legal/paths";

const linkClassName =
  "inline-flex min-h-11 items-center px-2 underline-offset-4 hover:text-foreground hover:underline focus-visible:rounded-sm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring/40";

/**
 * The legal pages under the welcome screen's actions, so they are reachable
 * before signing in or up (and the app's entry page links to the privacy
 * policy, which Google's OAuth brand verification checks).
 */
export function LegalFooterLinks() {
  return (
    <nav
      aria-label="Páginas legales"
      className="flex items-center justify-center text-xs font-semibold text-foreground/60"
    >
      <Link href={TERMS_PATH} className={linkClassName}>
        Términos
      </Link>
      <span aria-hidden="true">·</span>
      <Link href={PRIVACY_PATH} className={linkClassName}>
        Privacidad
      </Link>
    </nav>
  );
}
