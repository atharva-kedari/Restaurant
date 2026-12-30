import { optionData } from "../../../lib/admin-options";
import { getStaff, MANAGER } from "../../../lib/staff-auth";
import { Login } from "../../cashier/login";
import { Groups } from "./groups";

export const dynamic = "force-dynamic";

export default async function OptionsPage() {
  return (await getStaff(MANAGER)) ? <Groups {...await optionData()} /> : <Login />;
}
