import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <div className="mx-auto max-w-sm py-10">
      <h1 className="font-display text-4xl">Welcome back</h1>
      <p className="mt-2 text-stone">Sign in to manage your shop.</p>
      <Suspense>
        <Denied searchParams={searchParams} />
      </Suspense>
      <LoginForm />
    </div>
  );
}

async function Denied({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const params = await searchParams;
  if (!params.denied) return null;
  return (
    <p className="mt-6 rounded-lg bg-wine/10 p-4 text-wine">
      This account is not allowed to manage the shop.
    </p>
  );
}
