import { randHash, shortHash } from "@/utils/formatTxHash";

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

const mk = (
  id: number,
  from: string,
  to: string,
  amount: number,
  kind: TxKind,
  minsAgo: number,
  status: TxStatus = "confirmed"
): MockTransaction => {
  const fh = randHash();
  const d = new Date(Date.now() - minsAgo * 60000);
  return {
    id,
    from,
    to,
    amount,
    currency: "USDC",
    hash: shortHash(fh),
    fullHash: fh,
    timestamp: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
    date: d.toISOString(),
    status,
    kind,
    block: Math.floor(18_490_000 + Math.random() * 5000),
    gasUsed: Math.floor(21000 + Math.random() * 50000),
  };
};

export const MOCK_TRANSACTIONS: MockTransaction[] = [
  mk(1,  "Escrow Agent",    "Assessor Agent",        2.00, "bounty",     2),
  mk(2,  "Escrow Agent",    "Architect Agent",       2.00, "bounty",     2),
  mk(3,  "User Wallet",     "Architect Agent",      50.00, "deployment", 7),
  mk(4,  "Architect Agent", "Infra Provider",        1.40, "infra",     12),
  mk(5,  "Architect Agent", "Infra Provider",        0.85, "infra",     14),
  mk(6,  "Assessor Agent",  "Infra Provider",        0.30, "scan",      15),
  mk(7,  "Escrow Agent",    "Assessor Agent",        2.00, "bounty",    24),
  mk(8,  "Escrow Agent",    "Architect Agent",       2.00, "bounty",    24),
  mk(9,  "User Wallet",     "Architect Agent",      50.00, "deployment",30),
  mk(10, "Architect Agent", "Infra Provider",        1.20, "infra",     35),
  mk(11, "Assessor Agent",  "Infra Provider",        0.40, "scan",      36),
  mk(12, "Escrow Agent",    "Assessor Agent",        2.00, "bounty",    45),
  mk(13, "Escrow Agent",    "Architect Agent",       2.00, "bounty",    45),
  mk(14, "User Wallet",     "Escrow Agent",         75.00, "stake",     60),
  mk(15, "Architect Agent", "Infra Provider",        2.10, "infra",     90),
  mk(16, "Assessor Agent",  "Infra Provider",        0.30, "scan",      91),
  mk(17, "Escrow Agent",    "Assessor Agent",        3.00, "bounty",   120),
  mk(18, "Escrow Agent",    "Architect Agent",       3.00, "bounty",   120),
  mk(19, "User Wallet",     "Architect Agent",      80.00, "deployment",180),
  mk(20, "Architect Agent", "Infra Provider",        1.80, "infra",    185),
  mk(21, "Escrow Agent",    "User Wallet",           5.00, "refund",   240),
  mk(22, "User Wallet",     "Architect Agent",      50.00, "deployment",300, "pending"),
  mk(23, "Architect Agent", "Infra Provider",        0.90, "infra",    305, "pending"),
  mk(24, "Escrow Agent",    "Assessor Agent",        1.50, "bounty",   360, "failed"),
];
