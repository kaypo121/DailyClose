/**
 * Quick action buttons for common tasks.
 * Actions are placeholders only in this demo: no data is saved.
 */
export function QuickActions() {
  return (
    <section
      aria-labelledby="quick-actions-heading"
      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-800">Quick actions</p>
          <h2
            id="quick-actions-heading"
            className="mt-1 text-lg font-semibold text-stone-900"
          >
            Record today&apos;s activity
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Common tasks you&apos;ll use during the day.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-200">
          Unavailable in this demo
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled
          aria-disabled="true"
          title="Unavailable in this demo"
          className="group flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-emerald-800 px-5 py-3 text-base font-semibold text-white shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 5.25v13.5M5.25 12h13.5"
              />
            </svg>
          </span>
          Record sale
          <span className="ml-1 rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-medium tracking-wide">
            Demo
          </span>
        </button>

        <button
          type="button"
          disabled
          aria-disabled="true"
          title="Unavailable in this demo"
          className="group flex min-h-14 w-full items-center justify-center gap-3 rounded-xl border border-stone-300 bg-stone-50 px-5 py-3 text-base font-semibold text-stone-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-200 text-stone-700">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 5.25v13.5M5.25 12h13.5"
              />
            </svg>
          </span>
          Add expense
          <span className="ml-1 rounded-md bg-stone-200 px-2 py-0.5 text-[11px] font-medium tracking-wide text-stone-700">
            Demo
          </span>
        </button>
      </div>

      <p className="mt-4 text-sm leading-6 text-stone-500">
        <span className="font-medium text-stone-700">
          Record Sale and Add Expense are unavailable in this demo.
        </span>{" "}
        They are shown here so you can see where you&apos;ll enter information.
        Nothing is saved.
      </p>
    </section>
  );
}
