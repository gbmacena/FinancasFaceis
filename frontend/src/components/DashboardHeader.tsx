"use client";

import { useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOutIcon } from "lucide-react";
import { Logo } from "@/components/Logo";
import { TransactionDialog } from "@/components/TransactionDialog";
import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  onTransactionAdded: () => void;
}

export function DashboardHeader({ onTransactionAdded }: DashboardHeaderProps) {
  const router = useRouter();

  const handleLogout = useCallback(() => {
    try {
      localStorage.clear();
      router.push("/");
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  }, [router]);

  return (
    <header className="sticky top-0 z-40 bg-mesa">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-2 px-[calc(var(--tira)+var(--margem))] py-3 xl:px-6">
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 min-w-11 items-center"
        >
          <Logo className="text-lg max-sm:[&>span]:sr-only sm:text-xl" />
        </Link>
        <div className="flex items-center gap-2">
          <TransactionDialog onTransactionAdded={onTransactionAdded} />
          <Button variant="icon" title="Sair" onClick={handleLogout}>
            <LogOutIcon className="size-5" />
            <span className="sr-only">Sair</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
