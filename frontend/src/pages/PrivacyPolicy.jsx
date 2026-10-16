import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

function PrivacyPolicy() {
  const lastUpdated = 'October 16, 2026'

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-14">
        {/* Header */}
        <div className="mb-10 border-b border-slate-800 pb-8">
          <p className="text-sm font-medium text-indigo-400">Legal</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">
            Privacy Policy
          </h1>
          <p className="mt-3 text-slate-400">
            Last updated: <span className="text-white">{lastUpdated}</span>
          </p>
          <p className="mt-2 text-sm text-slate-500">
            This Privacy Policy describes how WebVault collects, uses, stores,
            and protects your personal data when you use our marketplace
            platform.
          </p>
        </div>

        {/* Table of Contents */}
        <div className="mb-10 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <p className="mb-3 text-sm font-semibold text-white">
            Table of Contents
          </p>
          <ol className="space-y-1.5 text-sm text-slate-400">
            <TocItem n="1" label="Introduction & Data Controller" anchor="intro" />
            <TocItem n="2" label="Personal Data We Collect" anchor="collect" />
            <TocItem n="3" label="Lawful Basis for Processing" anchor="lawful" />
            <TocItem n="4" label="How We Use Your Data" anchor="use" />
            <TocItem n="5" label="Data Sharing & Third Parties" anchor="share" />
            <TocItem n="6" label="Cross-Border Data Transfers" anchor="transfer" />
            <TocItem n="7" label="Data Retention" anchor="retention" />
            <TocItem n="8" label="Your Data Subject Rights" anchor="rights" />
            <TocItem n="9" label="Data Security" anchor="security" />
            <TocItem n="10" label="Data Breach Notification" anchor="breach" />
            <TocItem n="11" label="Children's Privacy" anchor="children" />
            <TocItem n="12" label="Cookies & Tracking" anchor="cookies" />
            <TocItem n="13" label="Changes to This Policy" anchor="changes" />
            <TocItem n="14" label="Complaints & Contact" anchor="contact" />
          </ol>
        </div>

        {/* Content */}
        <div className="space-y-10 text-sm leading-7 text-slate-300">
          {/* 1 */}
          <Section id="intro" title="1. Introduction & Data Controller">
            <p>
              WebVault ("we", "our", "us") operates the WebVault marketplace
              platform at <span className="text-indigo-400">webvault.online</span>{' '}
              (the "Platform"), a digital marketplace where sellers list
              websites, templates, UI kits, and other digital products, and
              buyers acquire them through outright purchase, rental, or
              installment plans.
            </p>
            <p className="mt-4">
              This Privacy Policy explains how we collect, use, share, and
              protect your personal data in accordance with the{' '}
              <strong className="text-white">
                Nigeria Data Protection Act 2023 (NDPA)
              </strong>
              , its General Application and Implementation Directive (GAID)
              2025, and other applicable Nigerian laws.
            </p>
            <p className="mt-4">
              <strong className="text-white">Data Controller:</strong>{' '}
              WebVault is the data controller responsible for your personal
              data. This means we determine why and how your personal data is
              processed.
            </p>
            <p className="mt-4">
              <strong className="text-white">Data Protection Officer:</strong>{' '}
              We have appointed a Data Protection Officer (DPO) who is
              responsible for overseeing our data protection strategy and
              ensuring compliance with the NDPA. You may contact our DPO at:
            </p>
            <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950 p-4">
              <p className="text-sm text-slate-400">
                <span className="font-medium text-white">Email:</span>{' '}
                dpo@webvault.online
              </p>
            </div>
          </Section>

          {/* 2 */}
          <Section id="collect" title="2. Personal Data We Collect">
            <p>
              Under the NDPA, "personal data" means any information relating
              to an identifiable individual. We collect the following
              categories of personal data:
            </p>

            <SubHeading>2.1 Data You Provide Directly</SubHeading>
            <ul className="ml-1 space-y-2">
              <Bullet>
                <strong className="text-white">Account Information:</strong>{' '}
                Username, email address, password (encrypted), and role
                (buyer, seller, or both).
              </Bullet>
              <Bullet>
                <strong className="text-white">Profile Data:</strong>{' '}
                Bio, location, website URL, and optional profile details.
              </Bullet>
              <Bullet>
                <strong className="text-white">Listing Data (Sellers):</strong>{' '}
                Website names, descriptions, pricing, technologies, features,
                and preview images.
              </Bullet>
              <Bullet>
                <strong className="text-white">Bank Account Details (Sellers):</strong>{' '}
                Bank name, account number, account name, and Paystack recipient
                code. This information is required for payouts.
              </Bullet>
              <Bullet>
                <strong className="text-white">Handover Credentials:</strong>{' '}
                Encrypted credentials (domain access, hosting credentials, API
                keys, database access) provided by sellers for delivery to
                buyers. These are stored using Fernet encryption.
              </Bullet>
              <Bullet>
                <strong className="text-white">Communications:</strong>{' '}
                Messages sent through the platform, dispute details, and
                support requests.
              </Bullet>
            </ul>

            <SubHeading>2.2 Data Collected Automatically</SubHeading>
            <ul className="ml-1 space-y-2">
              <Bullet>
                <strong className="text-white">Device & Usage Data:</strong>{' '}
                IP address, browser type, operating system, device identifiers,
                and pages visited on the Platform.
              </Bullet>
              <Bullet>
                <strong className="text-white">Authentication Data:</strong>{' '}
                Login timestamps, IP addresses associated with authentication
                events, and session information.
              </Bullet>
              <Bullet>
                <strong className="text-white">Payment Metadata:</strong>{' '}
                Transaction references, amounts, currency, and payment status
                (we do not store full card details — these are handled by
                Paystack).
              </Bullet>
              <Bullet>
                <strong className="text-white">Cookies & Similar Technologies:</strong>{' '}
                See Section 12 for details.
              </Bullet>
            </ul>

            <SubHeading>2.3 Data from Third Parties</SubHeading>
            <ul className="ml-1 space-y-2">
              <Bullet>
                <strong className="text-white">Paystack:</strong> Payment
                confirmation, transaction references, and payout status.
              </Bullet>
              <Bullet>
                <strong className="text-white">Supabase:</strong> Media storage
                and database infrastructure.
              </Bullet>
            </ul>
          </Section>

          {/* 3 */}
          <Section id="lawful" title="3. Lawful Basis for Processing">
            <p>
              Under Section 25 of the NDPA, we must have a lawful basis for
              processing your personal data. We rely on the following lawful
              bases:
            </p>

            <div className="mt-4 space-y-3">
              <LawfulBasis
                title="Consent"
                body="For marketing communications, cookies (non-essential), and optional features. You may withdraw consent at any time."
              />
              <LawfulBasis
                title="Contractual Necessity"
                body="To create your account, process orders, facilitate handovers, and provide marketplace services you have requested."
              />
              <LawfulBasis
                title="Legal Obligation"
                body="To comply with Nigerian laws, including tax obligations, anti-fraud requirements, and Cybercrimes Act 2024 reporting requirements."
              />
              <LawfulBasis
                title="Legitimate Interests"
                body="To prevent fraud, ensure platform security, improve our services, and enforce our Terms of Service. We have conducted a Legitimate Interest Assessment (LIA) for these activities."
              />
            </div>
          </Section>

          {/* 4 */}
          <Section id="use" title="4. How We Use Your Data">
            <p>We use your personal data for the following purposes:</p>
            <ul className="mt-4 ml-1 space-y-2">
              <Bullet>Creating, maintaining, and securing your account.</Bullet>
              <Bullet>
                Processing orders, payments, and payouts through Paystack.
              </Bullet>
              <Bullet>
                Facilitating handovers between sellers and buyers, including
                encrypted credential delivery and reveal tracking.
              </Bullet>
              <Bullet>
                Sending transactional notifications (order updates, payout
                confirmations, dispute alerts).
              </Bullet>
              <Bullet>
                Enforcing our Terms of Service, detecting fraud, and preventing
                abuse.
              </Bullet>
              <Bullet>
                Complying with legal and regulatory obligations, including
                NDPC compliance audits and Cybercrimes Act reporting.
              </Bullet>
              <Bullet>
                Improving the Platform through aggregated analytics and user
                feedback.
              </Bullet>
            </ul>
          </Section>

          {/* 5 */}
          <Section id="share" title="5. Data Sharing & Third Parties">
            <p>
              We do not sell your personal data. We share it only in the
              following circumstances:
            </p>

            <SubHeading>5.1 Service Providers</SubHeading>
            <div className="mt-3 space-y-3">
              <ThirdParty
                name="Paystack"
                purpose="Payment processing, bank account verification, and payouts"
                data="Transaction details, bank account information"
                location="Nigeria"
              />
              <ThirdParty
                name="Supabase"
                purpose="Database hosting and media storage"
                data="Account data, listing data, media files"
                location="Europe (Frankfurt/Ireland)"
              />
              <ThirdParty
                name="Vercel"
                purpose="Frontend hosting and CDN"
                data="Access logs, IP addresses"
                location="Global (Edge Network)"
              />
              <ThirdParty
                name="Railway"
                purpose="Backend hosting"
                data="Application logs, database connections"
                location="United States"
              />
            </div>

            <SubHeading>5.2 Legal & Regulatory Disclosures</SubHeading>
            <ul className="ml-1 mt-3 space-y-2">
              <Bullet>
                To the Nigeria Data Protection Commission (NDPC) when required
                for compliance audits or investigations.
              </Bullet>
              <Bullet>
                To the National Computer Emergency Response Team (ngCERT) for
                cybersecurity incident reporting under the Cybercrimes Act
                2024.
              </Bullet>
              <Bullet>
                To law enforcement agencies when legally compelled by a court
                order or statutory obligation.
              </Bullet>
              <Bullet>
                To the Federal Competition and Consumer Protection Commission
                (FCCPC) in response to valid regulatory requests.
              </Bullet>
            </ul>

            <SubHeading>5.3 Other Users</SubHeading>
            <ul className="ml-1 mt-3 space-y-2">
              <Bullet>
                <strong className="text-white">Sellers:</strong> Your username,
                order details, and handover information are shared with the
                seller when you purchase their listing.
              </Bullet>
              <Bullet>
                <strong className="text-white">Buyers:</strong> Your username
                and handover confirmation are shared with the seller.
              </Bullet>
              <Bullet>
                <strong className="text-white">Public Profile:</strong> Your
                username, bio, location, and active listings are publicly
                visible on the Platform.
              </Bullet>
            </ul>
          </Section>

          {/* 6 */}
          <Section id="transfer" title="6. Cross-Border Data Transfers">
            <p>
              Some of our service providers are located outside Nigeria
              (Supabase in Europe, Railway in the United States, Vercel
              globally). When we transfer your personal data outside Nigeria,
              we ensure adequate protection in accordance with Sections 41–43
              of the NDPA and the GAID.
            </p>
            <p className="mt-4">
              Our safeguards include:
            </p>
            <ul className="mt-3 ml-1 space-y-2">
              <Bullet>
                Contractual clauses requiring data protection standards
                equivalent to the NDPA.
              </Bullet>
              <Bullet>
                Transferring only the minimum data necessary for the service.
              </Bullet>
              <Bullet>
                Using providers with SOC 2 Type II or ISO 27001 certifications
                where available.
              </Bullet>
              <Bullet>
                Conducting transfer impact assessments for high-risk
                transfers.
              </Bullet>
            </ul>
          </Section>

          {/* 7 */}
          <Section id="retention" title="7. Data Retention">
            <p>
              We retain your personal data only as long as necessary for the
              purposes described in this policy, plus any additional period
              required by law:
            </p>
            <div className="mt-4 overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950 text-left">
                    <th className="px-4 py-3 font-medium text-slate-400">Data Type</th>
                    <th className="px-4 py-3 font-medium text-slate-400">Retention Period</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-800">
                    <td className="px-4 py-3 text-white">Account information</td>
                    <td className="px-4 py-3 text-slate-400">Duration of account + 3 years</td>
                  </tr>
                  <tr className="border-b border-slate-800">
                    <td className="px-4 py-3 text-white">Transaction records</td>
                    <td className="px-4 py-3 text-slate-400">7 years (tax/audit requirements)</td>
                  </tr>
                  <tr className="border-b border-slate-800">
                    <td className="px-4 py-3 text-white">Handover credentials</td>
                    <td className="px-4 py-3 text-slate-400">Until handover complete + 90 days</td>
                  </tr>
                  <tr className="border-b border-slate-800">
                    <td className="px-4 py-3 text-white">Audit logs</td>
                    <td className="px-4 py-3 text-slate-400">7 years (regulatory compliance)</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-white">Bank account details</td>
                    <td className="px-4 py-3 text-slate-400">Duration of seller account + 7 years</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Section>

          {/* 8 */}
          <Section id="rights" title="8. Your Data Subject Rights">
            <p>
              Under Sections 34–38 of the NDPA, you have the following rights
              as a data subject:
            </p>
            <div className="mt-4 space-y-3">
              <Right
                title="Right to be Informed"
                body="You have the right to know what personal data we collect, why we collect it, and how it is used. This Privacy Policy fulfils that right."
              />
              <Right
                title="Right of Access"
                body="You may request a copy of the personal data we hold about you."
              />
              <Right
                title="Right to Rectification"
                body="You may request correction of inaccurate or incomplete personal data."
              />
              <Right
                title="Right to Erasure (Right to be Forgotten)"
                body="You may request deletion of your personal data, subject to legal retention obligations (e.g., transaction records must be kept for 7 years)."
              />
              <Right
                title="Right to Restrict Processing"
                body="You may request that we limit how we use your personal data in certain circumstances."
              />
              <Right
                title="Right to Object"
                body="You may object to processing based on legitimate interests or direct marketing."
              />
              <Right
                title="Right to Data Portability"
                body="You may request your personal data in a structured, commonly used, machine-readable format."
              />
              <Right
                title="Right to Lodge a Complaint"
                body="You have the right to lodge a complaint with the Nigeria Data Protection Commission (NDPC) if you believe your data protection rights have been violated."
              />
            </div>
            <p className="mt-5">
              To exercise any of these rights, contact our DPO at{' '}
              <span className="text-indigo-400">dpo@webvault.online</span>. We
              will respond within 30 days as required by the NDPA.
            </p>
          </Section>

          {/* 9 */}
          <Section id="security" title="9. Data Security">
            <p>
              We implement appropriate technical and organisational measures to
              protect your personal data against unauthorised access,
              alteration, disclosure, or destruction. These include:
            </p>
            <ul className="mt-4 ml-1 space-y-2">
              <Bullet>
                <strong className="text-white">Encryption in Transit:</strong>{' '}
                All data transmitted between your browser and our servers is
                encrypted using TLS 1.3.
              </Bullet>
              <Bullet>
                <strong className="text-white">Encryption at Rest:</strong>{' '}
                Handover credentials are encrypted using Fernet (AES-128 in CBC
                mode with PKCS7 padding) before storage.
              </Bullet>
              <Bullet>
                <strong className="text-white">Password Hashing:</strong>{' '}
                Passwords are hashed using Django's PBKDF2 algorithm with a
                SHA-256 hash and a minimum of 600,000 iterations.
              </Bullet>
              <Bullet>
                <strong className="text-white">JWT Security:</strong> Access
                and refresh tokens follow industry-standard expiration and
                rotation policies.
              </Bullet>
              <Bullet>
                <strong className="text-white">Access Controls:</strong>{' '}
                Role-based access ensures that only authorised personnel can
                access personal data.
              </Bullet>
              <Bullet>
                <strong className="text-white">Rate Limiting:</strong> API
                endpoints are protected against brute-force and abuse.
              </Bullet>
              <Bullet>
                <strong className="text-white">Immutable Audit Logs:</strong>{' '}
                Every sensitive action (credential reveal, admin action,
                payment event) is logged for accountability.
              </Bullet>
            </ul>
          </Section>

          {/* 10 */}
          <Section id="breach" title="10. Data Breach Notification">
            <p>
              In the event of a personal data breach that is likely to result
              in a risk to your rights and freedoms, we will:
            </p>
            <ul className="mt-4 ml-1 space-y-2">
              <Bullet>
                Notify the{' '}
                <strong className="text-white">
                  Nigeria Data Protection Commission (NDPC)
                </strong>{' '}
                within 72 hours of becoming aware of the breach, as required by
                Section 40 of the NDPA.
              </Bullet>
              <Bullet>
                Notify the{' '}
                <strong className="text-white">
                  National Computer Emergency Response Team (ngCERT)
                </strong>{' '}
                within 72 hours, as required by the Cybercrimes Act 2024.
              </Bullet>
              <Bullet>
                Notify you directly without undue delay if the breach is likely
                to result in a high risk to your rights and freedoms.
              </Bullet>
            </ul>
          </Section>

          {/* 11 */}
          <Section id="children" title="11. Children's Privacy">
            <p>
              WebVault is not intended for individuals under the age of 18.
              We do not knowingly collect personal data from children. If we
              become aware that we have collected personal data from a child
              without parental consent, we will delete it promptly. If you
              believe we have collected data from a child, please contact our
              DPO immediately.
            </p>
          </Section>

          {/* 12 */}
          <Section id="cookies" title="12. Cookies & Tracking">
            <p>
              We use the following types of cookies and similar technologies:
            </p>
            <div className="mt-4 space-y-3">
              <CookieType
                type="Strictly Necessary"
                purpose="Authentication tokens (JWT stored in localStorage), security tokens. These are essential for the Platform to function."
                consent="Not required"
              />
              <CookieType
                type="Analytics"
                purpose="We may use privacy-friendly analytics to understand how users interact with the Platform. Data is aggregated and anonymised."
                consent="Required (opt-in)"
              />
            </div>
            <p className="mt-4">
              You can control cookies through your browser settings. Disabling
              strictly necessary cookies may prevent the Platform from
              functioning correctly.
            </p>
          </Section>

          {/* 13 */}
          <Section id="changes" title="13. Changes to This Policy">
            <p>
              We may update this Privacy Policy from time to time to reflect
              changes in our practices, technology, legal requirements, or
              other factors. When we make material changes, we will:
            </p>
            <ul className="mt-4 ml-1 space-y-2">
              <Bullet>Update the "Last updated" date at the top of this page.</Bullet>
              <Bullet>
                Notify you by email or through a prominent notice on the
                Platform.
              </Bullet>
              <Bullet>
                Where required by law, seek your renewed consent.
              </Bullet>
            </ul>
          </Section>

          {/* 14 */}
          <Section id="contact" title="14. Complaints & Contact">
            <p>
              If you have any questions, concerns, or complaints about this
              Privacy Policy or our data protection practices, please contact:
            </p>
            <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950 p-5">
              <p className="text-sm text-slate-400">
                <span className="font-medium text-white">Data Protection Officer</span>
                <br />
                WebVault
                <br />
                Email: dpo@webvault.online
                <br />
                Website: webvault.online
              </p>
            </div>
            <p className="mt-4">
              You also have the right to lodge a complaint directly with the{' '}
              <strong className="text-white">
                Nigeria Data Protection Commission (NDPC)
              </strong>
              :
            </p>
            <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950 p-5">
              <p className="text-sm text-slate-400">
                <span className="font-medium text-white">
                  Nigeria Data Protection Commission
                </span>
                <br />
                Website: ndpc.gov.ng
                <br />
                Email: info@ndpc.gov.ng
              </p>
            </div>
          </Section>
        </div>

        {/* Footer */}
        <div className="mt-14 border-t border-slate-800 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} WebVault. All rights reserved.
            </p>
            <div className="flex gap-4 text-xs">
              <Link to="/terms" className="text-slate-400 hover:text-white">
                Terms of Service
              </Link>
              <Link to="/privacy" className="text-indigo-400">
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

/* ═══════════════════════════════════════════ */
/* SUBCOMPONENTS                                */
/* ═══════════════════════════════════════════ */

function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="text-xl font-bold text-white">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function SubHeading({ children }) {
  return (
    <h3 className="mt-6 text-base font-semibold text-white">{children}</h3>
  )
}

function Bullet({ children }) {
  return (
    <li className="flex gap-3">
      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
      <span>{children}</span>
    </li>
  )
}

function LawfulBasis({ title, body }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
      <p className="font-semibold text-white">{title}</p>
      <p className="mt-1 text-sm text-slate-400">{body}</p>
    </div>
  )
}

function ThirdParty({ name, purpose, data, location }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
      <p className="font-semibold text-white">{name}</p>
      <div className="mt-2 space-y-1 text-xs text-slate-400">
        <p><span className="text-slate-500">Purpose:</span> {purpose}</p>
        <p><span className="text-slate-500">Data shared:</span> {data}</p>
        <p><span className="text-slate-500">Location:</span> {location}</p>
      </div>
    </div>
  )
}

function Right({ title, body }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
      <p className="font-semibold text-white">{title}</p>
      <p className="mt-1 text-sm text-slate-400">{body}</p>
    </div>
  )
}

function CookieType({ type, purpose, consent }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold text-white">{type}</p>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            consent === 'Not required'
              ? 'bg-green-500/10 text-green-400'
              : 'bg-yellow-500/10 text-yellow-400'
          }`}
        >
          {consent}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-400">{purpose}</p>
    </div>
  )
}

function TocItem({ n, label, anchor }) {
  return (
    <li>
      <a
        href={`#${anchor}`}
        className="flex items-start gap-2 transition hover:text-white"
      >
        <span className="text-slate-600">{n}.</span>
        <span>{label}</span>
      </a>
    </li>
  )
}

export default PrivacyPolicy
