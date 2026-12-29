import { getStaff, KITCHEN } from "../../lib/staff-auth";
import { Login } from "../cashier/login";
import { Board } from "./board";

export const dynamic = "force-dynamic";

export default async function KitchenPage() {
  return (await getStaff(KITCHEN)) ? <Board /> : <Login />;
}
