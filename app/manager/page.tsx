import { adminData } from "../../lib/admin";
import { getStaff, MANAGER } from "../../lib/staff-auth";
import { Login } from "../cashier/login";
import { Editor } from "./editor";

export const dynamic = "force-dynamic";

export default async function ManagerPage() {
  return (await getStaff(MANAGER)) ? <Editor {...await adminData()} /> : <Login />;
}
