import { ContaDoMes } from "@/components/ContaDoMes";
import { User } from "@/types";
import { type Comparacao, comMaiuscula, nomeDoMes } from "@/utils/extrato";

interface DashboardSummaryProps {
  user: User;
  mes: string;
  comparacao: Comparacao | null;
}

export function DashboardSummary({
  user,
  mes,
  comparacao,
}: DashboardSummaryProps) {
  return (
    <div className="margem pt-7 pb-7">
      <h1 className="largo text-[clamp(1.75rem,7vw,2.75rem)]">
        {comMaiuscula(nomeDoMes(mes))}
      </h1>
      <p className="mt-2 mb-5 text-tinta-2">Extrato de {user.name}</p>
      <ContaDoMes
        entradas={user.incomeInCents}
        gastos={Math.abs(user.expensesInCents)}
        saldo={user.balanceInCents}
        comparacao={comparacao}
      />
    </div>
  );
}
