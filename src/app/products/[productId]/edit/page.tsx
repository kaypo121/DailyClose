import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireBusinessContext } from "@/lib/business-context";
import { getProductForBusiness, isUuid } from "@/lib/products";
import { updateProductAction } from "@/app/products/actions";
import { ProductsShell } from "@/components/products/products-shell";
import { ProductForm } from "@/components/products/product-form";

export const metadata: Metadata = {
  title: "DailyClose | Edit product",
  description: "Edit a footwear product.",
};

type EditProductContentProps = {
  params: Promise<{ productId: string }>;
};

async function EditProductContent({ params }: EditProductContentProps) {
  // Next.js 16 async params are awaited inside the Suspense boundary.
  const { productId } = await params;

  if (!isUuid(productId)) {
    notFound();
  }

  const { business } = await requireBusinessContext();
  const product = await getProductForBusiness(business.id, productId);

  if (!product) {
    notFound();
  }

  return (
    <ProductsShell
      businessName={business.businessName}
      title="Edit product"
      description="Update the product details. Its active status is not changed here."
    >
      <div className="space-y-4">
        {!product.isActive ? (
          <div className="rounded-xl border border-stone-200 bg-stone-100 px-4 py-3 text-sm text-stone-700">
            This product is inactive. Saving changes will not reactivate it.
          </div>
        ) : null}
        <ProductForm
          action={updateProductAction}
          submitLabel="Save changes"
          pendingLabel="Saving..."
          productId={product.id}
          initialValues={{
            name: product.name,
            variation: product.variation ?? "",
            currentUnitCost: product.currentUnitCost,
            defaultSellingPrice: product.defaultSellingPrice ?? "",
          }}
        />
      </div>
    </ProductsShell>
  );
}

function EditProductLoading() {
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

export default function EditProductPage({ params }: EditProductContentProps) {
  return (
    <Suspense fallback={<EditProductLoading />}>
      <EditProductContent params={params} />
    </Suspense>
  );
}
