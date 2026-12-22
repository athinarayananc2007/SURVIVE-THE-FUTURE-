import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, PiggyBank, TrendingUp, Wallet } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { formatCredits } from '../utils/format';

export const FinancePage: React.FC = () => {
  const { game, saveToVault, withdrawFromVault } = useGame();
  const [amount, setAmount] = useState('250');

  if (!game) return null;

  const netWorth = game.funds + game.savings - game.debt;
  const finSkillLv = game.skills.financial_literacy?.level ?? 0;
  const yieldRate = ((0.04 + finSkillLv * 0.025 + (game.world.era === 'stable' ? 0.015 : 0)) * 100).toFixed(1);
  const numericAmount = Math.max(0, Math.round(Number(amount) || 0));

  // Simple crisp SVG sparkline for net worth history
  const points = game.netWorthHistory;
  const maxVal = Math.max(1000, ...points.map((p) => p.netWorth));
  const minVal = Math.min(0, ...points.map((p) => p.netWorth));
  const range = Math.max(1, maxVal - minVal);
  const chartW = 560;
  const chartH = 140;
  const coords = points.map((p, i) => {
    const x = points.length === 1 ? chartW / 2 : (i / (points.length - 1)) * (chartW - 24) + 12;
    const y = chartH - 14 - ((p.netWorth - minVal) / range) * (chartH - 28);
    return { x, y, ...p };
  });
  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <div className="space-y-6">
      <div>
        <p className="label-caps text-amber-300">Financial Management</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
          Treasury & Savings
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Track cashflow in game credits (₡), compound reserves, and review every transaction.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="panel p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="label-caps text-[10px]">Active Balance</span>
            <Wallet className="h-4 w-4 text-amber-400" />
          </div>
          <p className="num mt-2 text-2xl font-semibold text-white">
            {formatCredits(game.funds)}
          </p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="label-caps text-[10px]">Savings Vault</span>
            <PiggyBank className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="num mt-2 text-2xl font-semibold text-emerald-300">
            {formatCredits(game.savings)}
          </p>
          <p className="num mt-0.5 text-[11px] text-slate-400">Yield: {yieldRate}% / cycle</p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="label-caps text-[10px]">Net Worth</span>
            <TrendingUp className="h-4 w-4 text-brand-blue" />
          </div>
          <p className="num mt-2 text-2xl font-semibold text-blue-300">
            {formatCredits(netWorth)}
          </p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="label-caps text-[10px]">Lifetime Flow</span>
          </div>
          <p className="num mt-2 text-sm font-semibold text-emerald-300">
            +{formatCredits(game.totalIncome)}
          </p>
          <p className="num mt-0.5 text-sm font-semibold text-rose-300">
            -{formatCredits(game.totalExpenses)}
          </p>
        </div>
      </div>

      {/* Vault Transfer + Net Worth Chart */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.45fr]">
        <section className="panel space-y-4 p-5">
          <div>
            <p className="label-caps">Savings Vault Transfer</p>
            <p className="mt-1 text-xs text-slate-400">
              Vault reserves earn compounding interest every decision cycle. Upgrading Financial
              Literacy increases your yield.
            </p>
          </div>

          <input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="num w-full rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-sm text-white outline-none focus:border-brand-blue"
            placeholder="Amount in credits"
          />

          <div className="flex flex-wrap gap-2">
            {[100, 250, 500, 1000].map((preset) => (
              <button
                key={preset}
                onClick={() => setAmount(String(preset))}
                className="num rounded-md border border-line-subtle bg-surface px-2.5 py-1 text-xs text-slate-300 hover:border-line-strong"
              >
                {formatCredits(preset)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={() => saveToVault(numericAmount)}
              disabled={numericAmount <= 0 || numericAmount > game.funds}
              className="btn-primary text-xs"
            >
              Deposit to Vault
            </button>
            <button
              onClick={() => withdrawFromVault(numericAmount)}
              disabled={numericAmount <= 0 || numericAmount > game.savings}
              className="btn-secondary text-xs"
            >
              Withdraw
            </button>
          </div>
        </section>

        <section className="panel flex flex-col justify-between p-5">
          <div className="flex items-center justify-between">
            <p className="label-caps">Net Worth Trajectory</p>
            <span className="num text-xs text-slate-400">{points.length} snapshots</span>
          </div>
          <div className="mt-3 overflow-hidden rounded-lg border border-line-subtle bg-surface p-2">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="h-36 w-full" aria-label="Net worth chart">
              <line
                x1="12"
                y1={chartH - 14}
                x2={chartW - 12}
                y2={chartH - 14}
                stroke="rgba(148,163,184,0.16)"
                strokeWidth="1"
              />
              {coords.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#4F8EF7"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={polyline}
                />
              )}
              {coords.map((c, idx) => (
                <circle key={idx} cx={c.x} cy={c.y} r="3" fill="#38BDF8" />
              ))}
            </svg>
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-slate-500">
            <span className="num">Age {points[0]?.age ?? 6}</span>
            <span className="num">Age {points[points.length - 1]?.age ?? Math.floor(game.age)}</span>
          </div>
        </section>
      </div>

      {/* Transaction History */}
      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-line-subtle px-5 py-4">
          <p className="label-caps">Transaction Ledger</p>
          <span className="num text-xs text-slate-400">{game.transactions.length} entries</span>
        </div>
        <div className="max-h-96 overflow-y-auto divide-y divide-line-subtle">
          {game.transactions.map((tx) => {
            const inflow = tx.amount >= 0;
            return (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-4 px-5 py-3 text-xs"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                      inflow ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}
                  >
                    {inflow ? (
                      <ArrowDownLeft className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-100">{tx.label}</p>
                    <p className="num text-[10px] text-slate-500">
                      {tx.year} · Age {tx.age} · {tx.type}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className={`num font-semibold ${inflow ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {formatCredits(tx.amount, true)}
                  </p>
                  <p className="num text-[10px] text-slate-500">
                    Bal {formatCredits(tx.balanceAfter)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
