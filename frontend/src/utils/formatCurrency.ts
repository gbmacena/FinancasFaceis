/*
 * Dinheiro é sempre inteiro, em centavos: na API, no estado e nas somas.
 * Só este arquivo converte, ao mostrar e ao ler o que a pessoa digitou.
 */

export const formatCurrency = (centavos: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(centavos / 100);

/** Só o número, para colunas em que "R$" já está no cabeçalho. */
export const formatNumber = (centavos: number) =>
  new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(centavos / 100);

/** "R$ 1.234,56" vira 123456. Os algarismos digitados já são os centavos. */
export const lerCentavos = (texto: string) => Number(texto.replace(/\D/g, ""));
