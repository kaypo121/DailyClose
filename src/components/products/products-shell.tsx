import Link from "next/link";
import type { ReactNode } from "react";

export function ProductsShell({
  businessName,
  title,
  description,
  actions,
  children,
}: {
  businessName: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-stone-50 px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Link
                href="/dashboard"
                className="inline-flex min-h-11 items-center text-sm font-medium text-emerald-800 underline underline-offset-2"
              >
                ← Dashboard
              </Link>
              <p className="mt-3 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-800">
                DailyClose · {businessName}
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-950">
                {title}
              </h1>
              {description ? (
                <p className="mt-2 max-w-prose text-sm leading-6 text-stone-600">
                  {description}
                </p>
              ) : null}
            </div>
            {actions ? <div className="shrink-0">{actions}</div> : null}
          </div>
        </header>
        {children}
      </div>
    </main>
  );
}
