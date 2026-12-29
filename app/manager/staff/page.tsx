import { staffData } from "../../../lib/admin-staff";
import { getStaff, MANAGER } from "../../../lib/staff-auth";
import { Login } from "../../cashier/login";
import { Team } from "./team";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  return (await getStaff(MANAGER)) ? <Team {...await staffData()} /> : <Login />;
}
