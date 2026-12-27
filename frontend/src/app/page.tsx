import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ContaDoMes } from "@/components/ContaDoMes";
import { ExemploExtrato } from "@/components/ExemploExtrato";
import { ExemploGraficos } from "@/components/ExemploGraficos";
import { Logo } from "@/components/Logo";
import { EXEMPLO_DEZEMBRO, EXEMPLO_ENTRADAS } from "@/data/exemplo";
import { somarGastos } from "@/utils/extrato";

export default function Home() {
  const gastos = somarGastos(EXEMPLO_DEZEMBRO);

  return (
    <div className="mx-auto max-w-[1320px]">
      <div className="folha">
        <header className="margem flex items-center justify-between gap-4 pt-4">
          <Logo className="text-lg sm:text-xl" />
          <Link
            href="/login"
            className="elo inline-flex min-h-11 items-center px-1"
          >
            Entrar
          </Link>
        </header>

        <main>
          <section className="margem grid gap-7 pt-9 pb-9 lg:pt-12">
            <div className="@container">
              <h1 className="largo text-[min(8.5rem,11.7cqi)] leading-[0.94]">
                O mês inteiro
                <br />
                <span className="riscado">numa folha só</span>
              </h1>
            </div>
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-10">
              <p className="max-w-[46ch] text-lg leading-snug lg:text-xl lg:leading-snug">
                Anote o que entra e o que sai. O extrato soma, separa por
                categoria e mostra quanto sobrou.
              </p>
              <Button asChild className="min-h-14 px-7 text-lg">
                <Link href="/register">Criar conta grátis</Link>
              </Button>
            </div>
          </section>

          <section aria-labelledby="exemplo">
            <div className="picote" />
            <h2
              id="exemplo"
              className="margem flex flex-wrap justify-between gap-x-6 py-3 font-semibold"
            >
              <span>Extrato de dezembro de 2026</span>
              <span className="text-tinta-2">Dados de exemplo</span>
            </h2>
            <ExemploExtrato comNotas />
            <div className="margem pt-4 pb-14">
              <div className="ml-auto max-w-[820px]">
                <ContaDoMes
                  entradas={EXEMPLO_ENTRADAS}
                  gastos={gastos}
                  saldo={EXEMPLO_ENTRADAS - gastos}
                />
              </div>
            </div>
          </section>

          <section>
            <div className="picote" />
            <div className="margem grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 py-14 lg:grid-cols-[22rem_1fr]">
              <div>
                <h2 className="largo text-[clamp(2rem,4vw,3.25rem)]">
                  O que pesou no mês
                </h2>
                <p className="mt-4 text-lg leading-snug">
                  Os mesmos gastos, em ordem de tamanho. No seu extrato, escolha
                  uma barra e as linhas daquela categoria ficam marcadas.
                </p>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-10 md:grid-cols-2">
                <ExemploGraficos />
              </div>
            </div>
          </section>

          <section>
            <div className="picote" />
            <div className="margem py-14 pb-8">
              <h2 className="largo text-[clamp(2rem,4vw,3.25rem)]">
                Janeiro já vem preenchido
              </h2>
              <p className="mt-4 max-w-[60ch] text-lg leading-snug">
                Vire a folha e veja o que já está comprometido: as parcelas que
                faltam e os gastos que se repetem.
              </p>
            </div>
            <h3 className="margem flex flex-wrap justify-between gap-x-6 py-3 font-semibold">
              <span>Extrato de janeiro de 2027</span>
              <span className="text-tinta-2">Dados de exemplo</span>
            </h3>
            <ExemploExtrato mes="janeiro" />
          </section>

          <section>
            <div className="picote mt-10" />
            <div className="margem grid gap-8 py-16 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <h2 className="largo text-[clamp(2rem,5.4vw,4.75rem)]">
                  Fechou o mês?
                  <br />
                  Guarde em PDF
                </h2>
                <p className="mt-5 max-w-[56ch] text-lg leading-snug">
                  O relatório do mês vira um PDF em A4, com a conta do mês, o
                  total de cada categoria e todos os gastos por data. Se
                  preferir papel, é só imprimir.
                </p>
              </div>
              <Button asChild className="min-h-13 text-lg">
                <Link href="/register">Criar conta grátis</Link>
              </Button>
            </div>
          </section>
        </main>

        <footer className="margem pb-8 text-tinta-2">
          © 2026 FinançasFáceis
        </footer>
      </div>
    </div>
  );
}
