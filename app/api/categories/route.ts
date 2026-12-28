import { getCategories } from "../../../lib/menu-repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json({ categories: await getCategories() });
  } catch {
    return Response.json({ error: "Categories are unavailable" }, { status: 503 });
  }
}
