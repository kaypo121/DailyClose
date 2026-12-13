import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getBusinessByOwnerId } from "@/lib/businesses";
import { LogoutButton } from "@/components/auth/logout-button";

async function DashboardContent() {
  // Request-dependent work stays inside this async component (and therefore
  // inside the Suspense boundary) so Cache Components can stream it.
  const user = await requireUser();
  const business = await getBusinessByOwnerId(user.id);

  if (!business) {
    redirect("/onboarding");
  }

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <header className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:flex-row sm:items-start sm:justify-between sm:p-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-800">
              DailyClose
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-950">
              Your account
            </h1>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Signed in as{" "}
              <span className="font-medium text-stone-900">{user.email}</span>
              {user.name ? (
                <span className="text-stone-500"> ({user.name})</span>
              ) : null}
              .
            </p>
          </div>
          <LogoutButton />
        </header>

        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-sm font-medium text-emerald-800">Your business</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-stone-950">
            {business.businessName}
          </h2>
          <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-stone-50 px-4 py-3">
              <dt className="text-stone-500">Currency</dt>
              <dd className="mt-0.5 font-medium text-stone-900">
                {business.currency}
              </dd>
            </div>
            <div className="rounded-xl bg-stone-50 px-4 py-3">
              <dt className="text-stone-500">Timezone</dt>
              <dd className="mt-0.5 font-medium text-stone-900">
                {business.timezone}
              </dd>
            </div>
          </dl>
          <Link
            href="/products"
            className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 sm:w-auto"
          >
            Manage products
          </Link>
        </section>
      </div>
    </main>
  );
}

function DashboardLoading() {
  return (
    <main className="min-h-screen bg-stone-50 px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="h-4 w-24 animate-pulse rounded bg-stone-200" />
          <div className="mt-3 h-8 w-48 animate-pulse rounded bg-stone-200" />
          <div className="mt-3 h-4 w-72 animate-pulse rounded bg-stone-100" />
        </div>
        <div className="h-32 animate-pulse rounded-2xl border border-stone-200 bg-white" />
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
