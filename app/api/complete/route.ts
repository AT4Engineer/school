import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { setCanvasCompletion, setManualCompletion } from "@/lib/data/repository";

export async function POST(request: Request) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { id, type, completed } = body as {
    id: string;
    type: "canvas" | "manual";
    completed: boolean;
  };

  if (!id || !type) {
    return NextResponse.json({ error: "Missing id or type" }, { status: 400 });
  }

  if (type === "canvas") {
    await setCanvasCompletion(user.id, id, completed);
  } else {
    await setManualCompletion(user.id, id, completed);
  }

  return NextResponse.json({ ok: true });
}
