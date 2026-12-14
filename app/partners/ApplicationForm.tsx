'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, Check, ChevronDown, Loader2 } from 'lucide-react';
import { BUSINESS_TYPE_OPTIONS } from './content';

const inputBase =
  'w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-base text-white outline-none transition-all placeholder:text-white/25 focus:border-[#183EEB] focus:bg-white/[0.07] focus:shadow-[0_0_0_3px_rgba(24,62,235,0.2)] sm:text-sm';

// Keys match the CRM's partner-lead fields.
const EMPTY = {
  contactName: '',
  agencyName: '',
  email: '',
  phone: '',
  website: '',
  city: '',
  monthlyMerchants: '',
  notes: '',
  hp_field: '', // honeypot
};

function Field({
  label,
  htmlFor,
  optional,
  className = '',
  children,
}: {
  label: string;
  htmlFor: string;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      <label
        htmlFor={htmlFor}
        className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-white/50"
      >
        <span>
          {label} {!optional && <span className="text-[#4c8dff]">*</span>}
        </span>
        {optional && <span className="text-[10px] tracking-widest text-white/25">Optional</span>}
      </label>
      {children}
    </div>
  );
}

export default function ApplicationForm({
  businessType,
  onBusinessTypeChange,
}: {
  businessType: string;
  onBusinessTypeChange: (value: string) => void;
}) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const set = (key: keyof typeof EMPTY, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (error) setError(null);
  };

  const validate = (): string | null => {
    if (form.contactName.trim().length < 2) return 'Please enter your full name.';
    if (form.agencyName.trim().length < 2) return 'Please enter your agency or company name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) return 'Please enter a valid work email.';
    if (!/^[6-9]\d{9}$/.test(form.phone)) return 'Please enter a valid 10-digit phone number.';
    return null;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, businessType }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || 'Failed to submit your application. Please try again.');
      }

      try {
        const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
        if (typeof fbq === 'function') fbq('track', 'Lead');
      } catch (err) {
        console.error('Meta Pixel error:', err);
      }

      setSubmittedName(form.contactName.trim());
      setForm(EMPTY);
      onBusinessTypeChange('');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '';
      setError(
        message === 'Failed to fetch'
          ? 'Network error. Please check your connection and try again.'
          : message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (submittedName) {
    return (
      <motion.div
        role="status"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex h-full min-h-[380px] flex-col items-center justify-center px-2 py-10 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
          className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10"
        >
          <Check className="h-8 w-8 text-emerald-400" />
        </motion.div>
        <h3 className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl">
          Thank you, <span className="font-serif italic text-[#4c8dff]">{submittedName}</span>!
        </h3>
        <p className="mb-8 max-w-sm text-sm leading-relaxed text-white/60">
          Your application is in. Our team will connect with you and explain the program.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedName(null)}
          className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-2.5 text-xs font-semibold text-white/80 transition-all hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
        >
          Submit another application
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex h-full flex-col gap-5">
      {/* The last row (notes) absorbs spare height so the card never has a blank block. */}
      <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2 sm:grid-rows-[auto_auto_auto_auto_minmax(0,1fr)]">
        <Field label="Full name" htmlFor="contactName">
          <input
            id="contactName"
            name="contactName"
            type="text"
            autoComplete="name"
            value={form.contactName}
            onChange={(e) => set('contactName', e.target.value)}
            placeholder="Your name"
            maxLength={120}
            required
            className={inputBase}
          />
        </Field>

        <Field label="Agency / company" htmlFor="agencyName">
          <input
            id="agencyName"
            name="agencyName"
            type="text"
            autoComplete="organization"
            value={form.agencyName}
            onChange={(e) => set('agencyName', e.target.value)}
            placeholder="Agency or company name"
            maxLength={120}
            required
            className={inputBase}
          />
        </Field>

        <Field label="Work email" htmlFor="email">
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="you@company.com"
            maxLength={160}
            required
            className={inputBase}
          />
        </Field>

        <Field label="Phone / WhatsApp" htmlFor="phone">
          <div className="flex gap-2">
            <span className="flex shrink-0 items-center rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-xs font-semibold text-white/70">
              +91
            </span>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="10-digit number"
              maxLength={10}
              required
              className={`${inputBase} min-w-0`}
            />
          </div>
        </Field>

        <Field label="Agency website" htmlFor="website" optional>
          <input
            id="website"
            name="website"
            type="text"
            inputMode="url"
            autoComplete="url"
            value={form.website}
            onChange={(e) => set('website', e.target.value)}
            placeholder="youragency.com"
            maxLength={200}
            className={inputBase}
          />
        </Field>

        <Field label="City" htmlFor="city" optional>
          <input
            id="city"
            name="city"
            type="text"
            autoComplete="address-level2"
            value={form.city}
            onChange={(e) => set('city', e.target.value)}
            placeholder="Your city"
            maxLength={80}
            className={inputBase}
          />
        </Field>

        <Field label="Merchants / month" htmlFor="monthlyMerchants" optional>
          <input
            id="monthlyMerchants"
            name="monthlyMerchants"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={form.monthlyMerchants}
            onChange={(e) => set('monthlyMerchants', e.target.value.replace(/\D/g, '').slice(0, 5))}
            placeholder="e.g. 10"
            className={inputBase}
          />
        </Field>

        <Field label="Business type" htmlFor="businessType" optional>
          <div className="group/select relative">
            <select
              id="businessType"
              name="businessType"
              value={businessType}
              onChange={(e) => {
                onBusinessTypeChange(e.target.value);
                if (error) setError(null);
              }}
              className={`${inputBase} cursor-pointer appearance-none pr-10 ${businessType ? '' : '!text-white/25'}`}
            >
              <option value="" disabled className="bg-[#0e0f15] text-white/40">
                Select an option
              </option>
              {BUSINESS_TYPE_OPTIONS.map((o) => (
                <option key={o} value={o} className="bg-[#0e0f15] text-white">
                  {o}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40 group-focus-within/select:text-[#4c8dff]" />
          </div>
        </Field>

        <Field label="Notes / preferred meeting time" htmlFor="notes" optional className="flex flex-col sm:col-span-2">
          <textarea
            id="notes"
            name="notes"
            rows={3}
            value={form.notes}
            onChange={(e) => set('notes', e.target.value)}
            placeholder="Who can you introduce to EVOC? When should we call?"
            maxLength={1000}
            className={`${inputBase} min-h-[96px] flex-1 resize-none`}
          />
        </Field>
      </div>

      {/* Honeypot: hidden from people and assistive tech, bots fill it in */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="hp_field">Leave this empty</label>
        <input
          id="hp_field"
          name="hp_field"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.hp_field}
          onChange={(e) => set('hp_field', e.target.value)}
        />
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-xs text-red-400"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        <motion.button
          type="submit"
          disabled={loading}
          whileHover={loading ? undefined : { scale: 1.015, boxShadow: '0 0 40px rgba(24,62,235,0.5)' }}
          whileTap={loading ? undefined : { scale: 0.98 }}
          className="group flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl border border-white/20 px-8 text-sm font-bold text-white shadow-[0_8px_30px_rgba(24,62,235,0.35)] disabled:cursor-not-allowed disabled:opacity-60"
          style={{ background: 'linear-gradient(135deg, #183EEB 0%, #3b82f6 100%)' }}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              Apply now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </motion.button>
        <p className="text-center text-[11px] leading-relaxed text-white/35">
          By submitting, you agree to be contacted by EVOC Labs about the partner program. See our{' '}
          <Link href="/privacy" className="text-[#6085ff] underline underline-offset-2 hover:text-white">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
