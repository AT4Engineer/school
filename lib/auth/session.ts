import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import { isLocalMode } from "@/lib/config";
import { findOrCreateUser, getUserById } from "@/lib/local/db";
import { createClient } from "@/lib/supabase/server";

const COOKIE_NAME = "canvas_todo_session";

function sign(userId: string): string {
  const secret = process.env.CRON_SECRET ?? "local-dev-secret";
  return createHmac("sha256", secret).update(userId).digest("hex");
}

export async function getSessionUser(): Promise<{ id: string; email: string } | null> {
  if (isLocalMode()) {
    const cookieStore = await cookies();
    const raw = cookieStore.get(COOKIE_NAME)?.value;
    if (!raw) return null;
    const [userId, sig] = raw.split(".");
    if (!userId || !sig) return null;
    const expected = sign(userId);
    try {
      if (
        expected.length !== sig.length ||
        !timingSafeEqual(Buffer.from(expected), Buffer.from(sig))
      ) {
        return null;
      }
    } catch {
      return null;
    }
    const user = getUserById(userId);
    return user;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return { id: user.id, email: user.email ?? "" };
}

export function buildSessionCookie(userId: string): { name: string; value: string; options: object } {
  return {
    name: COOKIE_NAME,
    value: `${userId}.${sign(userId)}`,
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    },
  };
}

export async function localSignIn(email: string) {
  return findOrCreateUser(email);
}
