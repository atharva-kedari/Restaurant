import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { clerkEnabled } from "./lib/clerk-enabled";

export default clerkEnabled ? clerkMiddleware() : () => NextResponse.next();

export const config = { matcher: ["/((?!_next|[^?]*\\.(?:css|js|png|jpe?g|webp|gif|svg|ico|woff2?|webmanifest)).*)", "/(api|trpc)(.*)", "/__clerk/(.*)"] };