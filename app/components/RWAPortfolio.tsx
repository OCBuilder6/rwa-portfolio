'use client';

import { useAccount, useReadContracts } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { formatUnits } from 'viem';
import { useState, useEffect } from 'react';

// Real tokenized RWA token contracts on Ethereum mainnet
const RWA_TOKENS = [
  {
    name: 'Ondo OUSG',
    symbol: 'OUSG',
    description: 'US Short-Term Government Bond Fund',
    address: '0x1B19C19393e2d034D8Ff31ff34c81252FcBbee92' as `0x${string}`,
    decimals: 18,
    apy: '5.28%',
    issuer: 'Ondo Finance',
    color: 'from-blue-600 to-blue-800',
    accent: 'text-blue-400',
    border: 'border-blue-800',
    chain: 'Ethereum',
  },
  {
    name: 'Ondo USDY',
    symbol: 'USDY',
    description: 'US Dollar Yield Token',
    address: '0x96F6eF951840721AdBF46Ac996b59E0235CB985C' as `0x${string}`,
    decimals: 18,
    apy: '5.10%',
    issuer: 'Ondo Finance',
    color: 'from-emerald-600 to-emerald-800',
    accent: 'text-emerald-400',
    border: 'border-emerald-800',
    chain: 'Ethereum',
  },
  {
    name: 'Backed IB01',
    symbol: 'bIB01',
    description: 'Short-Term US Treasury Bond ETF',
    address: '0xCA30c93B02514f86d5C86a6e375E3A330B435Fb5' as `0x${string}`,
    decimals: 18,
    apy: '5.35%',
    issuer: 'Backed Finance',
    color: 'from-purple-600 to-purple-800',
    accent: 'text-purple-400',
    border: 'border-purple-800',
    chain: 'Ethereum',
  },
  {
    name: 'MatrixDock STBT',
    symbol: 'STBT',
    description: 'Short-term Treasury Bill Token',
    address: '0x530824DA86689C9C17CdC2871Ff29B058345b44a' as `0x${string}`,
    decimals: 18,
    apy: '5.18%',
    issuer: 'MatrixPort',
    color: 'from-amber-600 to-amber-800',
    accent: 'text-amber-400',
    border: 'border-amber-800',
    chain: 'Ethereum',
  },
];

