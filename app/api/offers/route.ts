import { cached } from "../../../lib/cache";
import { activeOffers } from "../../../lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json({ offers: await cached("offers", 300, activeOffers) });
  } catch {
    return Response.json({ error: "Offers are unavailable" }, { status: 503 });
  }
}
