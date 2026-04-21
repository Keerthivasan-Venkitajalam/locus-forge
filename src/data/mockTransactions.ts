export type TxKind = "deployment" | "scan" | "bounty" | "infra" | "refund" | "stake";
export type TxStatus = "confirmed" | "pending" | "failed";

export interface MockTransaction {
  id: number;
  from: string;
  to: string;
  amount: number;
  currency: "USDC" | "ETH";
  hash: string;
  fullHash: string;
  timestamp: string;
  date: string;
  status: TxStatus;
  kind: TxKind;
  block?: number;
  gasUsed?: number;
}

export const MOCK_TRANSACTIONS: MockTransaction[] = [];
