"use client";

import { DashboardCharts } from "@/components/DashboardCharts";
import { EXEMPLO_DEZEMBRO } from "@/data/exemplo";
import { useDestaque } from "@/hooks/useDestaque";

export function ExemploGraficos() {
  const { destaque, fixado, setPassando, escolher } = useDestaque();

  return (
    <DashboardCharts
      expenses={EXEMPLO_DEZEMBRO}
      destaque={destaque}
      fixado={fixado}
      onDestaque={setPassando}
      onEscolher={escolher}
    />
  );
}
