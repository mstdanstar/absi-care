export type UserRole = "admin" | "user";
export type TransactionType = "income" | "expense";

export type Profile = {
  id: string;
  email: string;
  role: UserRole;
  created_at: string;
};

export type Transaction = {
  id: string;
  date: string;
  type: TransactionType;
  amount: number;
  category: string;
  note: string | null;
  created_by: string | null;
  created_at: string;
};
