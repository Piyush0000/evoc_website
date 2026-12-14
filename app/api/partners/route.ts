import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { BUSINESS_TYPE_OPTIONS } from '@/app/partners/content';
import { API_BASE_URL } from '@/lib/apiBase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type PartnerPayload = {
  // required
  contactName?: string;
  agencyName?: string;
  email?: string;
  phone?: string;
  // optional
  website?: string;
  city?: string;
  monthlyMerchants?: number | string;
  notes?: string;
  businessType?: string; // not a CRM field, folded into notes
  hp_field?: string; // honeypot — real users never fill this in
};

const escapeHtml = (value: string = '') =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Strip CR/LF so user input can never inject extra mail headers via the subject line.
const singleLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let body: PartnerPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  // Honeypot tripped: pretend success so bots learn nothing, but do no work.
  if (typeof body?.hp_field === 'string' && body.hp_field.trim() !== '') {
    return NextResponse.json({ success: true }, { status: 200 });
  }

  const contactName = singleLine(String(body?.contactName ?? '')).slice(0, 120);
  const agencyName = singleLine(String(body?.agencyName ?? '')).slice(0, 120);
  const email = singleLine(String(body?.email ?? '')).slice(0, 160);
  const cleanPhone = String(body?.phone ?? '').replace(/\D/g, '').slice(-10);
  const website = singleLine(String(body?.website ?? '')).slice(0, 200);
  const city = singleLine(String(body?.city ?? '')).slice(0, 80);
  const merchantsRaw = String(body?.monthlyMerchants ?? '').trim();
  const monthlyMerchants = merchantsRaw === '' ? undefined : Number(merchantsRaw);
  const userNotes = String(body?.notes ?? '').trim().slice(0, 1000);
  const businessType = String(body?.businessType ?? '').trim();

  if (contactName.length < 2) {
    return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
  }
  if (agencyName.length < 2) {
    return NextResponse.json({ error: 'Please enter your agency or company name.' }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid work email.' }, { status: 400 });
  }
  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    return NextResponse.json({ error: 'Please enter a valid 10-digit phone number.' }, { status: 400 });
  }
  if (
    monthlyMerchants !== undefined &&
    (!Number.isInteger(monthlyMerchants) || monthlyMerchants < 0 || monthlyMerchants > 100000)
  ) {
    return NextResponse.json({ error: 'Merchants per month must be a whole number.' }, { status: 400 });
  }
  if (businessType && !BUSINESS_TYPE_OPTIONS.includes(businessType)) {
    return NextResponse.json({ error: 'Please select a valid business type.' }, { status: 400 });
  }

  const notes = [businessType && `Business type: ${businessType}`, userNotes].filter(Boolean).join('\n');

  const submissionDate = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'full',
    timeStyle: 'medium',
  });

  // 1. Email notification via Gmail SMTP (same transport as /api/demo and /api/apply)
  let emailSent = false;
  let emailError: string | null = null;
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const to =
    process.env.PARTNER_APPLICATIONS_TO ||
    process.env.APPLICATIONS_TO ||
    user ||
    'Sociodesk.help@gmail.com';

  if (user && pass) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass },
      });

      const rows: [string, string][] = [
        ['Contact Name', contactName],
        ['Agency / Company', agencyName],
        ['Work Email', email],
        ['Phone / WhatsApp', `+91 ${cleanPhone}`],
      ];
      if (website) rows.push(['Website', website]);
      if (city) rows.push(['City', city]);
      if (monthlyMerchants !== undefined) rows.push(['Est. Merchants / Month', String(monthlyMerchants)]);
      if (notes) rows.push(['Notes', notes]);
      rows.push(['Submitted At (IST)', submissionDate]);

      const textBody = rows.map(([label, val]) => `${label}: ${val}`).join('\n');

      const htmlRows = rows
        .map(
          ([label, val]) => `
            <tr>
              <td style="padding: 12px 16px; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; border-bottom: 1px solid #e2e8f0; width: 35%; background: #f8fafc;">
                ${escapeHtml(label)}
              </td>
              <td style="padding: 12px 16px; font-size: 14px; font-weight: 500; color: #0f172a; border-bottom: 1px solid #e2e8f0; white-space: pre-wrap;">
                ${escapeHtml(val)}
              </td>
            </tr>`
        )
        .join('');

      const htmlBody = `
        <div style="background-color: #0b0f19; padding: 40px 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.25);">
            <div style="background: linear-gradient(135deg, #0d1b3e 0%, #183EEB 100%); padding: 32px 28px; text-align: left;">
              <span style="display: inline-block; padding: 4px 10px; background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.25); border-radius: 9999px; color: #ffffff; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px;">
                New Partner Application
              </span>
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">
                Partner Program Application
              </h1>
              <p style="margin: 6px 0 0; color: rgba(255,255,255,0.8); font-size: 14px;">
                Someone wants to join the EVOC Labs Partner Program.
              </p>
            </div>
            <div style="padding: 28px;">
              <table style="width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0;">
                <tbody>${htmlRows}</tbody>
              </table>
              <div style="margin-top: 24px; text-align: center;">
                <a href="https://wa.me/91${cleanPhone}?text=${encodeURIComponent(`Hi, thanks for applying to the EVOC Labs Partner Program!`)}"
                   style="display: inline-block; background: #25D366; color: #ffffff; padding: 12px 24px; border-radius: 10px; font-weight: 700; font-size: 14px; text-decoration: none; margin-right: 8px;">
                  Chat on WhatsApp
                </a>
                <a href="tel:+91${cleanPhone}"
                   style="display: inline-block; background: #183EEB; color: #ffffff; padding: 12px 24px; border-radius: 10px; font-weight: 700; font-size: 14px; text-decoration: none;">
                  Call Applicant
                </a>
              </div>
            </div>
            <div style="background: #f8fafc; padding: 20px 28px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                Sent automatically by the EVOC Labs website partner dispatcher.
              </p>
            </div>
          </div>
        </div>
      `;

      await transporter.sendMail({
        from: `"EVOC Labs Partners" <${user}>`,
        to,
        replyTo: email,
        subject: `New Partner Application: ${contactName}, ${agencyName} (+91 ${cleanPhone})`,
        text: textBody,
        html: htmlBody,
      });
      emailSent = true;
    } catch (err: unknown) {
      console.error('[partner-lead] Failed to send email via nodemailer:', err);
      emailError = err instanceof Error ? err.message : 'Failed to dispatch email';
    }
  } else {
    console.warn('[partner-lead] GMAIL_USER or GMAIL_APP_PASSWORD missing in env.');
  }

  // 2. Create the partner lead in the CRM
  let crmSent = false;
  const crmUrl = `${API_BASE_URL}/api/public/partner-leads`;

  // Required fields are always sent; optional ones only when the applicant filled them in.
  const crmPayload = {
    contactName,
    agencyName,
    email,
    phone: `+91${cleanPhone}`,
    ...(website ? { website } : {}),
    ...(city ? { city } : {}),
    ...(monthlyMerchants !== undefined ? { monthlyMerchants } : {}),
    ...(notes ? { notes } : {}),
  };

  try {
    const crmRes = await fetch(crmUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(crmPayload),
      signal: AbortSignal.timeout(10000),
    });

    if (crmRes.ok || crmRes.status === 409) {
      crmSent = true;
    } else {
      const errText = await crmRes.text().catch(() => '');
      console.warn(`[partner-lead] CRM returned status ${crmRes.status}: ${errText.slice(0, 300)}`);
    }
  } catch (err: unknown) {
    console.warn('[partner-lead] Could not reach CRM at', crmUrl, err instanceof Error ? err.message : err);
  }

  // Never tell an applicant "success" if the lead went nowhere.
  if (!emailSent && !crmSent) {
    return NextResponse.json(
      { error: 'We could not submit your application right now. Please try again in a few minutes or email contact@evoclabs.com.' },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: 'Partner application received.',
      emailSent,
      crmSent,
      ...(emailError ? { emailNotice: emailError } : {}),
    },
    { status: 200 }
  );
}
