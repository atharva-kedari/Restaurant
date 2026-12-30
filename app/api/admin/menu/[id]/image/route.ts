import { setItemImage } from "../../../../../../lib/menu-image";
import { limit } from "../../../../../../lib/rate-limit";
import { OrderError } from "../../../../../../lib/orders";
import { reply } from "../../../../../../lib/staff-api";
import { getStaff, MANAGER } from "../../../../../../lib/staff-auth";

type Context = { params: Promise<{ id: string }> };

async function change(request: Request, { params }: Context) {
  try {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== request.headers.get("host")) return reply({ error: "Not allowed" }, 403);
    const staff = await getStaff(MANAGER);
    if (!staff) return reply({ error: "Please sign in again" }, 401);
    await limit(`upload:${staff._id}`, 10, 60);
    let file: File | null = null;
    if (request.method === "POST") {
      const value = (await request.formData()).get("file");
      if (!(value instanceof File)) return reply({ error: "Choose a photo" }, 400);
      file = value;
    }
    await setItemImage((await params).id, file, staff._id);
    return reply({ ok: true });
  } catch (error) {
    if (error instanceof OrderError) return reply({ error: error.message }, error.status);
    console.error("Photo change failed:", error instanceof Error ? error.name : "unknown");
    return reply({ error: "The photo didn’t save. Try again." }, 503);
  }
}

export const POST = change;
export const DELETE = change;
