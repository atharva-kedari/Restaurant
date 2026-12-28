import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { clerkEnabled } from "./lib/clerk-enabled";

export default clerkEnabled ? clerkMiddleware() : () => NextResponse.next();

export const config = { matcher: ["/((?!_next|.*\\..*).*)", "/(api|trpc)(.*)", "/__clerk/(.*)"] };
