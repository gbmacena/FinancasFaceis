import { useState } from "react";
import type { Destaque } from "@/components/DashboardCharts";

/** Marca-texto dos gráficos: passar mostra, escolher fixa, escolher de novo solta. */
export function useDestaque() {
  const [passando, setPassando] = useState<Destaque>(null);
  const [fixado, setFixado] = useState<Destaque>(null);

  /** Devolve se a barra ficou fixada. */
  const escolher = (novo: NonNullable<Destaque>) => {
    const soltar = fixado?.tipo === novo.tipo && fixado.id === novo.id;
    setFixado(soltar ? null : novo);
    return !soltar;
  };

  return { destaque: passando ?? fixado, fixado, setPassando, escolher };
}
