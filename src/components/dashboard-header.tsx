import { businessTimeZone, formatDisplayDate } from "@/lib/format";

type DashboardHeaderProps = {
  businessName: string;
  location: string;
  date: Date;
};

export function DashboardHeader({
  businessName,
  location,
  date,
}: DashboardHeaderProps) {
  return (
    <header className="border-b border-stone-200/80 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-white shadow-sm">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 7.5h16.5m-15 0 1.2 9.75a1.5 1.5 0 0 0 1.49 1.32h8.62a1.5 1.5 0 0 0 1.49-1.32l1.2-9.75m-10.5 0 .75-2.25h4.5l.75 2.25"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-800">
                DailyClose
              </p>
              <p className="text-sm text-stone-500">
                {businessName} · {location}
              </p>
            </div>
          </div>

          <div className="inline-flex w-fit items-center gap-2 self-start rounded-full bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-900 ring-1 ring-amber-200">
            <span
              className="h-2 w-2 rounded-full bg-amber-500"
              aria-hidden="true"
            />
            Demo mode · sample data only
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-stone-500">
            Today&apos;s overview
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-950 sm:text-3xl">
            Daily dashboard
          </h1>
          <p className="text-sm text-stone-600 sm:text-base">
            {formatDisplayDate(date)}{" "}
            <span className="text-stone-400">({businessTimeZone})</span>
          </p>
        </div>
      </div>
    </header>
  );
}
