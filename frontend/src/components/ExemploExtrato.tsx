import { ExtratoTabela } from "@/components/ExtratoTabela";
import {
  EXEMPLO_DEZEMBRO,
  EXEMPLO_JANEIRO,
  NOTAS_DO_EXEMPLO,
} from "@/data/exemplo";

export function ExemploExtrato({
  mes = "dezembro",
  comNotas = false,
}: {
  mes?: "dezembro" | "janeiro";
  comNotas?: boolean;
}) {
  return (
    <ExtratoTabela
      gastos={mes === "dezembro" ? EXEMPLO_DEZEMBRO : EXEMPLO_JANEIRO}
      legenda={`Extrato de exemplo, ${mes}`}
      rotuloDoTotal="Total de gastos"
      notas={comNotas ? NOTAS_DO_EXEMPLO : undefined}
    />
  );
}