const ERC20_ABI = [
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'totalSupply',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const;

function TokenCard({
  token,
  balance,
  totalSupply,
  isLoading,
}: {
  token: typeof RWA_TOKENS[0];
  balance: bigint | undefined;
  totalSupply: bigint | undefined;
  isLoading: boolean;
}) {
  const balanceFormatted = balance !== undefined
    ? parseFloat(formatUnits(balance, token.decimals)).toFixed(4)
    : null;

  const supplyFormatted = totalSupply !== undefined
    ? (parseFloat(formatUnits(totalSupply, token.decimals)) / 1_000_000).toFixed(2)
    : null;

  const hasBalance = balance !== undefined && balance > 0n;

  return (
    <div className={`relative rounded-xl border ${token.border} bg-gray-900/60 backdrop-blur-sm p-5 transition-all duration-300 hover:scale-[1.01] ${hasBalance ? 'glow-green ring-1 ring-green-500/30' : ''}`}>
      {hasBalance && (
        <div className="absolute top-3 right-3 bg-green-500/20 text-green-400 text-xs px-2 py-0.5 rounded-full border border-green-500/30 font-medium">
          ✓ Holding
        </div>
      )}

      <div className="flex items-start gap-3 mb-4">
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${token.color} flex items-center justify-center text-sm font-bold text-white shrink-0`}>
          {token.symbol.slice(0, 2)}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-white">{token.name}</h3>
            <span className={`text-xs px-1.5 py-0.5 rounded bg-gray-800 ${token.accent} font-mono`}>{token.symbol}</span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">{token.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-gray-800/60 rounded-lg p-2.5">
          <div className="text-xs text-gray-500 mb-1">APY</div>
          <div className={`text-sm font-semibold ${token.accent}`}>{token.apy}</div>
        </div>
        <div className="bg-gray-800/60 rounded-lg p-2.5">
          <div className="text-xs text-gray-500 mb-1">Chain</div>
          <div className="text-sm font-semibold text-gray-300">{token.chain}</div>
        </div>
        <div className="bg-gray-800/60 rounded-lg p-2.5">
          <div className="text-xs text-gray-500 mb-1">Supply (M)</div>
          <div className="text-sm font-semibold text-gray-300">
            {isLoading ? (
              <span className="animate-pulse">...</span>
            ) : supplyFormatted !== null ? (
              `${supplyFormatted}M`
            ) : '—'}
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800 pt-3">
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">Your on-chain balance</span>
          <span className={`text-sm font-mono font-semibold ${hasBalance ? 'text-green-400' : 'text-gray-500'}`}>
            {isLoading ? (
              <span className="animate-pulse text-gray-600">reading chain...</span>
            ) : balanceFormatted !== null ? (
              `${balanceFormatted} ${token.symbol}`
            ) : '—'}
          </span>
        </div>
        <div className="flex justify-between items-center mt-1">
          <span className="text-xs text-gray-500">Issuer</span>
          <span className="text-xs text-gray-400">{token.issuer}</span>
        </div>
      </div>
    </div>
  );
}

export default function RWAPortfolio() {
  const { address, isConnected } = useAccount();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  // Build contract reads: balanceOf for each token + totalSupply for each token
  const contracts = RWA_TOKENS.flatMap((token) => [
    {
      address: token.address,
      abi: ERC20_ABI,
      functionName: 'balanceOf' as const,
      args: [address ?? '0x0000000000000000000000000000000000000000'],
    },
    {
      address: token.address,
      abi: ERC20_ABI,
      functionName: 'totalSupply' as const,
    },
  ]);

  const { data, isLoading } = useReadContracts({
    contracts,
    query: { enabled: mounted },
  });

  const getTokenData = (index: number) => {
    const balanceResult = data?.[index * 2];
    const supplyResult = data?.[index * 2 + 1];
    return {
      balance: balanceResult?.status === 'success' ? (balanceResult.result as bigint) : undefined,
      totalSupply: supplyResult?.status === 'success' ? (supplyResult.result as bigint) : undefined,
    };
  };

  const totalHoldings = RWA_TOKENS.reduce((sum, token, i) => {
    const { balance } = getTokenData(i);
    if (balance && balance > 0n) {
      return sum + parseFloat(formatUnits(balance, token.decimals));
    }
    return sum;
  }, 0);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* News Banner */}
      <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/40 to-purple-900/40 border-b border-blue-800/30 px-4 py-2.5">
        <div className="max-w-4xl mx-auto flex items-center gap-2 text-sm">
          <span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded font-semibold shrink-0">🔥 BREAKING</span>
          <span className="text-blue-200">Nasdaq wins SEC approval to trade tokenized securities in pilot program · March 19, 2026</span>
        </div>
      </div>

      {/* Header */}
      <header className="border-b border-gray-800/50 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="text-2xl">🏛️</span>
              RWA Portfolio
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">On-chain tokenized real-world assets</p>
          </div>
          <ConnectButton />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Hero */}
        <div className="mb-8 rounded-2xl bg-gradient-to-br from-blue-950/60 to-indigo-950/60 border border-blue-800/30 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Tokenized Securities Are Here
              </h2>
              <p className="text-gray-300 text-sm max-w-xl leading-relaxed">
                The SEC just approved Nasdaq's pilot to trade tokenized real-world assets on-chain.
                Connect your wallet to see your holdings across the top tokenized Treasury protocols —
                live data read directly from Ethereum mainnet.
              </p>
            </div>
            {isConnected && (
              <div className="shrink-0 text-right">
                <div className="text-xs text-gray-500 mb-1">Total RWA Holdings</div>
                <div className="text-3xl font-bold text-green-400">
                  {totalHoldings > 0 ? `$${totalHoldings.toFixed(2)}` : '$0.00'}
                </div>
              </div>
            )}
          </div>

          {!isConnected && (
            <div className="mt-4 flex items-center gap-3 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
              <span className="text-2xl">👛</span>
              <div>
                <div className="text-sm font-semibold text-blue-300">Connect to see your portfolio</div>
                <div className="text-xs text-gray-400 mt-0.5">
                  Reads live on-chain balances from Ethereum mainnet — your keys, your data
                </div>
              </div>
            </div>
          )}
        </div>

        {/* How it works */}
        <div className="mb-6 grid grid-cols-3 gap-3 text-center">
          {[
            { icon: '🔗', label: 'Live on-chain reads', desc: 'Direct Ethereum RPC calls' },
            { icon: '🏛️', label: 'Real contracts', desc: 'Actual ERC-20 token addresses' },
            { icon: '🔒', label: 'Non-custodial', desc: 'Read-only, no signing needed' },
          ].map((item) => (
            <div key={item.label} className="bg-gray-900/60 rounded-xl border border-gray-800 p-3">
              <div className="text-xl mb-1">{item.icon}</div>
              <div className="text-xs font-semibold text-gray-300">{item.label}</div>
              <div className="text-xs text-gray-500 mt-0.5">{item.desc}</div>
            </div>
          ))}
        </div>

        {/* Token cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {RWA_TOKENS.map((token, i) => {
            const { balance, totalSupply } = getTokenData(i);
            return (
              <TokenCard
                key={token.address}
                token={token}
                balance={isConnected ? balance : undefined}
                totalSupply={totalSupply}
                isLoading={isConnected ? isLoading : false}
              />
            );
          })}
        </div>

        {/* Connected address display */}
        {isConnected && address && (
          <div className="mb-6 bg-gray-900/60 border border-gray-800 rounded-xl p-4 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse-slow"></div>
            <div>
              <div className="text-xs text-gray-500">Reading on-chain data for</div>
              <div className="text-sm font-mono text-gray-300">{address}</div>
            </div>
          </div>
        )}

        {/* Context section */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/40 p-5">
          <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
            <span>📰</span> Why tokenized RWAs matter right now
          </h3>
          <div className="space-y-2 text-sm text-gray-400 leading-relaxed">
            <p>
              Today, Nasdaq received SEC approval to trade <strong className="text-gray-200">tokenized securities</strong> in a landmark pilot program —
              the clearest regulatory signal yet that traditional finance assets will live on-chain.
            </p>
            <p>
              Protocols like <strong className="text-gray-200">Ondo Finance</strong> (OUSG, USDY), <strong className="text-gray-200">Backed Finance</strong> (bIB01),
              and <strong className="text-gray-200">MatrixPort</strong> (STBT) have already tokenized billions in US Treasuries.
              Total on-chain RWA TVL exceeded <strong className="text-gray-200">$12B</strong> as of March 2026.
            </p>
            <p>
              These tokens are real ERC-20 contracts on Ethereum. Connect your wallet above to see
              your actual on-chain holdings — data is read directly from the blockchain, not a database.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-800/50 px-4 py-4 mt-8">
        <div className="max-w-4xl mx-auto text-center text-xs text-gray-600">
          Built on March 19, 2026 · Reads live data from Ethereum mainnet · Not financial advice
        </div>
      </footer>
    </div>
  );
}
