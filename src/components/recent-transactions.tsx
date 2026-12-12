import type { Transaction, TransactionType } from "@/lib/demo-data";
import { formatGhs } from "@/lib/format";

type RecentTransactionsProps = {
  transactions: Transaction[];
};

const typeMeta: Record<
  TransactionType,
  {
    label: string;
    iconClass: string;
    badgeClass: string;
    amountClass: string;
    sign: "+" | "-";
  }
> = {
  sale: {
    label: "Sale",
    iconClass: "bg-emerald-100 text-emerald-700",
    badgeClass: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
    amountClass: "text-emerald-800",
    sign: "+",
  },
  operating_expense: {
    label: "Operating expense",
    iconClass: "bg-rose-100 text-rose-700",
    badgeClass: "bg-rose-50 text-rose-800 ring-1 ring-rose-200",
    amountClass: "text-rose-700",
    sign: "-",
  },
  stock_purchase: {
    label: "Stock purchase",
    iconClass: "bg-sky-100 text-sky-700",
    badgeClass: "bg-sky-50 text-sky-800 ring-1 ring-sky-200",
    amountClass: "text-sky-800",
    sign: "-",
  },
  owner_withdrawal: {
    label: "Owner withdrawal",
    iconClass: "bg-stone-100 text-stone-700",
    badgeClass: "bg-stone-100 text-stone-800 ring-1 ring-stone-200",
    amountClass: "text-stone-800",
    sign: "-",
  },
};

function TransactionIcon({ type }: { type: TransactionType }) {
  const isSale = type === "sale";
  const meta = typeMeta[type];
  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${meta.iconClass}`}
    >
      {isSale ? (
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
            d="m4.5 19.5 6-6 3 3 6-7.5M19.5 9V4.5H15"
          />
        </svg>
      ) : type === "stock_purchase" ? (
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
            d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z"
          />
        </svg>
      ) : type === "owner_withdrawal" ? (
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
            d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
          />
        </svg>
      ) : (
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
            d="m4.5 4.5 6 6 3-3 6 7.5M19.5 15v4.5H15"
          />
        </svg>
      )}
    </div>
  );
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <section
      aria-labelledby="recent-transactions-heading"
      className="rounded-2xl border border-stone-200 bg-white shadow-sm"
    >
      <div className="flex flex-col gap-2 border-b border-stone-100 px-5 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div>
          <p className="text-sm font-medium text-emerald-800">Activity</p>
          <h2
            id="recent-transactions-heading"
            className="mt-1 text-lg font-semibold text-stone-900"
          >
            Recent transactions
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            A quick look at today&apos;s sample entries (Accra time).
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-200">
          Demo data only
        </span>
      </div>

      <ul className="divide-y divide-stone-100">
        {transactions.map((tx) => {
          const meta = typeMeta[tx.type];
          return (
            <li
              key={tx.id}
              className="flex items-start gap-4 px-5 py-4 sm:px-6"
            >
              <TransactionIcon type={tx.type} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-stone-900 sm:text-base">
                      {tx.description}
                    </p>
                    <p className="mt-1 text-sm text-stone-500">
                      <span>{tx.category}</span>
                      <span className="mx-2 text-stone-300" aria-hidden="true">
                        •
                      </span>
                      <span>{tx.time}</span>
                    </p>
                    <p className="mt-1 text-xs text-stone-400">{tx.note}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-start">
                    <p
                      className={`text-base font-semibold tabular-nums ${meta.amountClass}`}
                    >
                      {meta.sign}
                      {formatGhs(tx.amount)}
                    </p>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-stone-100 px-5 py-4 sm:px-6">
        <p className="text-sm leading-6 text-stone-500">
          Showing sample records for layout preview. Stock purchases and owner
          withdrawals are listed separately and are{" "}
          <span className="font-medium text-stone-700">
            not counted as operating expenses
          </span>
          .
        </p>
      </div>
    </section>
  );
}
