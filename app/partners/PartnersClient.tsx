'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  ChevronDown,
  Code2,
  Laptop,
  Megaphone,
  Network,
  Star,
  X,
  type LucideIcon,
} from 'lucide-react';
import { getPath } from '@/lib/paths';
import FooterSection from '@/components/FooterSection';
import ApplicationForm from './ApplicationForm';
import EarningsCalculator from './EarningsCalculator';
import {
  BRAND_OFFERS,
  FAQS,
  GOOD_FIT,
  MAX_PER_MERCHANT,
  MILESTONES,
  NOT_FIT,
  ONBOARDING_PAYOUT,
  PARTNER_TYPES,
  STEPS,
  WHY_EVOC,
  WINDOW_DAYS,
  inr,
} from './content';

const EASE = [0.16, 1, 0.3, 1] as const;

const TYPE_ICONS: Record<(typeof PARTNER_TYPES)[number]['id'], LucideIcon> = {
  agency: Megaphone,
  freelancer: Laptop,
  ca: Briefcase,
  creator: Star,
  network: Network,
  tech: Code2,
};

const LADDER = [
  {
    stage: 'Onboarding',
    trigger: 'Merchant store is live',
    payout: ONBOARDING_PAYOUT,
    height: 'lg:h-[240px]',
    tone: 'border-white/10 bg-white/[0.03]',
  },
  ...MILESTONES.map((m, i) => ({
    stage: `Milestone ${i + 1}`,
    trigger: `${m.orders.toLocaleString('en-IN')} delivered orders`,
    payout: m.payout,
    height: ['lg:h-[292px]', 'lg:h-[344px]', 'lg:h-[396px]'][i],
    tone: [
      'border-[#183EEB]/25 bg-[#183EEB]/10',
      'border-[#183EEB]/45 bg-[#183EEB]/25',
      'border-[#4c8dff]/60 bg-gradient-to-b from-[#2f6bff] to-[#183EEB] shadow-[0_20px_70px_rgba(24,62,235,0.35)]',
    ][i],
  })),
];

/* ─────────────────────────────  Small building blocks  ───────────────────────────── */

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Blue serif-italic accent used across the EVOC site headings. */
function Accent({ children }: { children: React.ReactNode }) {
  return <em className="pr-1 font-serif italic text-[#4c8dff]">{children}</em>;
}

