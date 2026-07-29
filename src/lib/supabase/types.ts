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

export type Customer = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  photo_path: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
