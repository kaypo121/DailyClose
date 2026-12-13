import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="min-h-screen bg-stone-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-800">
          DailyClose
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-stone-950">
          Product not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          This product does not exist for your business. It may have been
          removed, or the link may be incorrect.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
        >
          Back to products
        </Link>
      </div>
    </main>
  );
}
