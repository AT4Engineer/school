import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center pb-24">
      <div className="text-center mb-8">
        <p className="text-3xl mb-2" aria-hidden>
          🔥
        </p>
        <h1 className="text-2xl font-bold text-white">Canvas Daily Todo</h1>
        <p className="text-sm text-gray-400 mt-2">
          Clear your list every day. Keep the streak alive.
        </p>
      </div>
      <LoginForm />
    </div>
  );
}
