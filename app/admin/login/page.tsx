
import { redirect } from "next/navigation";

import { loginAction } from "@/app/admin/actions";
import OAuthButtons from "./oauth-buttons";
import { getAdminContext } from "@/utils/admin/authorization";
import { PageIntro } from "@/components/motion/page-intro";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

const errorMessages: Record<string, string> = {
  missing_fields: "Enter both your email address and password.",
  invalid_credentials: "The email address or password is incorrect.",
  not_admin: "This account does not have active administrator access.",
  oauth_failed: "Social sign-in failed. Please try again.",
  access_denied: "You do not have permission to access that page.",
  not_configured:
    "Authentication is not configured. Set the Supabase environment variables to enable admin sign-in.",
};

export default async function AdminLoginPage({
  searchParams,
}: LoginPageProps) {
  const admin = await getAdminContext();

  if (admin) {
    redirect("/admin");
  }

  const { error } = await searchParams;
  const errorMessage = error ? errorMessages[error] : undefined;

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 py-12 text-[#101010]">
      <PageIntro variant="minimal" className="w-full max-w-md">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-[#101010]/60">
            The 5th Avenue
          </p>

          <h1 className="text-3xl font-black tracking-tight">
            Admin Portal
          </h1>

          <p className="mt-3 text-sm text-[#101010]/60">
            Sign in to manage the platform.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        <div className="space-y-3">
          <OAuthButtons />
        </div>

        <div className="my-7 flex items-center gap-4">
          <div className="h-px flex-1 bg-[#101010]/15" />
          <span className="text-xs uppercase tracking-widest text-[#101010]/50">
            Or continue with email
          </span>
          <div className="h-px flex-1 bg-[#101010]/15" />
        </div>

        <form action={loginAction} className="space-y-6">
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="block text-sm font-semibold"
            >
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              placeholder="admin@example.com"
              className="h-12 w-full border border-[#101010]/20 bg-white px-4 text-sm outline-none transition focus:border-[#101010] focus:ring-1 focus:ring-[#101010]"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="password"
              className="block text-sm font-semibold"
            >
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              className="h-12 w-full border border-[#101010]/20 bg-white px-4 text-sm outline-none transition focus:border-[#101010] focus:ring-1 focus:ring-[#101010]"
            />
          </div>

          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center bg-[#FFD400] px-6 text-sm font-bold text-[#101010] transition hover:bg-[#101010] hover:text-white"
          >
            Sign in
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-[#101010]/50">
          Authorized administrators only.
        </p>
      </PageIntro>
    </main>
  );
}
