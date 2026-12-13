import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getBusinessByOwnerId } from "@/lib/businesses";
import { OnboardingForm } from "./onboarding-form";

export const metadata: Metadata = {
  title: "DailyClose | Business setup",
  description: "Register your business to start using DailyClose.",
};

async function OnboardingContent() {
  // Request-dependent work stays inside this async component (and therefore
  // inside the Suspense boundary) so Cache Components can stream it.
  const user = await requireUser();
  const business = await getBusinessByOwnerId(user.id);

  if (business) {
    redirect("/dashboard");
  }

  return <OnboardingForm email={user.email} />;
}

function OnboardingLoading() {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="h-4 w-28 animate-pulse rounded bg-stone-200" />
      <div className="mt-3 h-8 w-56 animate-pulse rounded bg-stone-200" />
      <div className="mt-6 space-y-4">
        <div className="h-12 animate-pulse rounded-xl bg-stone-100" />
        <div className="h-12 animate-pulse rounded-xl bg-stone-100" />
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <main className="min-h-screen bg-stone-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-800">
            DailyClose
          </p>
          <p className="mt-2 text-sm text-stone-500">
            Simple daily records for your footwear business.
          </p>
        </div>
        <Suspense fallback={<OnboardingLoading />}>
          <OnboardingContent />
        </Suspense>
        <p className="text-center text-xs leading-5 text-stone-500">
          Your business belongs only to your account. You can create one
          business per account.
        </p>
      </div>
    </main>
  );
}
