export function isLocalMode(): boolean {
  if (process.env.LOCAL_MODE === "true") return true;
  if (process.env.NEXT_PUBLIC_LOCAL_MODE === "true") return true;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return !url || url.includes("your_supabase");
}
