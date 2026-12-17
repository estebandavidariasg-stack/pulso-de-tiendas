import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* El menú lee la dirección actual. Sin Suspense, una ruta como /pedido/[id] no compila. */}
      <Suspense fallback={<div className="h-14 border-b bg-card lg:hidden" />}>
        <AppHeader />
      </Suspense>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-4 sm:px-6 lg:max-w-none lg:p-0">
        {children}
      </main>
    </>
  );
}
