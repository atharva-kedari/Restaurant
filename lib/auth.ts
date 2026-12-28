import { auth, currentUser } from "@clerk/nextjs/server";
import { verifiedPhone } from "./phone";

/** Server-side gate for anything that needs a signed-in customer, such as placing an order. */
export async function getCustomer() {
  const { userId } = await auth();
  if (!userId) return null;
  const phone = verifiedPhone(await currentUser());
  return phone ? { userId, phone } : null;
}
