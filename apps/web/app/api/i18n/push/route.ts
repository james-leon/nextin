import { getLocale, getMessages } from "next-intl/server";
import { PUSH_SERVER_ERRORS } from "@/lib/client/push-support";

/**
 * Textes des raisons d'échec des notifications web push, chargés au premier échec seulement : ils ne pèsent pas sur
 * le premier chargement de « Mon ticket » (budget < 200 Ko). Seules les erreurs du serveur de la liste fermée.
 */
export async function GET() {
  const [locale, m] = await Promise.all([getLocale(), getMessages()]);
  const errors = Object.fromEntries(PUSH_SERVER_ERRORS.map((code) => [code, m.errors[code]]));
  return Response.json({ locale, pushFailure: m.pushFailure, errors }, { headers: { "Cache-Control": "private, max-age=3600" } });
}
