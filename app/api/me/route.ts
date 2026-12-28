import { getCustomer } from "../../../lib/auth";
import { clerkEnabled } from "../../../lib/clerk-enabled";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  if (!clerkEnabled) return Response.json({ error: "Sign-in is not set up" }, { status: 503, headers });
  const customer = await getCustomer();
  if (!customer) return Response.json({ error: "Sign in with your mobile number" }, { status: 401, headers });
  return Response.json({ phoneLast4: customer.phone.slice(-4) }, { headers });
}
