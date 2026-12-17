import { SearchXIcon } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/states";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center p-6">
      <EmptyState
        icon={SearchXIcon}
        title="Esta página no existe"
        description="Puede que el enlace esté mal escrito o que la página haya cambiado de lugar."
        action={
          <Link href="/" className={buttonVariants()}>
            Ir al inicio
          </Link>
        }
      />
    </main>
  );
}
