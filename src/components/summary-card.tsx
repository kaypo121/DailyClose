import { formatGhs } from "@/lib/format";

type SummaryTone = "sales" | "expenses" | "profit" | "neutral";

type SummaryCardProps = {
  label: string;
  amount: number;
  description: string;
  tone: SummaryTone;
  /** Optional small note shown under the description (e.g. a formula). */
  meta?: string;
};

const toneStyles: Record<
  SummaryTone,
  { border: string; iconBg: string; iconText: string; amount: string }
> = {
  sales: {
    border: "border-emerald-200",
    iconBg: "bg-emerald-100",
    iconText: "text-emerald-700",
    amount: "text-emerald-900",
  },
  expenses: {
    border: "border-rose-200",
    iconBg: "bg-rose-100",
    iconText: "text-rose-700",
    amount: "text-rose-900",
  },
  profit: {
    border: "border-amber-200",
    iconBg: "bg-amber-100",
    iconText: "text-amber-800",
    amount: "text-amber-950",
  },
  neutral: {
    border: "border-stone-200",
    iconBg: "bg-stone-100",
    iconText: "text-stone-700",
    amount: "text-stone-900",
  },
};

function SummaryIcon({ tone }: { tone: SummaryTone }) {
  if (tone === "sales") {
    return (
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
          d="M3 7.5h11.25m0 0L11 4.25m3.25 3.25L11 10.75M21 16.5H9.75m0 0L13 13.25m-3.25 3.25L13 19.75"
        />
      </svg>
    );
  }

  if (tone === "expenses") {
    return (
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
          d="M9 8.25h7.5m-7.5 3h3.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        />
      </svg>
    );
  }

  if (tone === "neutral") {
    return (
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
          d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
        />
      </svg>
    );
  }

  return (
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
        d="M3 17.25 9 11.25l4.5 4.5L21 8.25m0 0h-4.5M21 8.25v4.5"
      />
    </svg>
  );
}

export function SummaryCard({
  label,
  amount,
  description,
  tone,
  meta,
}: SummaryCardProps) {
  const styles = toneStyles[tone];

  return (
    <article
      className={`rounded-2xl border ${styles.border} bg-white p-5 shadow-sm`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-stone-600">{label}</p>
          <p
            className={`mt-3 text-2xl font-semibold tracking-tight sm:text-3xl ${styles.amount}`}
          >
            {formatGhs(amount)}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${styles.iconBg} ${styles.iconText}`}
        >
          <SummaryIcon tone={tone} />
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-stone-500">{description}</p>
      {meta ? <p className="mt-2 text-xs leading-5 text-stone-400">{meta}</p> : null}
    </article>
  );
}
