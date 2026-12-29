import { getMenu } from "../../lib/menu-repository";
import { getCashier } from "../../lib/staff-auth";
import { Login } from "./login";
import { Pos } from "./pos";

export const dynamic = "force-dynamic";

export default async function CashierPage() {
  if (!(await getCashier())) return <Login />;
  return <Pos menu={await getMenu({ limit: 500 })} />;
}
