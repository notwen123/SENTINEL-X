import { NextResponse } from 'next/server';
import { ethers } from 'ethers';
import deployed from '../../../../../../deployed.json';

const VAULT_ABI = [
  'function getBalance(uint256 agentId) external view returns (uint256)',
  'function totalVaultBalance() external view returns (uint256)',
  'function unallocatedBalance() external view returns (uint256)',
  'event Deposited(address indexed from, uint256 amount)',
  'event CapitalAllocated(uint256 indexed agentId, uint256 amount)',
  'event CapitalReleased(uint256 indexed agentId, uint256 amount)',
  'event Withdrawn(address indexed to, uint256 amount)',
];

type VaultEvent = {
  type: string;
  amount: string;
  actor: string;
  blockNumber: number;
  txHash: string;
};

export async function GET() {
  try {
    const rpcUrl = process.env.SEPOLIA_RPC_URL;
    const vaultAddress = process.env.HACKATHON_VAULT_ADDRESS || deployed.HackathonVault;
    const agentId = process.env.AGENT_ID ? BigInt(process.env.AGENT_ID) : null;
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const contract = new ethers.Contract(vaultAddress, VAULT_ABI, provider);

    const [totalVaultBalance, unallocatedBalance, allocatedCapital, latestBlock] = await Promise.all([
      contract.totalVaultBalance(),
      contract.unallocatedBalance(),
      agentId ? contract.getBalance(agentId) : Promise.resolve(BigInt(0)),
      provider.getBlockNumber(),
    ]);

    const fromBlock = BigInt(process.env.VAULT_FROM_BLOCK || Math.max(0, latestBlock - 5000));
    const iface = new ethers.Interface(VAULT_ABI);
    const logs = await provider.getLogs({
      address: vaultAddress,
      fromBlock: Number(fromBlock),
      toBlock: latestBlock,
    });

    const events: VaultEvent[] = logs.flatMap((log) => {
      try {
        const parsed = iface.parseLog(log);
        if (!parsed) return [];
        const amount = parsed.args.amount?.toString?.() || '0';
        const actor = parsed.args.from || parsed.args.to || parsed.args.agentId?.toString?.() || 'n/a';
        return [{
          type: parsed.name,
          amount,
          actor,
          blockNumber: log.blockNumber ?? 0,
          txHash: log.transactionHash,
        }];
      } catch {
        return [];
      }
    }).slice(-10).reverse();

    return NextResponse.json({
      vaultAddress,
      totalVaultBalance: totalVaultBalance.toString(),
      unallocatedBalance: unallocatedBalance.toString(),
      allocatedCapital: allocatedCapital.toString(),
      agentId: agentId ? agentId.toString() : null,
      events,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Unable to load live vault data',
        detail: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 503 }
    );
  }
}
