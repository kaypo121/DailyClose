import { DashboardHeader } from "@/components/dashboard-header";
import { QuickActions } from "@/components/quick-actions";
import { RecentTransactions } from "@/components/recent-transactions";
import { SummaryCard } from "@/components/summary-card";
import { demoBusiness, demoSummary, demoTransactions } from "@/lib/demo-data";
import { formatGhs } from "@/lib/format";

export default function Home() {
  const {
    date,
    salesRevenue,
    costOfGoodsSold,
    grossProfit,
    operatingExpenses,
    operatingProfit,
    stockPurchases,
    ownerWithdrawals,
  } = demoSummary;

  return (
    <div className="min-h-screen bg-stone-50">
      <DashboardHeader
        businessName={demoBusiness.name}
        location={demoBusiness.location}
        date={date}
      />

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:px-5">
          <p className="font-medium">Preview dashboard (demo data)</p>
          <p className="mt-1 leading-6 text-amber-900/90">
            The numbers and transactions below are{" "}
            <span className="font-medium">sample demo data</span> to show how
            DailyClose will look. No real business records are stored or
            connected.
          </p>
        </div>

        <section aria-labelledby="summary-heading" className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium text-emerald-800">Summary</p>
              <h2
                id="summary-heading"
                className="mt-1 text-lg font-semibold text-stone-900"
              >
                Today at a glance
              </h2>
              <p className="mt-1 text-sm text-stone-500">
                Daily sales, expenses, and profit for the selected day (demo).
              </p>
            </div>
            <p className="text-sm text-stone-500">
              Amounts in Ghana cedis (GH₵)
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <SummaryCard
              label="Daily sales (revenue)"
              amount={salesRevenue}
              description="Sample total money received from footwear sold today."
              meta="Sales revenue = quantity × selling price (demo)."
              tone="sales"
            />
            <SummaryCard
              label="Operating expenses"
              amount={operatingExpenses}
              description="Sample day-to-day running costs (e.g. supplies, transport)."
              meta="Stock purchases and owner withdrawals are not included."
              tone="expenses"
            />
            <SummaryCard
              label="Gross profit"
              amount={grossProfit}
              description="Sample sales revenue minus the cost of the goods sold."
              meta="Gross profit = revenue − COGS (historical purchase cost)."
              tone="profit"
            />
          </div>
        </section>

        <section
          aria-labelledby="breakdown-heading"
          className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium text-emerald-800">
                Profit breakdown
              </p>
              <h2
                id="breakdown-heading"
                className="mt-1 text-lg font-semibold text-stone-900"
              >
                How today&apos;s numbers were worked out
              </h2>
              <p className="mt-1 text-sm text-stone-500">
                Simple demo calculation. This helps you see where the profit
                comes from.
              </p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-200">
              Demo calculation
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl bg-stone-50 px-4 py-4 ring-1 ring-stone-100">
              <dt className="text-sm text-stone-600">Sales revenue</dt>
              <dd className="mt-1 text-lg font-semibold text-stone-900">
                {formatGhs(salesRevenue)}
              </dd>
              <p className="mt-1 text-xs text-stone-500">
                Quantity × selling price
              </p>
            </div>
            <div className="rounded-xl bg-stone-50 px-4 py-4 ring-1 ring-stone-100">
              <dt className="text-sm text-stone-600">
                Cost of goods sold (COGS)
              </dt>
              <dd className="mt-1 text-lg font-semibold text-stone-900">
                {formatGhs(costOfGoodsSold)}
              </dd>
              <p className="mt-1 text-xs text-stone-500">
                Quantity × historical purchase cost
              </p>
            </div>
            <div className="rounded-xl bg-amber-50 px-4 py-4 ring-1 ring-amber-100">
              <dt className="text-sm text-amber-900">Gross profit</dt>
              <dd className="mt-1 text-lg font-semibold text-amber-950">
                {formatGhs(grossProfit)}
              </dd>
              <p className="mt-1 text-xs text-amber-800/80">
                Revenue − COGS
              </p>
            </div>
            <div className="rounded-xl bg-stone-50 px-4 py-4 ring-1 ring-stone-100">
              <dt className="text-sm text-stone-600">Operating expenses</dt>
              <dd className="mt-1 text-lg font-semibold text-stone-900">
                {formatGhs(operatingExpenses)}
              </dd>
              <p className="mt-1 text-xs text-stone-500">
                Day-to-day running costs only
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 px-4 py-4 ring-1 ring-emerald-100">
              <dt className="text-sm text-emerald-900">Operating profit</dt>
              <dd className="mt-1 text-lg font-semibold text-emerald-950">
                {formatGhs(operatingProfit)}
              </dd>
              <p className="mt-1 text-xs text-emerald-800/80">
                Gross profit − operating expenses
              </p>
            </div>
            <div className="rounded-xl bg-white px-4 py-4 ring-1 ring-stone-200">
              <dt className="text-sm text-stone-600">
                Not counted as operating expenses
              </dt>
              <dd className="mt-2 space-y-1 text-sm text-stone-700">
                <div className="flex items-center justify-between gap-3">
                  <span>Stock purchases (demo)</span>
                  <span className="font-medium tabular-nums">
                    {formatGhs(stockPurchases)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Owner withdrawals (demo)</span>
                  <span className="font-medium tabular-nums">
                    {formatGhs(ownerWithdrawals)}
                  </span>
                </div>
              </dd>
            </div>
          </dl>
        </section>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
          <div className="xl:col-span-2">
            <QuickActions />
          </div>
          <div className="xl:col-span-3">
            <RecentTransactions transactions={demoTransactions} />
          </div>
        </div>

        <footer className="mt-8 border-t border-stone-200 pt-6 text-sm text-stone-500">
          <p>
            DailyClose helps you see your day clearly. This is a demo view with
            sample data only — data entry and saved records will be connected
            later.
          </p>
        </footer>
      </main>
    </div>
  );
}
