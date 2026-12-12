'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { MAX_PER_MERCHANT, MILESTONES, ONBOARDING_PAYOUT, WINDOW_DAYS, inr } from './content';

/** The worked example from the proposal: 10 go live, 4 cross 500, 2 cross 1,000, 1 crosses 1,600. */
const EXAMPLE = [10, 4, 2, 1];
const MAX_MERCHANTS = 50;

const ROWS = [
  { label: 'Merchants that go live', payout: ONBOARDING_PAYOUT },
  ...MILESTONES.map((m) => ({
    label: `…of them cross ${m.orders.toLocaleString('en-IN')} delivered orders`,
    payout: m.payout,
  })),
];

/**
 * Each tier can never exceed the one above it: a merchant has to be live before
 * it can cross 500 orders, and cross 500 before it can cross 1,000.
 */
function applyChange(counts: number[], index: number, next: number): number[] {
  const ceiling = index === 0 ? MAX_MERCHANTS : counts[index - 1];
  const updated = [...counts];
  updated[index] = Math.min(Math.max(next, 0), ceiling);
  for (let i = index + 1; i < updated.length; i++) {
    updated[i] = Math.min(updated[i], updated[i - 1]);
  }
  return updated;
}

const stepButton =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/70 transition-all hover:border-[#183EEB]/60 hover:bg-[#183EEB]/20 hover:text-white active:scale-90 disabled:pointer-events-none disabled:opacity-25';

export default function EarningsCalculator() {
  const [counts, setCounts] = useState<number[]>(EXAMPLE);
  const total = counts.reduce((sum, n, i) => sum + n * ROWS[i].payout, 0);
  const isExample = counts.every((n, i) => n === EXAMPLE[i]);

  return (
    <div className="relative w-full min-w-0">
      <div className="pointer-events-none absolute -inset-4 rounded-full bg-[#183EEB]/15 blur-[70px]" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0a0b11]/95 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.6)] backdrop-blur-xl sm:p-7">
        <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#4c8dff] to-transparent" />

        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold tracking-tight text-white">Estimate your earnings</h2>
          <button
            type="button"
            onClick={() => setCounts(EXAMPLE)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all ${
              isExample
                ? 'border-[#183EEB]/50 bg-[#183EEB]/15 text-[#8aa6ff]'
                : 'border-white/10 text-white/50 hover:border-white/30 hover:text-white'
            }`}
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            10-brand example
          </button>
        </div>

        <div className="space-y-4">
          {ROWS.map((row, i) => {
            const id = `calc-${i}`;
            const ceiling = i === 0 ? MAX_MERCHANTS : counts[i - 1];
            return (
              <div key={id}>
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <label htmlFor={id} className="text-xs font-medium text-white/70">
                    {row.label}
                  </label>
                  <span className="shrink-0 text-[11px] font-semibold text-white/35">× {inr(row.payout)}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    className={stepButton}
                    disabled={counts[i] <= 0}
                    onClick={() => setCounts((c) => applyChange(c, i, c[i] - 1))}
                    aria-label={`Decrease: ${row.label}`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    id={id}
                    type="range"
                    min={0}
                    max={MAX_MERCHANTS}
                    value={counts[i]}
                    onChange={(e) => setCounts((c) => applyChange(c, i, Number(e.target.value)))}
                    className="h-9 min-w-0 flex-1 cursor-pointer accent-[#2f6bff]"
                  />
                  <button
                    type="button"
                    className={stepButton}
                    disabled={counts[i] >= ceiling}
                    onClick={() => setCounts((c) => applyChange(c, i, c[i] + 1))}
                    aria-label={`Increase: ${row.label}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <output htmlFor={id} className="w-7 shrink-0 text-right text-sm font-bold tabular-nums text-white">
                    {counts[i]}
                  </output>
                </div>
              </div>
            );
          })}
        </div>

        <div
          className="mt-6 rounded-2xl border border-[#4c8dff]/30 px-5 py-4"
          style={{ background: 'linear-gradient(135deg, #183EEB 0%, #3b82f6 100%)' }}
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/70">
            Your earnings in {WINDOW_DAYS} days
          </p>
          <motion.p
            key={total}
            initial={{ opacity: 0.4, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            aria-live="polite"
            className="mt-1 text-4xl font-bold tabular-nums tracking-tight text-white sm:text-5xl"
          >
            {inr(total)}
          </motion.p>
        </div>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-white/35">
          Estimate only. Up to {inr(MAX_PER_MERCHANT)} per merchant, on delivered orders. Final terms are set out in the
          partner agreement.
        </p>
      </div>
    </div>
  );
}
