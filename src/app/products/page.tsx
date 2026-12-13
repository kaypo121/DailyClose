import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireBusinessContext } from "@/lib/business-context";
import { listProductsByBusinessId } from "@/lib/products";
import { ProductsShell } from "@/components/products/products-shell";
import { ProductList } from "@/components/products/product-list";

export const metadata: Metadata = {
  title: "DailyClose | Products",
  description: "Manage your footwear products, costs, and selling prices.",
};

async function ProductsContent() {
  // Request-dependent work stays inside the Suspense boundary.
  const { business } = await requireBusinessContext();
  const products = await listProductsByBusinessId(business.id);

  return (
    <ProductsShell
      businessName={business.businessName}
      title="Products"
      description="Track what you pay for each product and the price you plan to sell it for."
      actions={
        <Link
          href="/products/new"
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 sm:w-auto"
        >
          Add product
        </Link>
      }
    >
      <ProductList products={products} />
    </ProductsShell>
  );
}

function ProductsLoading() {
  return (
    <main className="min-h-screen bg-stone-50 px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="h-4 w-24 animate-pulse rounded bg-stone-200" />
          <div className="mt-4 h-4 w-40 animate-pulse rounded bg-stone-100" />
          <div className="mt-3 h-8 w-48 animate-pulse rounded bg-stone-200" />
          <div className="mt-3 h-4 w-72 max-w-full animate-pulse rounded bg-stone-100" />
        </div>
        <div className="h-36 animate-pulse rounded-2xl border border-stone-200 bg-white" />
        <div className="h-36 animate-pulse rounded-2xl border border-stone-200 bg-white" />
      </div>
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductsContent />
    </Suspense>
  );
}
