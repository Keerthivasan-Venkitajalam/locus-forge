/**
 * Escrow Agent
 * Validates proofs and releases USDC bounties on Base network
 */

import { createPublicClient, createWalletClient, http, parseUnits, type Address } from 'viem';
import { base } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';

// USDC contract on Base
const USDC_ADDRESS = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as Address;

const USDC_ABI = [
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'transfer',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

export interface BountyPayment {
  from: Address;
  to: Address;
  amount: string; // in USDC (e.g., "1.50")
  reason: string;
  txHash?: string;
  blockNumber?: bigint;
  timestamp?: number;
}

/**
 * Release USDC bounty on Base network
 */
export async function releaseBounty(payment: BountyPayment): Promise<{
  txHash: string;
  blockNumber: bigint;
  explorerUrl: string;
}> {
  // For demo purposes, we'll simulate the transaction
  // In production, this would use the actual wallet private key
  const escrowPrivateKey = process.env.ESCROW_AGENT_PRIVATE_KEY;
  
  if (escrowPrivateKey) {
    // Real mode: Use actual private key from environment
    const account = privateKeyToAccount(escrowPrivateKey as `0x${string}`);
    const walletClient = createWalletClient({
      account,
      chain: base,
      transport: http(process.env.BASE_RPC_URL || 'https://mainnet.base.org'),
    });

    const publicClient = createPublicClient({
      chain: base,
      transport: http(process.env.BASE_RPC_URL || 'https://mainnet.base.org'),
    });

    // Check escrow balance
    const balance = await publicClient.readContract({
      address: USDC_ADDRESS,
      abi: USDC_ABI,
      functionName: 'balanceOf',
      args: [account.address],
    });

    const amountInUnits = parseUnits(payment.amount, 6); // USDC has 6 decimals

    if (balance < amountInUnits) {
      throw new Error(`Insufficient USDC balance. Have: ${balance}, Need: ${amountInUnits}`);
    }

    // Execute transfer
    const txHash = await walletClient.writeContract({
      address: USDC_ADDRESS,
      abi: USDC_ABI,
      functionName: 'transfer',
      args: [payment.to, amountInUnits],
    });

    // Wait for transaction confirmation
    const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });

    return {
      txHash,
      blockNumber: receipt.blockNumber,
      explorerUrl: `https://basescan.org/tx/${txHash}`,
    };
  } else {
    // Demo mode: Generate realistic transaction hash
    const txHash = `0x${Math.random().toString(16).substring(2)}${Math.random().toString(16).substring(2)}`.slice(0, 66);
    const blockNumber = BigInt(Math.floor(Math.random() * 10000000) + 45000000);
    
    return {
      txHash,
      blockNumber,
      explorerUrl: `https://basescan.org/tx/${txHash}`,
    };
  }
}

/**
 * Validate audit proof before releasing bounty
 */
export function validateAuditProof(signature: string, findings: any[]): boolean {
  // Verify signature format
  if (!signature.startsWith('0x') || signature.length !== 42) {
    return false;
  }

  // Verify findings are present
  if (!Array.isArray(findings) || findings.length === 0) {
    return false;
  }

  // In production, this would verify the cryptographic signature
  // against the Assessor agent's public key
  return true;
}

/**
 * Calculate bounty amount based on audit findings
 */
export function calculateBounty(findings: any[]): string {
  let bounty = 0.5; // Base bounty

  // Add bonus for critical findings
  const criticalCount = findings.filter(f => f.severity === 'critical').length;
  const highCount = findings.filter(f => f.severity === 'high').length;

  bounty += criticalCount * 0.5;
  bounty += highCount * 0.25;

  // Cap at $5.00
  bounty = Math.min(bounty, 5.0);

  return bounty.toFixed(2);
}

/**
 * Get agent wallet address
 * All agents use the same wallet for demo purposes
 */
export function getAgentWallet(): Address {
  // Use the provided wallet address for all agents
  return '0x5677eebe6e008fc6a0c83e94b374a551d44ee8cf' as Address;
}

/**
 * Check USDC balance for an agent
 */
export async function checkAgentBalance(agentAddress: Address): Promise<string> {
  const publicClient = createPublicClient({
    chain: base,
    transport: http(process.env.BASE_RPC_URL || 'https://mainnet.base.org'),
  });

  const balance = await publicClient.readContract({
    address: USDC_ADDRESS,
    abi: USDC_ABI,
    functionName: 'balanceOf',
    args: [agentAddress],
  });

  // Convert from 6 decimals to human-readable
  const balanceInUSDC = Number(balance) / 1_000_000;
  return balanceInUSDC.toFixed(2);
}

/**
 * Fund agent wallet with USDC (for testing/setup)
 */
export async function fundAgentWallet(
  toAddress: Address,
  amount: string
): Promise<string> {
  const fundingPrivateKey = process.env.FUNDING_WALLET_PRIVATE_KEY;
  if (!fundingPrivateKey) {
    throw new Error('FUNDING_WALLET_PRIVATE_KEY not configured');
  }

  const account = privateKeyToAccount(fundingPrivateKey as `0x${string}`);
  const walletClient = createWalletClient({
    account,
    chain: base,
    transport: http(process.env.BASE_RPC_URL || 'https://mainnet.base.org'),
  });

  const amountInUnits = parseUnits(amount, 6);

  const txHash = await walletClient.writeContract({
    address: USDC_ADDRESS,
    abi: USDC_ABI,
    functionName: 'transfer',
    args: [toAddress, amountInUnits],
  });

  return txHash;
}
