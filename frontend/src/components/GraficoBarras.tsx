"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  type ChartOptions,
  type Plugin,
} from "chart.js";
import { formatCurrency, formatNumber } from "@/utils/formatCurrency";

ChartJS.register(BarController, BarElement, CategoryScale, LinearScale);

export interface ItemDoGrafico {
  id: string;
  nome: string;
  valor: number;
}

interface GraficoBarrasProps {
  titulo: string;
  itens: ItemDoGrafico[];
  total: number;
  ativo?: string | null;
  onAtivo?: (id: string | null) => void;
}

const FAIXA = 44;
const TINTA = "#14231b";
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

/** Barras em ordem, uma cor só, com nome e valor escritos sobre cada uma. */
export function GraficoBarras({
  titulo,
  itens,
  total,
  ativo = null,
  onAtivo,
}: GraficoBarrasProps) {
  const id = useId();
  const grafico = useRef<ChartJS<"bar", number[], string> | null>(null);
  const ativoRef = useRef<number>(-1);
  const totalRef = useRef(total);

  useEffect(() => {
    ativoRef.current = itens.findIndex((item) => item.id === ativo);
    totalRef.current = total;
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
        });
        ctx.restore();
      },
    }),
    [],
  );

  const opcoes: ChartOptions<"bar"> = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: { mode: "y", intersect: false },
    onHover: (_, elementos) =>
      onAtivo?.(elementos.length ? itens[elementos[0].index].id : null),
    scales: {
      x: { display: false, beginAtZero: true },
      y: { display: false },
    },
    plugins: {
      // Nome, valor e parte do total já estão escritos sobre a barra.
      tooltip: { enabled: false },
    },
  };

  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="largo mb-3 text-2xl">
        {titulo}
      </h2>
      <div
        className="relative"
        style={{ height: itens.length * FAIXA }}
        onMouseLeave={() => onAtivo?.(null)}
      >
        <Bar
          ref={grafico}
          aria-hidden="true"
          options={opcoes}
          plugins={[rotulos]}
          data={{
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
          }}
        />
      </div>
      <div className="sr-only">
        <table>
          <caption>{titulo}</caption>
          <tbody>
            {itens.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.nome}</th>
                <td>{formatCurrency(item.valor)}</td>
                <td>{parteDe(item.valor, total)} dos gastos</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
