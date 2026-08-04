import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { createManualTask } from "@/lib/data/repository";

export async function POST(request: Request) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { title, courseName, dueAt } = body as {
    title: string;
    courseName?: string;
    dueAt?: string;
  };

  if (!title?.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const task = await createManualTask(user.id, {
    title: title.trim(),
    course_name: courseName?.trim() || null,
    due_at: dueAt || new Date().toISOString(),
  });

  return NextResponse.json({ ok: true, task });
}
