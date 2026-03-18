import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

const isDashboardRoute = createRouteMatcher(["/dashboard(.*)"]);

// Create the Clerk handler (key validation only runs when it's actually called)
const clerkHandler = clerkMiddleware((auth, req) => {
  if (isDashboardRoute(req)) {
    auth().protect();
  }
});

export default function middleware(req: NextRequest) {
  // Bypass Clerk entirely when NEXT_PUBLIC_SKIP_AUTH=true or no key is configured
  if (
    process.env.NEXT_PUBLIC_SKIP_AUTH === "true" ||
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  ) {
    return NextResponse.next();
  }
  return clerkHandler(req, {} as any);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
