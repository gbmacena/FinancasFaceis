"use client";

import { useState } from "react";
import { DashboardCharts, type Destaque } from "@/components/DashboardCharts";
import { EXEMPLO_DEZEMBRO } from "@/data/exemplo";

export function ExemploGraficos() {
  const [destaque, setDestaque] = useState<Destaque>(null);

  return (
    <DashboardCharts
      expenses={EXEMPLO_DEZEMBRO}
      destaque={destaque}
      onDestaque={setDestaque}
    />
  );
}
