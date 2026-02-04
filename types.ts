
export enum TransactionType {
  ORDER = 'ORDER',
  DEPOSIT = 'DEPOSIT',
  FLEXY = 'FLEXY',
  UNKNOWN = 'UNKNOWN'
}

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  balanceBefore: number;
  amount: number;
  balanceAfter: number;
  note: string;
  profit?: number; // Calculated profit based on percentage
}

export interface DashboardSummary {
  totalDeposits: number;
  totalOrders: number;
  totalFlexy: number;
  currentBalance: number;
  transactionCount: number;
  totalProfit: number; // New field for total profit
}
