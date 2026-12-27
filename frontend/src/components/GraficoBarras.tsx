"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  type ChartData,
  type ChartOptions,
  type Plugin,
} from "chart.js";
import { formatCurrency, formatNumber } from "@/utils/formatCurrency";

ChartJS.register(BarController, BarElement, CategoryScale, LinearScale);

export interface ItemDoGrafico {
  id: string;
  nome: string;
  valor: number;
  /** Linha pequena embaixo da barra. */
  detalhe?: string;
}

interface GraficoBarrasProps {
  titulo: string;
  legenda?: string;
  itens: ItemDoGrafico[];
  total: number;
  /** Barra com marca-texto agora. */
  ativo?: string | null;
  /** Barra que continua marcada quando o ponteiro sai. */
  fixado?: string | null;
  /** Ponteiro ou foco do teclado sobre uma barra; `null` quando sai. */
  onAtivo: (id: string | null) => void;
  /** Clique, toque ou Enter em uma barra. */
  onEscolher: (id: string) => void;
}

const FAIXA = 44;
const FAIXA_COM_DETALHE = 64;
const TINTA = "#14231b";
const TINTA_2 = "#43544a";
const MARCA = "#ffe14d";

function caber(ctx: CanvasRenderingContext2D, texto: string, largura: number) {
  if (ctx.measureText(texto).width <= largura) return texto;
  let corte = texto;
  while (corte && ctx.measureText(`${corte}…`).width > largura)
    corte = corte.slice(0, -1);
  return `${corte.trimEnd()}…`;
}

const parteDe = (valor: number, total: number) =>
  `${((valor / total) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;

// Fora do componente: opções novas a cada desenho fazem o Chart.js atualizar
// de novo. Ele também não ouve eventos, porque quem ouve são os botões.
const OPCOES: ChartOptions<"bar"> = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  events: [],
  scales: {
    x: { display: false, beginAtZero: true },
    y: { display: false },
  },
};

/** Barras em ordem, uma cor só, com nome e valor escritos sobre cada uma. */
export function GraficoBarras({
  titulo,
  legenda,
  itens,
  total,
  ativo = null,
  fixado = null,
  onAtivo,
  onEscolher,
}: GraficoBarrasProps) {
  const id = useId();
  const grafico = useRef<ChartJS<"bar", number[], string> | null>(null);
  const ativoRef = useRef<number>(-1);
  const totalRef = useRef(total);
  const itensRef = useRef(itens);
  const faixa = itens.some((item) => item.detalhe) ? FAIXA_COM_DETALHE : FAIXA;

  useEffect(() => {
    ativoRef.current = itens.findIndex((item) => item.id === ativo);
    totalRef.current = total;
    itensRef.current = itens;
    grafico.current?.draw();
  }, [ativo, itens, total]);

  useEffect(() => {
    document.fonts.ready.then(() => grafico.current?.draw());
  }, []);

  const rotulos = useMemo<Plugin<"bar">>(
    () => ({
      id: "rotulos",
      beforeDatasetsDraw(chart) {
        const { ctx, chartArea, scales } = chart;
        const familia = getComputedStyle(chart.canvas).fontFamily;
        ctx.save();
        (chart.data.labels as string[]).forEach((nome, i) => {
          const y = scales.y.getPixelForValue(i);
          if (i === ativoRef.current) {
            ctx.fillStyle = MARCA;
            ctx.fillRect(chartArea.left, y - 23, chartArea.width, 19);
          }
          ctx.fillStyle = TINTA;
          ctx.textBaseline = "alphabetic";
          const quantia = chart.data.datasets[0].data[i] as number;
          const valor =
            i === ativoRef.current
              ? `${parteDe(quantia, totalRef.current)}   ${formatNumber(quantia)}`
              : formatNumber(quantia);
          ctx.font = `700 16px ${familia}`;
          ctx.textAlign = "right";
          ctx.fillText(valor, chartArea.right - 2, y - 9);
          const sobra = chartArea.width - ctx.measureText(valor).width - 20;
          ctx.font = `500 16px ${familia}`;
          ctx.textAlign = "left";
          ctx.fillText(caber(ctx, nome, sobra), chartArea.left + 2, y - 9);
          const detalhe = itensRef.current[i]?.detalhe;
          if (detalhe) {
            ctx.fillStyle = TINTA_2;
            ctx.font = `500 14px ${familia}`;
            ctx.fillText(detalhe, chartArea.left + 2, y + 20);
          }
        });
        ctx.restore();
      },
    }),
    [],
  );

  const dados = useMemo<ChartData<"bar", number[], string>>(
    () => ({
      labels: itens.map((item) => item.nome),
      datasets: [
        {
          data: itens.map((item) => item.valor),
          backgroundColor: TINTA,
          barThickness: 8,
          minBarLength: 2,
          borderRadius: 2,
        },
      ],
    }),
    [itens],
  );

  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="largo mb-3 text-2xl">
        {titulo}
      </h2>
      {legenda && (
        <p className="-mt-2 mb-3 text-[0.9375rem] text-tinta-2">{legenda}</p>
      )}
      <div className="relative" style={{ height: itens.length * faixa }}>
        <Bar
          ref={grafico}
          aria-hidden="true"
          options={OPCOES}
          plugins={[rotulos]}
          data={dados}
        />
        {/* Ponteiro, toque e teclado ficam nestes botões, um por barra. */}
        <ul className="absolute inset-0">
          {itens.map((item) => (
            <li key={item.id} style={{ height: faixa }}>
              <button
                type="button"
                className="block size-full"
                aria-pressed={item.id === fixado}
                aria-label={`${item.nome}, ${formatCurrency(item.valor)}, ${parteDe(item.valor, total)} dos gastos.${item.detalhe ? ` ${item.detalhe}.` : ""} Marcar no extrato`}
                onPointerEnter={(e) =>
                  e.pointerType === "mouse" && onAtivo(item.id)
                }
                onPointerLeave={() => onAtivo(null)}
                onFocus={(e) =>
                  e.currentTarget.matches(":focus-visible") && onAtivo(item.id)
                }
                onBlur={() => onAtivo(null)}
                onClick={() => onEscolher(item.id)}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
