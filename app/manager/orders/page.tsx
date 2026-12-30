import { getStaff, MANAGER } from "../../../lib/staff-auth";
import { Login } from "../../cashier/login";
import { OrderList } from "./list";

export const dynamic = "force-dynamic";

export default async function Page() {
  return (await getStaff(MANAGER)) ? <OrderList /> : <Login />;
}