function Heading({
  eyebrow,
  children,
  intro,
}: {
  eyebrow: string;
  children: React.ReactNode;
  intro?: string;
}) {
  return (
    <Reveal>
      <p className="mb-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.3em] text-[#4c8dff]">
        <span className="h-px w-8 bg-[#183EEB]" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="text-3xl font-bold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">{children}</h2>
      {intro && <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/55 sm:text-base">{intro}</p>}
    </Reveal>
  );
}

function FaqItem({ q, a, id }: { q: string; a: string; id: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/10">
      <h3>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-button`}
          className="group flex w-full items-center justify-between gap-4 py-5 text-left"
        >
          <span className="text-sm font-semibold text-white/90 transition-colors group-hover:text-[#8aa6ff] sm:text-base">
            {q}
          </span>
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
              open ? 'rotate-180 border-[#183EEB] bg-[#183EEB]' : 'border-white/15'
            }`}
          >
            <ChevronDown className="h-4 w-4" />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-button`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="pb-5 pr-10 text-sm leading-relaxed text-white/55">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─────────────────────────────  Page  ───────────────────────────── */

export default function PartnersClient() {
  const reduce = useReducedMotion();
  const applyRef = useRef<HTMLElement>(null);
  const [activeType, setActiveType] = useState(0);
  const [businessType, setBusinessType] = useState('');
  const [showMobileCta, setShowMobileCta] = useState(false);

  // Mobile "Become a partner" bar: visible after the hero, hidden once the form is reached.
  useEffect(() => {
    const onScroll = () => {
      const formTop = applyRef.current?.getBoundingClientRect().top ?? Infinity;
      setShowMobileCta(window.scrollY > 560 && formTop > window.innerHeight);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => (e?: React.MouseEvent) => {
    e?.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  const active = PARTNER_TYPES[activeType];
  const ActiveIcon = TYPE_ICONS[active.id];

  return (
    <main
      className="relative min-h-screen bg-[#030303] font-sans text-white selection:bg-blue-600/30"
      style={{ overflowX: 'clip' }}
    >
      {/* ───────────── HERO: copy + live earnings calculator ───────────── */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -right-40 -top-40 h-[640px] w-[640px] rounded-full bg-[#183EEB]/20 blur-[140px]" />
          <div className="absolute -bottom-60 -left-40 h-[500px] w-[500px] rounded-full bg-[#183EEB]/10 blur-[130px]" />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(rgba(59,130,246,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.06) 1px, transparent 1px)',
              backgroundSize: '60px 60px',
              maskImage: 'radial-gradient(ellipse at 30% 20%, black, transparent 75%)',
              WebkitMaskImage: 'radial-gradient(ellipse at 30% 20%, black, transparent 75%)',
            }}
          />
          {/* EVOC mark flourish, as on the home hero */}
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative, same treatment as Hero */}
          <img
            src={getPath('/logo.png')}
            alt=""
            className="absolute -right-24 top-10 w-[380px] rotate-12 opacity-[0.07] grayscale brightness-[3] lg:w-[620px]"
          />
        </div>

        {/* Header: back link + in-page links */}
        <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 pt-7 sm:px-8">
          <Link
            href="/"
            className="group flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/40 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            Home
          </Link>
          <nav aria-label="Partner page sections" className="flex items-center gap-1 sm:gap-2">
            {[
              ['earnings', 'Earnings'],
              ['how-it-works', 'How it works'],
              ['faqs', 'FAQs'],
            ].map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={scrollTo(id)}
                className="hidden rounded-full px-3 py-1.5 text-[13px] font-medium text-white/55 transition-all hover:bg-white/5 hover:text-white sm:block"
              >
                {label}
              </a>
            ))}
            <a
              href="#apply"
              onClick={scrollTo('apply')}
              className="rounded-full border border-white/20 bg-white/[0.04] px-4 py-1.5 text-[13px] font-bold text-white transition-all hover:border-[#4c8dff] hover:bg-[#183EEB]"
            >
              Apply
            </a>
          </nav>
        </header>

        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 pb-16 pt-12 sm:px-8 md:pb-24 md:pt-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#183EEB]/40 bg-[#183EEB]/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8aa6ff]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4c8dff]" aria-hidden="true" />
              EVOC Labs Partner Program
            </p>
            <h1 className="text-[clamp(40px,6.4vw,74px)] font-bold leading-[1.04] tracking-tighter">
              Grow Together.
              <span className="block font-serif font-normal italic tracking-tight text-[#4c8dff]">Earn Together.</span>
            </h1>
            <p className="mt-6 text-lg font-semibold text-white sm:text-xl">
              Turn your network into a revenue opportunity.
            </p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/55 sm:text-base">
              Refer businesses that want to launch or scale their D2C brand. EVOC handles the technology, operations and
              execution. You focus on relationships, and earn as your merchants grow.
            </p>

            <ul className="mt-6 flex flex-wrap gap-2">
              {['Free to join', 'No demos or selling tech yourself', 'Earnings on every merchant'].map((t) => (
                <li
                  key={t}
                  className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-2 pr-3.5 text-xs font-medium text-white/80 transition-all hover:-translate-y-0.5 hover:border-[#183EEB]/50"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500">
                    <Check className="h-2.5 w-2.5 text-black" strokeWidth={4} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <motion.a
                href="#apply"
                onClick={scrollTo('apply')}
                whileHover={{ scale: 1.04, boxShadow: '0 0 35px rgba(24,62,235,0.55)' }}
                whileTap={{ scale: 0.97 }}
                className="group flex items-center justify-center gap-2 rounded-full border border-white/20 px-8 py-3.5 text-[15px] font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #183EEB 0%, #3b82f6 100%)' }}
              >
                Become a Partner
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </motion.a>
              <p className="text-center text-xs leading-relaxed text-white/40 sm:max-w-[220px] sm:text-left">
                A partnership built for agencies, freelancers and business networks.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
            className="min-w-0"
          >
            <EarningsCalculator />
          </motion.div>
        </div>
      </section>

      {/* ───────────── OPPORTUNITY ───────────── */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <Heading
            eyebrow="The opportunity"
            intro="Thousands of manufacturers, traders and small brands want their own online store but don't have the tech, marketing or logistics to make it work. EVOC Labs gives them a complete D2C stack. The Partner Program pays you for introducing the right businesses, and keeps rewarding you as they start selling."
          >
            You have the network. <Accent>We have the infrastructure.</Accent>
          </Heading>

          <Reveal delay={0.1}>
            <dl className="divide-y divide-white/10 border-y border-white/10">
              {[
                { value: '₹0', label: 'Joining fee', sub: 'Free partner registration' },
                { value: inr(MAX_PER_MERCHANT), label: 'Max earning / merchant', sub: 'Onboarding + milestones' },
                { value: `${WINDOW_DAYS} days`, label: 'Milestone window', sub: 'From merchant go-live' },
              ].map((s) => (
                <div key={s.label} className="group flex items-center justify-between gap-4 py-6 sm:py-7">
                  <dt>
                    <span className="block text-sm font-semibold text-white">{s.label}</span>
                    <span className="mt-1 block text-xs text-white/40">{s.sub}</span>
                  </dt>
                  <dd className="whitespace-nowrap font-serif text-4xl italic text-white transition-colors duration-300 group-hover:text-[#4c8dff] sm:text-6xl">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ───────────── WHO CAN PARTNER: selector + detail ───────────── */}
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 md:pb-28">
        <Heading eyebrow="Who can partner">
          If you have a network, <Accent>there&apos;s a place for you.</Accent>
        </Heading>

        <Reveal className="mt-10 grid grid-cols-1 gap-4 md:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
          <div className="grid grid-cols-2 gap-2 lg:flex lg:flex-col" role="group" aria-label="Partner types">
            {PARTNER_TYPES.map((p, i) => {
              const Icon = TYPE_ICONS[p.id];
              const selected = i === activeType;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActiveType(i)}
                  aria-pressed={selected}
                  aria-controls="partner-type-panel"
                  className={`group flex min-h-[64px] items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-all duration-300 sm:px-4 ${
                    selected
                      ? 'border-[#4c8dff]/70 bg-[#183EEB]/20 shadow-[0_0_30px_rgba(24,62,235,0.2)]'
                      : 'border-white/[0.07] bg-white/[0.02] hover:border-white/25 lg:hover:translate-x-1'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      selected ? 'bg-[#183EEB] text-white' : 'bg-[#183EEB]/10 text-[#6085ff]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 text-xs font-semibold leading-tight sm:text-sm">{p.name}</span>
                  <ArrowRight
                    className={`ml-auto hidden h-4 w-4 shrink-0 text-[#4c8dff] transition-opacity lg:block ${
                      selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div
            id="partner-type-panel"
            aria-live="polite"
            className="relative min-h-[340px] overflow-hidden rounded-[28px] border border-white/10 p-7 sm:p-10"
            style={{ background: 'radial-gradient(circle at top right, rgba(24,62,235,0.28), #070914 65%)' }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.25 }}
                className="flex h-full flex-col"
              >
                <ActiveIcon
                  className="pointer-events-none absolute -bottom-6 -right-6 h-44 w-44 text-[#4c8dff] opacity-[0.07]"
                  strokeWidth={1}
                  aria-hidden="true"
                />
                <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{active.name}</h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-white/60 sm:text-base">{active.line}</p>
                <p className="mt-8 max-w-md border-l-2 border-[#4c8dff] pl-4 font-serif text-xl italic leading-snug text-white sm:text-2xl">
                  {active.pitch}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBusinessType(active.name);
                    scrollTo('apply')();
                  }}
                  className="group relative mt-auto flex items-center gap-2 self-start pt-8 text-sm font-bold text-[#8aa6ff] transition-colors hover:text-white"
                >
                  Apply in this category
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </section>

      {/* ───────────── EARNINGS LADDER ───────────── */}
      <section id="earnings" className="mx-auto max-w-6xl scroll-mt-10 px-5 pb-20 sm:px-8 md:pb-28">
        <Heading
          eyebrow="What you earn"
          intro={`A fixed incentive when your merchant is onboarded, then milestone bonuses as their store hits delivered-order targets within the first ${WINDOW_DAYS} days. Milestone bonuses stack.`}
        >
          Earn up to <Accent>{inr(MAX_PER_MERCHANT)}</Accent> for every merchant you bring.
        </Heading>

        <ol className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 md:mt-14 lg:grid-cols-4 lg:items-end lg:gap-4">
          {LADDER.map((step, i) => {
            const cumulative = LADDER.slice(0, i + 1).reduce((sum, s) => sum + s.payout, 0);
            return (
              <li key={step.stage} className="min-w-0">
                <Reveal delay={i * 0.1}>
                  <p className="mb-3 hidden text-sm font-bold text-[#4c8dff] lg:block" aria-hidden="true">
                    {inr(cumulative)} total
                  </p>
                  <div
                    className={`flex flex-col rounded-3xl border p-6 transition-transform duration-500 hover:-translate-y-2 ${step.height} ${step.tone}`}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/60">{step.stage}</p>
                    <p className="mt-3 text-4xl font-bold tracking-tight">
                      {i > 0 && <span className="text-white/50">+</span>}
                      {inr(step.payout)}
                    </p>
                    <p className="mt-2 text-sm text-white/70">{step.trigger}</p>
                    <p className="mt-5 border-t border-white/15 pt-3 text-xs font-semibold text-white/70 lg:mt-auto">
                      Cumulative {inr(cumulative)}
                    </p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>

        <p className="mt-8 max-w-3xl text-xs leading-relaxed text-white/40">
          <strong className="text-white/70">Commissions are paid on delivered orders only.</strong>{' '}
          Cancelled, returned
          (RTO) and undelivered orders do not count. Orders are counted on the merchant&apos;s EVOC-powered store during
          the {WINDOW_DAYS} days after go-live. There is no cap on the number of merchants you can refer. Final terms
          are set out in the partner agreement.
        </p>
      </section>

      {/* ───────────── HOW IT WORKS: timeline ───────────── */}
      <section id="how-it-works" className="border-y border-white/[0.06] bg-white/[0.015]">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28">
          <Heading eyebrow="How it works">
            Five steps. <Accent>We do the heavy lifting.</Accent>
          </Heading>

          <div className="relative mt-12 md:mt-16">
            {/* Connector: vertical on mobile, horizontal on desktop */}
            <div className="absolute bottom-6 left-6 top-6 w-px bg-white/10 lg:hidden" aria-hidden="true" />
            <div className="absolute left-6 top-6 hidden h-px w-[calc(80%+19px)] bg-white/10 lg:block" aria-hidden="true">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.8, ease: 'easeInOut' }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#183EEB] to-[#4c8dff]"
              />
            </div>

            <ol className="grid grid-cols-1 gap-8 lg:grid-cols-5 lg:gap-6">
              {STEPS.map((s, i) => (
                <li key={s.title} className="group relative">
                  <Reveal delay={i * 0.12} className="flex gap-5 lg:block">
                    <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#183EEB]/60 bg-[#070914] text-sm font-bold text-[#8aa6ff] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#183EEB] group-hover:text-white group-hover:shadow-[0_0_30px_rgba(24,62,235,0.6)]">
                      {i + 1}
                    </span>
                    <div className="pt-1 lg:pt-6">
                      <h3 className="text-base font-bold tracking-tight">{s.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-white/45">{s.desc}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ───────────── WHAT REFERRED BRANDS GET ───────────── */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28">
        <Reveal>
          <div
            className="relative overflow-hidden rounded-[32px] border border-[#183EEB]/30"
            style={{ background: 'linear-gradient(135deg, #0b1440 0%, #070914 60%, #0a1030 100%)' }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="p-7 sm:p-12">
                <h2 className="text-3xl font-bold leading-[1.1] tracking-tight sm:text-4xl">
                  What EVOC offers the brands <Accent>you refer</Accent>
                </h2>
                <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {BRAND_OFFERS.map((t) => (
                    <li key={t} className="flex items-start gap-3 text-sm font-medium text-white/80">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#183EEB]">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative min-h-[220px] overflow-hidden pl-7 sm:pl-12 lg:pl-0 lg:pt-12">
                <Image
                  src={getPath('/orbit-360-dashboard.png')}
                  alt="EVOC Orbit 360 dashboard showing sample revenue, orders and fulfilment analytics"
                  width={1640}
                  height={960}
                  sizes="(min-width: 1024px) 700px, 100vw"
                  className="h-full w-full rounded-tl-2xl border-l border-t border-white/15 object-cover object-left-top shadow-[0_0_60px_rgba(24,62,235,0.3)] transition-transform duration-700 hover:-translate-x-2 hover:-translate-y-2"
                />
              </div>
            </div>
          </div>
        </Reveal>

        {/* Why partners choose EVOC */}
        <div className="mt-20 grid grid-cols-1 gap-10 md:mt-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Heading eyebrow="Why partners choose EVOC">
              You introduce. <br />
              <Accent>We deliver.</Accent>
            </Heading>
          </div>
          <ul>
            {WHY_EVOC.map((w, i) => (
              <li key={w.title} className="border-t border-white/10 last:border-b">
                <Reveal delay={i * 0.06}>
                  <div className="group flex gap-5 py-7 transition-all duration-300 hover:pl-3 sm:gap-8">
                    <span className="font-serif text-3xl italic text-white/20 transition-colors group-hover:text-[#4c8dff]">
                      0{i + 1}
                    </span>
                    <div>
                      <h3 className="text-lg font-bold tracking-tight sm:text-xl">{w.title}</h3>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-white/50">{w.desc}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────── FIT / NOT FIT: one split panel ───────────── */}
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 md:pb-28">
        <Reveal className="grid grid-cols-1 overflow-hidden rounded-[32px] border border-white/10 md:grid-cols-2">
          <div className="bg-emerald-500/[0.04] p-7 sm:p-10">
            <h2 className="mb-6 text-xl font-bold tracking-tight sm:text-2xl">Merchants who do well</h2>
            <ul className="space-y-4">
              {GOOD_FIT.map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm leading-relaxed text-white/75">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-white/10 bg-red-500/[0.03] p-7 sm:p-10 md:border-l md:border-t-0">
            <h2 className="mb-6 text-xl font-bold tracking-tight sm:text-2xl">Not a fit</h2>
            <ul className="space-y-4">
              {NOT_FIT.map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm leading-relaxed text-white/50">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-red-400/70" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* ───────────── FAQ ───────────── */}
      <section id="faqs" className="mx-auto max-w-6xl scroll-mt-10 px-5 pb-20 sm:px-8 md:pb-28">
        <Heading eyebrow="FAQs">
          Questions <Accent>partners ask</Accent>
        </Heading>
        <div className="mt-8 grid grid-cols-1 items-start md:mt-12 md:grid-cols-2 md:gap-x-10">
          {[FAQS.slice(0, 4), FAQS.slice(4)].map((column, c) => (
            <div key={c}>
              {column.map((f, i) => (
                <FaqItem key={f.q} q={f.q} a={f.a} id={`faq-${c}-${i}`} />
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ───────────── APPLY: closing pitch + form ───────────── */}
      <section id="apply" ref={applyRef} className="mx-auto max-w-6xl scroll-mt-6 px-5 pb-20 sm:px-8 md:pb-28">
        <Reveal>
          <div className="grid grid-cols-1 overflow-hidden rounded-[32px] border border-white/10 bg-[#0a0b10] shadow-[0_30px_90px_rgba(0,0,0,0.5)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div
              className="relative flex flex-col overflow-hidden p-7 sm:p-10"
              style={{ background: 'radial-gradient(circle at top right, rgba(76,141,255,0.55), #16279a 40%, #0a1030)' }}
            >
              <h2 className="text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl">
                Your network. Our infrastructure.{' '}
                <em className="font-serif font-normal italic">Shared growth.</em>
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-white/70">
                Join the EVOC Labs Partner Network and help businesses build their next D2C success story, while earning
                up to {inr(MAX_PER_MERCHANT)} per merchant.
              </p>
              <ol className="mt-8 space-y-3 lg:mt-auto lg:pt-10">
                {['Fill in the partner application', 'Meet your partner manager', 'Start referring and earning'].map(
                  (t, i) => (
                    <li
                      key={t}
                      className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.07] px-4 py-4 transition-all hover:translate-x-1 hover:bg-white/[0.12]"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">
                        Step {i + 1}
                      </span>
                      <span className="text-sm font-semibold">{t}</span>
                    </li>
                  )
                )}
              </ol>
            </div>

            <div className="relative min-w-0 p-6 sm:p-10">
              <div className="flex h-full flex-col">
                <h3 className="text-2xl font-bold tracking-tight">Partner application</h3>
                <p className="mb-7 mt-2 text-sm text-white/50">
                  Fill in the form and our team will get in touch with you shortly.
                </p>
                <div className="flex-1">
                  <ApplicationForm businessType={businessType} onBusinessTypeChange={setBusinessType} />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <FooterSection hideCTA={true} />

      {/* Mobile-only sticky CTA */}
      <AnimatePresence>
        {showMobileCta && (
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed inset-x-4 bottom-4 z-50 md:hidden"
          >
            <button
              type="button"
              onClick={() => scrollTo('apply')()}
              className="flex w-full items-center justify-between rounded-full border border-white/20 bg-[#183EEB] py-3.5 pl-6 pr-5 text-sm font-bold text-white shadow-[0_10px_40px_rgba(24,62,235,0.55)]"
            >
              <span>Become a Partner</span>
              <span className="flex items-center gap-2 text-xs font-semibold text-white/80">
                Up to {inr(MAX_PER_MERCHANT)}
                <ArrowRight className="h-4 w-4 text-white" />
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
