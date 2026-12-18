"use client";

import { useActionState } from "react";
import { signIn, type SignInState } from "@/app/actions/admin";

export function LoginForm() {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});
  return (
    <form action={action} className="mt-8 space-y-5">
      <label className="block">
        <span className="text-lg">Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state.email}
          key={state.email}
          className="mt-2 w-full rounded-lg border border-ink/20 px-4 py-4 text-lg outline-none focus:border-ink"
        />
      </label>
      <label className="block">
        <span className="text-lg">Password</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-2 w-full rounded-lg border border-ink/20 px-4 py-4 text-lg outline-none focus:border-ink"
        />
      </label>
      {state.error && <p className="rounded-lg bg-wine/10 p-4 text-wine">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-ink py-4 text-lg text-ivory disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
