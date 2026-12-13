import Link from "next/link";
import { formatGhs } from "@/lib/format";
import type { Product } from "@/lib/products";
import { DeactivateProductButton } from "./deactivate-product-button";

function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={
        isActive
          ? "inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200"
          : "inline-flex items-center rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600 ring-1 ring-stone-200"
      }
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}

export function ProductList({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center shadow-sm sm:p-10">
        <h2 className="text-lg font-semibold text-stone-950">No products yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-600">
          Add your first footwear product to start tracking purchase costs and
          suggested selling prices.
        </p>
        <Link
          href="/products/new"
          className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
        >
          Add your first product
        </Link>
      </section>
    );
  }

  const activeCount = products.filter((product) => product.isActive).length;

  return (
    <section aria-label="Products" className="space-y-4">
      <p className="px-1 text-sm text-stone-500">
        {products.length} {products.length === 1 ? "product" : "products"} ·{" "}
        {activeCount} active
      </p>
      <ul className="space-y-4">
        {products.map((product) => (
          <li key={product.id}>
            <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold tracking-tight text-stone-950">
                      {product.name}
                    </h2>
                    <StatusBadge isActive={product.isActive} />
                  </div>
                  <p className="mt-1 text-sm text-stone-600">
                    {product.variation ?? "No variation"}
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Link
                    href={`/products/${product.id}/edit`}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-800 transition-colors hover:bg-stone-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                  >
                    Edit
                  </Link>
                  {product.isActive ? (
                    <DeactivateProductButton productId={product.id} />
                  ) : null}
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-xl bg-stone-50 px-4 py-3">
                  <dt className="text-stone-500">Purchase cost</dt>
                  <dd className="mt-0.5 font-medium text-stone-900">
                    {formatGhs(product.currentUnitCost)}
                  </dd>
                </div>
                <div className="rounded-xl bg-stone-50 px-4 py-3">
                  <dt className="text-stone-500">Suggested selling price</dt>
                  <dd className="mt-0.5 font-medium text-stone-900">
                    {formatGhs(product.defaultSellingPrice)}
                  </dd>
                </div>
              </dl>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
