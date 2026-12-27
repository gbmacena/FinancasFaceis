export interface User {
  uuid: string;
  name: string;
  incomeInCents: number;
  expensesInCents: number;
  balanceInCents: number;
}

export interface Expense {
  uuid: string;
  type?: string;
  title: string;
  valueInCents: number;
  isRecurring?: boolean;
  installments?: number;
  /** Vem nula quando o gasto foi gravado sem categoria. */
  category: {
    name: string;
  } | null;
  date: string;
  endDate?: string;
}

export interface Entry {
  uuid: string;
  valueInCents: number;
  date: string;
}

export enum CategoryType {
  Alimentação = "Alimentação",
  Transporte = "Transporte",
  Entretenimento = "Entretenimento",
  Outros = "Outros",
  Saúde = "Saúde",
  Educação = "Educação",
  Compras = "Compras",
  Viagem = "Viagem",
  Investimentos = "Investimentos",
  Dívidas = "Dívidas",
}

export interface Category {
  id: number;
  name: string;
}
