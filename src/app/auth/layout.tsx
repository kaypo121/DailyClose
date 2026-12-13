import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DailyClose | Account",
  description: "Sign in or create your DailyClose account.",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-stone-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-800">
            DailyClose
          </p>
          <p className="mt-2 text-sm text-stone-500">
            Simple daily records for your footwear business.
          </p>
        </div>
        {children}
        <p className="text-center text-xs leading-5 text-stone-500">
          Your account is protected. We never show your password or private
          details.
        </p>
      </div>
    </main>
  );
}
