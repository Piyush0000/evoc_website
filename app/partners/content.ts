/**
 * All partner programme copy and commercial terms, taken from the
 * "EVOC Labs Partner Program Proposal" (December 2026).
 * Change terms here; the page, calculator and API all read from this file.
 */

export const ONBOARDING_PAYOUT = 2000;
export const WINDOW_DAYS = 90;

export const MILESTONES = [
  { orders: 500, payout: 5000 },
  { orders: 1000, payout: 8000 },
  { orders: 1600, payout: 10000 },
] as const;

export const MAX_PER_MERCHANT = ONBOARDING_PAYOUT + MILESTONES.reduce((sum, m) => sum + m.payout, 0);

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export const PARTNER_TYPES = [
  {
    id: 'agency',
    name: 'Marketing Agencies',
    line: 'Ad, performance and marketplace agencies who can refer existing brand clients.',
    pitch: 'Your clients already sell. Give them their own store and earn as their orders grow.',
  },
  {
    id: 'freelancer',
    name: 'Freelancers',
    line: 'Designers, developers and consultants who want to monetise their business network.',
    pitch: 'Turn the business owners you already work with into a second income line.',
  },
  {
    id: 'ca',
    name: 'CAs & Consultants',
    line: 'CAs and GST consultants serving small manufacturers and traders ready to go online.',
    pitch: 'You already know who is GST registered and ready to sell. Introduce them.',
  },
  {
    id: 'creator',
    name: 'Influencers & Creators',
    line: 'Educators, YouTubers and community owners who teach people to sell online.',
    pitch: 'Point your audience to a complete D2C stack, not another list of tools.',
  },
  {
    id: 'network',
    name: 'Business Networks',
    line: 'Wholesalers, trade associations and sourcing agents connected to merchants.',
    pitch: 'Your members have stock. We bring the store, marketing and logistics.',
  },
  {
    id: 'tech',
    name: 'Technology Partners',
    line: 'Catalogue studios, SaaS tools and service providers building strategic collaborations.',
    pitch: 'Add a full commerce stack behind your service and grow with your clients.',
  },
] as const;

export type PartnerTypeName = (typeof PARTNER_TYPES)[number]['name'] | 'Other';

export const BUSINESS_TYPE_OPTIONS: string[] = [...PARTNER_TYPES.map((p) => p.name), 'Other'];

export const STEPS = [
  { title: 'Apply', desc: "Submit the partner application. It's free." },
  { title: 'Get onboarded', desc: 'Our team walks you through the program and how to spot the right merchants.' },
  { title: 'Refer businesses', desc: 'Introduce D2C brands and share leads with us.' },
  { title: 'We execute', desc: 'EVOC runs demos, onboarding, setup and ongoing operations.' },
  { title: 'Earn rewards', desc: 'Get your onboarding incentive and bonuses on delivered orders.' },
];

export const BRAND_OFFERS = [
  'Zero upfront cost to get started',
  'Complete D2C infrastructure',
  'Store builder, checkout & payments',
  'Marketing to drive orders',
  'Shipping & logistics handled',
  'Dedicated support team',
];

export const WHY_EVOC = [
  {
    title: 'No selling of tech required',
    desc: 'You make the introduction. Our team handles demos, onboarding and every question after that.',
  },
  {
    title: 'Rewards that grow with merchants',
    desc: 'Milestone bonuses mean you earn more when the brands you bring actually succeed.',
  },
  {
    title: 'A dedicated partner manager',
    desc: 'One point of contact for lead tagging, merchant status and payouts.',
  },
  {
    title: 'Transparent tracking',
    desc: "Clear statements showing each merchant's go-live status, delivered-order count and earnings.",
  },
];

export const GOOD_FIT = [
  'Manufacturers, brands and traders with their own stock',
  'An existing catalogue or proven products',
  'Able to dispatch orders quickly',
  'GST registered and ready to invest in marketing',
];

export const NOT_FIT = [
  'Replicas or "first copy" goods',
  'Restricted or illegal products',
  'Businesses with no inventory or product ready',
  'Leads already in active talks with EVOC',
];

export const FAQS = [
  {
    q: 'Is there a fee to join?',
    a: 'No. Registration is free and there are no targets to sign up.',
  },
  {
    q: 'When is a merchant counted as onboarded?',
    a: `When their EVOC store is live and ready to take orders. That unlocks the ${inr(ONBOARDING_PAYOUT)} onboarding incentive.`,
  },
  {
    q: 'Which orders count towards milestones?',
    a: `Only delivered orders on the merchant's EVOC store in the ${WINDOW_DAYS} days after go-live. Cancelled, returned (RTO) or undelivered orders don't count.`,
  },
  {
    q: 'Do milestone bonuses stack?',
    a: `Yes. A merchant crossing 1,600 delivered orders earns you ₹2,000 + ₹5,000 + ₹8,000 + ₹10,000 = ${inr(MAX_PER_MERCHANT)}.`,
  },
  {
    q: 'Do I need to run demos?',
    a: 'No. You introduce the business; the EVOC team runs the demo, onboarding and support.',
  },
  {
    q: 'Is there a limit on referrals?',
    a: `No. Refer as many eligible merchants as you like; every one can earn up to ${inr(MAX_PER_MERCHANT)}.`,
  },
  {
    q: 'What if two partners refer the same lead?',
    a: 'Credit goes to the partner who shares the lead first. We confirm tagging when you submit a lead.',
  },
  {
    q: 'How and when am I paid?',
    a: 'Payouts are made against a statement of your merchants and their milestones, as set out in the partner agreement.',
  },
];
