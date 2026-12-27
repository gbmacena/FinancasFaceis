import { ReactNode } from "react";
import Link from "next/link";
import { ContaDoMes } from "@/components/ContaDoMes";
import { ExemploExtrato } from "@/components/ExemploExtrato";
import { Logo } from "@/components/Logo";
import { EXEMPLO_DEZEMBRO, EXEMPLO_ENTRADAS } from "@/data/exemplo";
import { somarGastos } from "@/utils/extrato";

interface AuthShellProps {
  titulo: string;
  children: ReactNode;
  rodape: ReactNode;
}

export function AuthShell({ titulo, children, rodape }: AuthShellProps) {
  const gastos = somarGastos(EXEMPLO_DEZEMBRO);

  return (
    <div className="mx-auto grid min-h-dvh max-w-[1320px] justify-center lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[minmax(0,33rem)_minmax(0,1fr)] xl:gap-10 max-lg:grid-cols-[minmax(0,33rem)]">
      <main className="folha">
        <div className="margem flex min-h-dvh flex-col py-4 xl:px-10">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center self-start"
          >
            <Logo className="text-lg sm:text-xl" />
          </Link>
          <div className="my-auto py-10">
            <h1 className="largo mb-8 text-[clamp(2.5rem,11vw,3.25rem)]">
              {titulo}
            </h1>
            {children}
            <p className="mt-8 border-t-2 border-dashed border-mesa-2 pt-6">
              {rodape}
            </p>
          </div>
        </div>
      </main>
      <div
        aria-hidden="true"
        className="folha h-dvh self-start overflow-hidden max-lg:hidden lg:sticky lg:top-0"
      >
        <p className="margem flex justify-between pt-6 pb-3 font-semibold">
          <span>Extrato de dezembro de 2026</span>
          <span className="text-tinta-2">Dados de exemplo</span>
        </p>
        <div className="margem pb-4">
          <ContaDoMes
            entradas={EXEMPLO_ENTRADAS}
            gastos={gastos}
            saldo={EXEMPLO_ENTRADAS - gastos}
          />
        </div>
        <div className="picote" />
        <ExemploExtrato />
      </div>
    </div>
  );
}
