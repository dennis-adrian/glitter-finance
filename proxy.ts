import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

// The session refresh only matters for pages, their server actions and the
// auth routes. Skip it for the Sentry tunnel (/monitoring, which rewrites to
// the /sentry-tunnel route handler), build output, the service worker
// (/serwist/sw.js), the PowerSync worker and WASM files copied into
// public/@powersync, the manifest, the health check, the offline page, the
// public legal pages (lib/legal/paths.ts: static, signed out, no actions)
// and static files. Server actions post to their page's path, so any page
// excluded here would also skip the refresh for its actions.
export const config = {
  matcher: [
    "/((?!monitoring|sentry-tunnel|_next/static|_next/image|favicon.ico|serwist/|@powersync/|manifest.webmanifest|api/health|~offline|(?:terminos|privacidad)/?$|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|js|mjs|wasm|map)$).*)",
  ],
};
