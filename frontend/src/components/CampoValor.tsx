import { Input } from "@/components/ui/input";
import { descricao, Field } from "@/components/ui/field";
import { formatCurrency, lerCentavos } from "@/utils/formatCurrency";

/** Em centavos. A API recusa acima disso. */
const VALOR_MAXIMO = 1_000_000_000;

/** O que há de errado com o valor, ou vazio se estiver certo. */
export const erroNoValor = (centavos: number) =>
  centavos <= 0
    ? "Digite um valor maior que zero."
    : centavos > VALOR_MAXIMO
      ? `O valor máximo é ${formatCurrency(VALOR_MAXIMO)}.`
      : "";

interface CampoValorProps {
  /** Em centavos. */
  valor: number;
  onValor: (centavos: number) => void;
  dica?: string;
  erro?: string;
}

export function CampoValor({ valor, onValor, dica, erro }: CampoValorProps) {
  return (
    <Field id="valor" rotulo="Valor" dica={dica} erro={erro}>
      <Input
        id="valor"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={formatCurrency(valor)}
        onChange={(e) => onValor(lerCentavos(e.target.value))}
        aria-describedby={descricao("valor", erro, dica)}
        aria-invalid={Boolean(erro)}
        required
        className="numero largo min-h-18 text-right text-[clamp(2rem,9vw,2.75rem)]"
      />
    </Field>
  );
}
