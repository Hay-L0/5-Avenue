
"use client";

import { useState } from "react";
import type { Provider } from "@supabase/supabase-js";

import { createClient } from "@/utils/supabase/client";

const providers: {
  id: Provider;
  label: string;
}[] = [
  { id: "google", label: "Continue with Google" },
  { id: "github", label: "Continue with GitHub" },
  { id: "facebook", label: "Continue with Facebook" },
];

export default function OAuthButtons() {
  const [loadingProvider, setLoadingProvider] =
    useState<Provider | null>(null);

  const [error, setError] = useState("");

  async function handleOAuth(provider: Provider) {
    setLoadingProvider(provider);
    setError("");

    let supabase;
    try {
      supabase = createClient();
    } catch {
      setError(
        "Authentication is not configured. Set the Supabase environment variables to enable social sign-in."
      );
      setLoadingProvider(null);
      return;
    }

    const { data, error: oauthError } =
      await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

    if (oauthError || !data.url) {
      setError(
        oauthError?.message || "Unable to start social sign-in."
      );
      setLoadingProvider(null);
      return;
    }

    window.location.assign(data.url);
  }

  return (
    <div className="space-y-3">
      {providers.map((provider) => (
        <button
          key={provider.id}
          type="button"
          disabled={loadingProvider !== null}
          onClick={() => handleOAuth(provider.id)}
          className="flex h-12 w-full items-center justify-center border border-[#101010]/20 bg-white px-4 text-sm font-semibold text-[#101010] transition hover:border-[#101010] hover:bg-[#101010] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loadingProvider === provider.id
            ? "Connecting..."
            : provider.label}
        </button>
      ))}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
