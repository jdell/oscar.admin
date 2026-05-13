import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; error?: string }>;
}) {
  const session = await getSession();
  const { from, error } = await searchParams;

  if (session) {
    redirect(from && from.startsWith("/") ? from : "/organizations");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-indigo-700">Oscar Portal</h1>
          <p className="text-sm text-muted-foreground">
            Sign in to the super-admin platform
          </p>
        </div>
        {error === "forbidden" && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            You don&apos;t have permission to access Oscar Portal. Super-admin role required.
          </div>
        )}
        <LoginForm redirectTo={from} />
      </div>
    </div>
  );
}
