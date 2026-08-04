import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isLocalMode } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { origin } = new URL(request.url);

  if (isLocalMode()) {
    const cookieStore = await cookies();
    cookieStore.delete("canvas_todo_session");
    return NextResponse.redirect(`${origin}/login`, { status: 302 });
  }

  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(`${origin}/login`, { status: 302 });
}
