import { Field } from "@/components/ui/field";
import { Category } from "@/types";

interface CampoCategoriaProps {
  categorias: Category[];
  escolhida?: number;
  onEscolher: (id: number) => void;
}

export function CampoCategoria({
  categorias,
  escolhida,
  onEscolher,
}: CampoCategoriaProps) {
  return (
    <Field id="categoria" rotulo="Categoria">
      <select
        id="categoria"
        className="campo"
        value={escolhida || ""}
        onChange={(e) => onEscolher(Number(e.target.value))}
        required
      >
        <option value="" disabled>
          Escolha a categoria
        </option>
        {categorias.map((categoria) => (
          <option key={categoria.id} value={categoria.id}>
            {categoria.name}
          </option>
        ))}
      </select>
    </Field>
  );
}
