import { Button } from "@/components/ui/button";

interface DashboardErrorProps {
  tentando: boolean;
  onTentar: () => void;
}

export function DashboardError({ tentando, onTentar }: DashboardErrorProps) {
  return (
    <div className="folha" role="alert">
      <div className="margem pt-10 pb-12">
        <h1 className="largo text-[clamp(2.25rem,9vw,4.25rem)] text-alerta">
          O extrato não carregou
        </h1>
        <p className="mt-5 mb-7 max-w-[52ch] text-lg leading-snug">
          Não foi possível buscar os lançamentos deste mês. Confira sua conexão
          e tente de novo.
        </p>
        <Button onClick={onTentar} disabled={tentando}>
          {tentando ? "Buscando…" : "Tentar de novo"}
        </Button>
      </div>
      <div className="picote" />
      <div className="pauta h-[336px]" aria-hidden="true" />
    </div>
  );
}
