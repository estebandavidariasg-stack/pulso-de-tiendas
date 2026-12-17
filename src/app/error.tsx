"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/states";

export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center p-6">
      <ErrorState title="Algo falló en esta pantalla" onRetry={retry} />
    </main>
  );
}
