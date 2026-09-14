import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1], delay },
});

const SECTIONS = [
  {
    title: '1. Information We Collect',
    body: `We collect information you provide directly — including your name, email address, and password when you register an account.

We also collect usage data automatically: products you view, search queries, items added to your cart, and purchases. This behavioural data powers the recommendation engine and is stored securely against your account.

We collect currency preference and any optional preferences (categories and brands) you set during onboarding or in your account settings.`,
  },
  {
    title: '2. How We Use Your Information',
    body: `Your data is used exclusively to operate and improve SmartCart:

- Account management: authentication, password resets, and email communications.
- Personalised recommendations: our AI engine processes your interaction history to rank products by relevance to you.
- Analytics: generating your personal spending heatmap, category affinity bars, and taste-profile radar — visible only to you.
- Promotions: evaluating applicable discounts at checkout.
- Security: detecting and preventing fraudulent or unauthorised access.

We do not sell, rent, or share your personal data with third parties for advertising.`,
  },
  {
    title: '3. Data Storage & Security',
    body: `All data is stored in our secured MongoDB database. Passwords are hashed using bcrypt (salt factor 10) before storage — your plaintext password is never stored.

Authentication is handled through JSON Web Tokens (JWT) with a 7-day expiry. Password-reset tokens are single-use, SHA-256 hashed, and expire after 1 hour.

All connections are encrypted in transit via TLS/SSL.`,
  },
  {
    title: '4. Cookies & Local Storage',
    body: `SmartCart uses browser localStorage (not third-party cookies) to store:

- Your authentication token (key: smartcart_token).
- Your preferred currency (key: smartcart_currency).
- Your preferred colour theme (key: sc_theme).
- A timestamp for the deal popup shown-at (key: smartcart_deal_popup_last_shown).

These are strictly functional. No tracking or advertising cookies are set.`,
  },
  {
    title: '5. Third-Party Services',
    body: `SmartCart uses the following third-party services:

- Cloudinary: for product, category, and logo image hosting.
- open.er-api.com: for live currency exchange rates (no user data is shared).
- Gmail SMTP (via Nodemailer): for sending password-reset emails.

Each service operates under their own privacy policies. No personal identifiable information beyond what is operationally necessary is transmitted to these services.`,
  },
  {
    title: '6. Your Rights',
    body: `You have the right to:

- Access the personal data we hold about you.
- Request correction of inaccurate data.
- Request deletion of your account and associated data.
- Export your interaction history and order records.

To exercise any of these rights, contact us at privacy@smartcart.app or use the Contact page.`,
  },
  {
    title: '7. Data Retention',
    body: `We retain your account data for as long as your account is active. If you delete your account, your personal information, interaction logs, and order history are permanently deleted within 30 days.

Aggregated, anonymised analytics data (which cannot be traced back to an individual) may be retained for platform improvement purposes.`,
  },
  {
    title: '8. Changes to This Policy',
    body: `We may update this Privacy Policy from time to time. When we do, we will update the "Last updated" date at the top of this page and, where the changes are significant, notify you by email.

Continued use of SmartCart after changes have been published constitutes acceptance of the revised policy.`,
  },
];

export default function PrivacyPolicy() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section style={{ padding: '80px 0 56px', background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <div className="page-container" style={{ maxWidth: 820 }}>
          <motion.div {...inView()}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Shield size={22} style={{ color: 'var(--accent)' }} />
              </div>
              <div>
                <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.75rem,4vw,2.5rem)', letterSpacing: '-0.03em', color: 'var(--text-1)', lineHeight: 1.1 }}>
                  Privacy Policy
                </h1>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-4)', marginTop: 4 }}>Last updated: January 14, 2026</p>
              </div>
            </div>
            <p style={{ fontSize: '1rem', color: 'var(--text-3)', lineHeight: 1.75, maxWidth: 620 }}>
              SmartCart is committed to handling your personal data responsibly and transparently.
              This policy explains what data we collect, how we use it, and your rights regarding that data.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section style={{ padding: '64px 0 100px' }}>
        <div className="page-container" style={{ maxWidth: 820 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
            {SECTIONS.map(({ title, body }, i) => (
              <motion.div key={title} {...inView(i * 0.04)}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.25rem', color: 'var(--text-1)', letterSpacing: '-0.02em', marginBottom: 16 }}>
                  {title}
                </h2>
                <div style={{ fontSize: '0.9375rem', color: 'var(--text-2)', lineHeight: 1.85, whiteSpace: 'pre-line' }}>
                  {body}
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div {...inView(0.2)} style={{ marginTop: 64, padding: '32px 36px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, textAlign: 'center' }}>
            <p style={{ fontWeight: 700, fontSize: '1.0625rem', color: 'var(--text-1)', marginBottom: 10 }}>
              Questions about this policy?
            </p>
            <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)', marginBottom: 24, lineHeight: 1.65 }}>
              Reach our team at <a href="mailto:privacy@smartcart.app" style={{ color: 'var(--accent)', textDecoration: 'none' }}>privacy@smartcart.app</a>
              {' '}or use the contact form.
            </p>
            <Link to="/contact-us" className="btn btn-primary"
              style={{ padding: '11px 26px', fontSize: '0.9375rem', borderRadius: 999, textDecoration: 'none' }}>
              Contact Us
            </Link>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
}
