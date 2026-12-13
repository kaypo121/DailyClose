import type { Metadata } from "next";
import { Suspense } from "react";
import { requireBusinessContext } from "@/lib/business-context";
import { createProductAction } from "@/app/products/actions";
import { ProductsShell } from "@/components/products/products-shell";
import { ProductForm } from "@/components/products/product-form";

export const metadata: Metadata = {
  title: "DailyClose | New product",
  description: "Register a new footwear product.",
};

async function NewProductContent() {
  // Request-dependent work stays inside the Suspense boundary.
  const { business } = await requireBusinessContext();

  return (
    <ProductsShell
      businessName={business.businessName}
      title="New product"
      description="Register a product with its purchase cost and optional selling price."
    >
      <ProductForm
        action={createProductAction}
        submitLabel="Save product"
        pendingLabel="Saving..."
        initialValues={{
          name: "",
          variation: "",
          currentUnitCost: "",
          defaultSellingPrice: "",
        }}
      />
    </ProductsShell>
  );
}

function NewProductLoading() {
  return (
    <main className="min-h-screen bg-stone-50 px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="h-4 w-24 animate-pulse rounded bg-stone-200" />
          <div className="mt-4 h-4 w-40 animate-pulse rounded bg-stone-100" />
          <div className="mt-3 h-8 w-48 animate-pulse rounded bg-stone-200" />
        </div>
        <div className="h-80 animate-pulse rounded-2xl border border-stone-200 bg-white" />
      </div>
    </main>
  );
}

export default function NewProductPage() {
  return (
    <Suspense fallback={<NewProductLoading />}>
      <NewProductContent />
    </Suspense>
  );
}
