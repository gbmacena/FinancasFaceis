export interface typeError extends Error {
  statusCode?: number;
}

export interface RegisterParams {
  name: string;
  email: string;
  password: string;
}

export interface LoginParams {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  user: {
    uuid: string;
    name: string;
  };
  accessToken: string;
}

export interface RegisterResponse {
  message: string;
}

export interface UpdateUserData {
  name?: string;
  email?: string;
}

export interface DashboardFilters {
  month?: string;
  category?: string;
  title?: string;
}

export interface ExpenseListItem {
  uuid: string;
  title: string;
  valueInCents: number;
  category: {
    name: string;
  };
  date: Date;
}

export interface EntryListItem {
  uuid: string;
  valueInCents: number;
  date: Date;
}

export interface DashboardResponse {
  user: {
    name: string;
    balanceInCents: number;
    incomeInCents: number;
    expensesInCents: number;
  };
  entries: EntryListItem[];
  expenses: ExpenseListItem[];
}

export interface CreateExpenseData {
  title: string;
  valueInCents: number;
  date: string;
  categoryId?: number;
  installments?: number;
  isRecurring?: boolean;
  endDate?: string;
}

export interface CreateExpenseResponse {
  message?: string;
  balanceInCents?: number;
}

export interface EntryData {
  valueInCents: number;
  date: string;
}

export interface UpdateExpenseData {
  title?: string;
  valueInCents?: number;
  date?: string;
  categoryId?: number;
}
