/** Divide em parcelas de centavos inteiros. A sobra vai para as primeiras: 100,00 em 3 = 33,34 + 33,33 + 33,33. */
export const splitInstallments = (totalInCents: number, count: number): number[] => {
  const base = Math.floor(totalInCents / count);
  const remainder = totalInCents % count;
  return Array.from({ length: count }, (_, i) => (i < remainder ? base + 1 : base));
};
