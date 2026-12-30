import { publicCategories } from "../../../lib/public-menu";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json({ categories: await publicCategories() });
  } catch {
    return Response.json({ error: "Categories are unavailable" }, { status: 503 });
  }
}
