import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    chainId: Number(process.env.NEXT_PUBLIC_CHAIN_ID || process.env.CHAIN_ID || 11155111),
    agentRegistryAddress: process.env.AGENT_REGISTRY_ADDRESS || '',
    hackathonVaultAddress: process.env.HACKATHON_VAULT_ADDRESS || '',
    riskRouterAddress: process.env.RISK_ROUTER_ADDRESS || '',
    validationRegistryAddress: process.env.VALIDATION_REGISTRY_ADDRESS || '',
    reputationRegistryAddress: process.env.REPUTATION_REGISTRY_ADDRESS || '',
    alphaAgentId: process.env.AGENT_ID || '',
    omegaAgentId: process.env.OMEGA_AGENT_ID || '',
  });
}
