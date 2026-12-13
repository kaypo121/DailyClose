import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getServerSession } from "@/lib/auth/session";
import { SignInForm } from "./sign-in-form";

async function SignInGate() {
  const session = await getServerSession();
  if (session?.user) {
    redirect("/dashboard");
  }
  return <SignInForm />;
}

function SignInLoading() {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="h-4 w-24 animate-pulse rounded bg-stone-200" />
      <div className="mt-3 h-8 w-56 animate-pulse rounded bg-stone-200" />
      <div className="mt-6 space-y-4">
        <div className="h-12 animate-pulse rounded-xl bg-stone-100" />
        <div className="h-12 animate-pulse rounded-xl bg-stone-100" />
        <div className="h-12 animate-pulse rounded-xl bg-stone-100" />
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<SignInLoading />}>
      <SignInGate />
    </Suspense>
  );
}
