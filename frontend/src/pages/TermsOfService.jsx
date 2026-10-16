import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

function TermsOfService() {
  const lastUpdated = 'October 16, 2026'

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-14">
        {/* Header */}
        <div className="mb-10 border-b border-slate-800 pb-8">
          <p className="text-sm font-medium text-indigo-400">Legal</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">
            Terms of Service
          </h1>
          <p className="mt-3 text-slate-400">
            Last updated: <span className="text-white">{lastUpdated}</span>
          </p>
          <p className="mt-2 text-sm text-slate-500">
            These Terms of Service ("Terms") govern your access to and use of
            the WebVault marketplace platform. By creating an account or using
            the Platform, you agree to be bound by these Terms.
          </p>
        </div>

        {/* Important Notice */}
        <div className="mb-10 rounded-2xl border border-yellow-500/30 bg-yellow-500/5 p-6">
          <p className="text-sm font-semibold text-yellow-300">
            ⚠️ Please Read Carefully
          </p>
          <p className="mt-2 text-sm leading-6 text-yellow-200/80">
            These Terms contain important provisions that limit our liability,
            require you to resolve disputes through binding arbitration, and
            govern how you can use the Platform. By clicking "I Agree" or by
            using the Platform, you accept these Terms in full.
          </p>
        </div>

        {/* Table of Contents */}
        <div className="mb-10 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <p className="mb-3 text-sm font-semibold text-white">
            Table of Contents
          </p>
          <ol className="space-y-1.5 text-sm text-slate-400">
            <TocItem n="1" label="Definitions" anchor="definitions" />
            <TocItem n="2" label="Acceptance of Terms" anchor="acceptance" />
            <TocItem n="3" label="Eligibility" anchor="eligibility" />
            <TocItem n="4" label="User Accounts & Roles" anchor="accounts" />
            <TocItem n="5" label="Marketplace Rules" anchor="marketplace" />
            <TocItem n="6" label="Seller Obligations" anchor="seller" />
            <TocItem n="7" label="Buyer Obligations" anchor="buyer" />
            <TocItem n="8" label="Pricing & Payment" anchor="payment" />
            <TocItem n="9" label="Handover & Escrow" anchor="escrow" />
            <TocItem n="10" label="Installment Plans" anchor="installment" />
            <TocItem n="11" label="Rental Terms" anchor="rental" />
            <TocItem n="12" label="Refunds & Disputes" anchor="refunds" />
            <TocItem n="13" label="Intellectual Property" anchor="ip" />
            <TocItem n="14" label="Prohibited Conduct" anchor="prohibited" />
            <TocItem n="15" label="Liability & Indemnification" anchor="liability" />
            <TocItem n="16" label="Termination" anchor="termination" />
            <TocItem n="17" label="Governing Law & Dispute Resolution" anchor="governing" />
            <TocItem n="18" label="General Provisions" anchor="general" />
          </ol>
        </div>

        {/* Content */}
        <div className="space-y-10 text-sm leading-7 text-slate-300">

          {/* 1 */}
          <Section id="definitions" title="1. Definitions">
            <div className="mt-4 space-y-3">
              <Definition term="Platform" body="The WebVault website, marketplace, and all related services, features, and applications." />
              <Definition term="User" body="Any individual who creates an account on the Platform, including Buyers and Sellers." />
              <Definition term="Seller" body="A User who lists websites, templates, UI kits, or other digital products for sale, rental, or installment." />
              <Definition term="Buyer" body="A User who purchases, rents, or enters into an installment plan for a Listing." />
              <Definition term="Listing" body="A digital product (website, template, UI kit, tutorial, etc.) offered by a Seller on the Platform." />
              <Definition term="Order" body="A request by a Buyer to acquire a Listing through purchase, rental, or installment." />
              <Definition term="Handover" body="The structured delivery of a Listing's assets (files, credentials, documentation) from Seller to Buyer." />
              <Definition term="Escrow Period" body="The 7-day period following Buyer confirmation of Handover during which funds are held before release to the Seller." />
              <Definition term="Installment Plan" body="A payment arrangement where a Buyer pays for a Listing in multiple scheduled payments over time." />
              <Definition term="Content" body="All text, images, files, credentials, and materials uploaded to the Platform." />
              <Definition term="Commission" body="The 10% platform fee WebVault deducts from each sale." />
            </div>
          </Section>

          {/* 2 */}
          <Section id="acceptance" title="2. Acceptance of Terms">
            <p>
              By accessing or using the Platform, you acknowledge that you have
              read, understood, and agree to be bound by these Terms and our{' '}
              <Link to="/privacy" className="text-indigo-400 hover:text-indigo-300">
                Privacy Policy
              </Link>
              .
            </p>
            <p className="mt-4">
              If you do not agree to these Terms, you must not use the
              Platform. If you are using the Platform on behalf of an
              organisation, you represent that you have authority to bind that
              organisation to these Terms.
            </p>
          </Section>

          {/* 3 */}
          <Section id="eligibility" title="3. Eligibility">
            <p>To use the Platform, you must:</p>
            <ul className="mt-4 ml-1 space-y-2">
              <Bullet>Be at least 18 years of age.</Bullet>
              <Bullet>Have the legal capacity to enter into binding contracts under Nigerian law.</Bullet>
              <Bullet>Not be prohibited from using the Platform under any applicable law.</Bullet>
              <Bullet>Provide accurate, current, and complete registration information.</Bullet>
              <Bullet>Maintain the security of your account credentials.</Bullet>
            </ul>
            <p className="mt-4">
              We reserve the right to refuse service, terminate accounts, or
              cancel orders at our sole discretion, particularly where we
              suspect fraud, abuse, or violation of these Terms.
            </p>
          </Section>

          {/* 4 */}
          <Section id="accounts" title="4. User Accounts & Roles">
            <SubHeading>4.1 Account Registration</SubHeading>
            <p className="mt-2">
              You must create an account to use most features of the Platform.
              You may register as:
            </p>
            <ul className="mt-3 ml-1 space-y-2">
              <Bullet><strong className="text-white">Buyer:</strong> To browse and acquire Listings.</Bullet>
              <Bullet><strong className="text-white">Seller:</strong> To list and sell digital products.</Bullet>
              <Bullet><strong className="text-white">Both:</strong> To buy and sell on the Platform.</Bullet>
            </ul>

            <SubHeading>4.2 Account Security</SubHeading>
            <p className="mt-2">
              You are responsible for maintaining the confidentiality of your
              account credentials and for all activity that occurs under your
              account. You must notify us immediately of any unauthorised use
              of your account.
            </p>

            <SubHeading>4.3 Seller Verification</SubHeading>
            <p className="mt-2">
              Sellers may be required to provide additional verification
              information (e.g., bank account details for payouts) before
              receiving payments. We reserve the right to suspend or terminate
              accounts that fail verification.
            </p>
          </Section>

          {/* 5 */}
          <Section id="marketplace" title="5. Marketplace Rules">
            <p>All Users agree to:</p>
            <ul className="mt-4 ml-1 space-y-2">
              <Bullet>Provide accurate and truthful information in all Listings and communications.</Bullet>
              <Bullet>Comply with all applicable Nigerian laws and regulations.</Bullet>
              <Bullet>Not engage in fraudulent, deceptive, or misleading practices.</Bullet>
              <Bullet>Not manipulate prices, reviews, or ratings.</Bullet>
              <Bullet>Not use the Platform to distribute malware, viruses, or harmful code.</Bullet>
              <Bullet>Not infringe on the intellectual property rights of others.</Bullet>
              <Bullet>Not engage in any activity that disrupts or interferes with the Platform.</Bullet>
            </ul>
          </Section>

          {/* 6 */}
          <Section id="seller" title="6. Seller Obligations">
            <p>Sellers additionally agree to:</p>
            <ul className="mt-4 ml-1 space-y-2">
              <Bullet>
                <strong className="text-white">Accurate Listings:</strong>{' '}
                Describe Listings truthfully, including functionality,
                limitations, and any known issues.
              </Bullet>
              <Bullet>
                <strong className="text-white">Timely Delivery:</strong> Prepare
                and submit Handovers promptly after payment confirmation
                (within 48 hours recommended).
              </Bullet>
              <Bullet>
                <strong className="text-white">Legitimate Ownership:</strong>{' '}
                Only list digital products you have the legal right to sell.
              </Bullet>
              <Bullet>
                <strong className="text-white">No Double-Selling:</strong> Do
                not list the same product for multiple concurrent sales without
                disclosing the arrangement.
              </Bullet>
              <Bullet>
                <strong className="text-white">Commission Acceptance:</strong>{' '}
                Agree to the 10% platform commission on all sales.
              </Bullet>
              <Bullet>
                <strong className="text-white">Tax Compliance:</strong> You are
                solely responsible for any taxes owed on your earnings.
              </Bullet>
              <Bullet>
                <strong className="text-white">Accurate Bank Details:</strong>{' '}
                Provide valid Nigerian bank account details for payouts.
              </Bullet>
            </ul>
          </Section>

          {/* 7 */}
          <Section id="buyer" title="7. Buyer Obligations">
            <p>Buyers additionally agree to:</p>
            <ul className="mt-4 ml-1 space-y-2">
              <Bullet>
                <strong className="text-white">Timely Payment:</strong> Pay for
                Orders in full through approved payment methods.
              </Bullet>
              <Bullet>
                <strong className="text-white">Timely Confirmation:</strong>{' '}
                Review Handovers and confirm receipt (or raise a dispute)
                within 72 hours of delivery.
              </Bullet>
              <Bullet>
                <strong className="text-white">Save Credentials:</strong> Save
                any revealed credentials securely. WebVault is not responsible
                for lost credentials after reveal.
              </Bullet>
              <Bullet>
                <strong className="text-white">Installment Compliance:</strong>{' '}
                For installment plans, make all scheduled payments on time.
                Missing payments may result in access suspension.
              </Bullet>
              <Bullet>
                <strong className="text-white">No Chargebacks:</strong> Do not
                initiate chargebacks for legitimate purchases. Disputes must go
                through our dispute resolution process.
              </Bullet>
            </ul>
          </Section>

          {/* 8 */}
          <Section id="payment" title="8. Pricing & Payment">
            <SubHeading>8.1 Pricing</SubHeading>
            <p className="mt-2">
              Prices are displayed in the Seller's chosen currency. Prices for
              Nigerian transactions are converted to Nigerian Naira (NGN) at
              live exchange rates at the time of checkout. The final amount
              will be clearly displayed before you confirm payment.
            </p>

            <SubHeading>8.2 Payment Processing</SubHeading>
            <p className="mt-2">
              Payments are processed by{' '}
              <strong className="text-white">Paystack</strong>, a licensed
              payment service provider in Nigeria. We do not store your full
              card details. Payment methods accepted include card, bank
              transfer, USSD, and OPay.
            </p>

            <SubHeading>8.3 Platform Commission</SubHeading>
            <p className="mt-2">
              WebVault deducts a{' '}
              <strong className="text-white">10% commission</strong> from each
              sale. Sellers receive 90% of the listing price (excluding any
              payment processing fees charged by Paystack, if applicable).
            </p>

            <SubHeading>8.4 Payouts</SubHeading>
            <p className="mt-2">
              Sellers may request payouts after funds have been released from
              escrow. Payouts are processed via Paystack Transfer to the
              Seller's verified Nigerian bank account within 1–2 business days
              of approval.
            </p>
          </Section>

          {/* 9 */}
          <Section id="escrow" title="9. Handover & Escrow">
            <SubHeading>9.1 Handover Process</SubHeading>
            <p className="mt-2">
              After payment confirmation, Sellers must prepare a structured
              Handover including:
            </p>
            <ul className="mt-3 ml-1 space-y-2">
              <Bullet>Delivery files (source code, assets, documentation)</Bullet>
              <Bullet>Encrypted credentials (domain, hosting, database, API keys)</Bullet>
              <Bullet>Delivery notes and instructions</Bullet>
            </ul>

            <SubHeading>9.2 Buyer Review Period</SubHeading>
            <p className="mt-2">
              Buyers have <strong className="text-white">72 hours</strong> from
              Handover submission to review the delivery, reveal credentials,
              and either confirm receipt or raise a dispute.
            </p>

            <SubHeading>9.3 Escrow Protection</SubHeading>
            <p className="mt-2">
              Once a Buyer confirms receipt, funds remain in escrow for{' '}
              <strong className="text-white">7 days</strong>. During this
              window, either party may raise a dispute. If no dispute is
              raised, funds are released to the Seller's available balance.
            </p>

            <SubHeading>9.4 Dispute Resolution</SubHeading>
            <p className="mt-2">
              If a dispute is raised, WebVault administrators will review
              evidence from both parties and issue a binding decision within{' '}
              <strong className="text-white">48 hours</strong>. Possible
              outcomes include:
            </p>
            <ul className="mt-3 ml-1 space-y-2">
              <Bullet>Release of funds to Seller (dispute rejected)</Bullet>
              <Bullet>Full refund to Buyer (dispute upheld)</Bullet>
              <Bullet>Partial refund and partial release (split decision)</Bullet>
            </ul>
          </Section>

          {/* 10 */}
          <Section id="installment" title="10. Installment Plans">
            <SubHeading>10.1 How Installments Work</SubHeading>
            <p className="mt-2">
              Sellers may offer installment plans for Listings. Buyers pay an
              initial deposit, followed by scheduled payments (typically
              monthly). The number of payments and frequency are displayed at
              checkout.
            </p>

            <SubHeading>10.2 Access During Installments</SubHeading>
            <p className="mt-2">
              Until the final payment is made, the Seller may retain certain
              critical assets (e.g., domain control, hosting access) as
              collateral. The Buyer receives access to agreed-upon portions of
              the Handover progressively as payments are made.
            </p>

            <SubHeading>10.3 Missed Payments</SubHeading>
            <p className="mt-2">
              If a Buyer misses an installment payment, the following process
              applies:
            </p>
            <div className="mt-4 space-y-2">
              <InstallmentStep
                day="Day 0"
                title="Payment Overdue"
                body="Buyer and Seller are notified. A 5-day grace period begins."
              />
              <InstallmentStep
                day="Day 5"
                title="Grace Period Expired"
                body="Seller may suspend the Buyer's access to Handover credentials and pending deliveries."
              />
              <InstallmentStep
                day="Day 5–35"
                title="Restoration Window"
                body="Buyer has 30 days to resume payments and restore access. The plan remains active."
              />
              <InstallmentStep
                day="Day 35+"
                title="Termination"
                body="If no payment is received within 30 days of suspension, the agreement is terminated. Buyer forfeits access and any payments made."
                highlight
              />
            </div>
            <p className="mt-4">
              By starting an installment plan, you acknowledge and agree to
              these terms, including the possibility of access suspension for
              non-payment.
            </p>
          </Section>

          {/* 11 */}
          <Section id="rental" title="11. Rental Terms">
            <SubHeading>11.1 Rental Period</SubHeading>
            <p className="mt-2">
              Rentals are for a fixed period (e.g., 30 days) starting from the
              date of payment confirmation. The rental period is displayed at
              checkout.
            </p>

            <SubHeading>11.2 Access & Restrictions</SubHeading>
            <p className="mt-2">
              Renters receive access to the Listing for the rental period only.
              Rental does <strong className="text-white">not</strong> transfer
              ownership. Renters may not:
            </p>
            <ul className="mt-3 ml-1 space-y-2">
              <Bullet>Resell, sublicense, or redistribute the Listing.</Bullet>
              <Bullet>Claim ownership of the Listing or its intellectual property.</Bullet>
              <Bullet>Continue using the Listing after the rental period expires.</Bullet>
            </ul>

            <SubHeading>11.3 Expiry & Renewal</SubHeading>
            <p className="mt-2">
              Access automatically expires at the end of the rental period.
              Buyers may renew by making another rental payment, subject to
              availability.
            </p>
          </Section>

          {/* 12 */}
          <Section id="refunds" title="12. Refunds & Disputes">
            <SubHeading>12.1 Refund Policy</SubHeading>
            <p className="mt-2">
              Refunds are issued in accordance with the{' '}
              <strong className="text-white">
                Federal Competition and Consumer Protection Act 2018 (FCCPA)
              </strong>
              . Specifically:
            </p>
            <ul className="mt-3 ml-1 space-y-2">
              <Bullet>
                If a Seller fails to deliver a Handover as described, the Buyer
                is entitled to a full refund.
              </Bullet>
              <Bullet>
                If a Handover is materially different from the Listing
                description, the Buyer may request a refund or partial refund.
              </Bullet>
              <Bullet>
                If a dispute is resolved in the Buyer's favour, funds are
                returned via Paystack within 5–10 business days.
              </Bullet>
              <Bullet>
                Refunds are not available for change of mind after Handover
                confirmation.
              </Bullet>
            </ul>

            <SubHeading>12.2 Dispute Process</SubHeading>
            <p className="mt-2">
              To raise a dispute:
            </p>
            <ol className="mt-3 ml-1 space-y-2">
              <NumberedItem n="1">
                Log in to your account and navigate to the Order.
              </NumberedItem>
              <NumberedItem n="2">
                Click "Raise Dispute" and provide a detailed reason.
              </NumberedItem>
              <NumberedItem n="3">
                Submit any supporting evidence (screenshots, messages).
              </NumberedItem>
              <NumberedItem n="4">
                WebVault administrators will review and respond within 48 hours.
              </NumberedItem>
            </ol>

            <SubHeading>12.3 No Chargebacks</SubHeading>
            <p className="mt-2">
              You agree not to initiate chargebacks for legitimate purchases.
              Doing so may result in account suspension and permanent ban.
              Disputes must be resolved through our internal process.
            </p>
          </Section>

          {/* 13 */}
          <Section id="ip" title="13. Intellectual Property">
            <SubHeading>13.1 Platform IP</SubHeading>
            <p className="mt-2">
              All content on the Platform (excluding User Content) — including
              logos, design, code, and documentation — is owned by WebVault and
              protected by Nigerian and international intellectual property
              laws.
            </p>

            <SubHeading>13.2 Seller IP</SubHeading>
            <p className="mt-2">
              Sellers retain ownership of their Listings and any intellectual
              property therein. By listing on WebVault, Sellers grant us a
              non-exclusive, worldwide, royalty-free licence to display,
              promote, and distribute their Listings on the Platform.
            </p>

            <SubHeading>13.3 Buyer IP</SubHeading>
            <p className="mt-2">
              Buyers who purchase Listings acquire ownership of the Listing
              assets as described in the Handover. Buyers may not resell or
              redistribute Listings without permission from the original
              Seller.
            </p>

            <SubHeading>13.4 Copyright Infringement</SubHeading>
            <p className="mt-2">
              If you believe your intellectual property rights have been
              infringed on the Platform, please contact us at{' '}
              <span className="text-indigo-400">legal@webvault.online</span>{' '}
              with details.
            </p>
          </Section>

          {/* 14 */}
          <Section id="prohibited" title="14. Prohibited Conduct">
            <p>You may not use the Platform to:</p>
            <ul className="mt-4 ml-1 space-y-2">
              <Bullet>Violate any applicable law or regulation.</Bullet>
              <Bullet>Infringe on intellectual property rights.</Bullet>
              <Bullet>Distribute malware, viruses, or harmful code.</Bullet>
              <Bullet>Engage in fraud, phishing, or identity theft.</Bullet>
              <Bullet>Harass, abuse, or threaten other Users.</Bullet>
              <Bullet>Manipulate prices, reviews, or ratings.</Bullet>
              <Bullet>Circumvent platform fees by conducting transactions off-platform.</Bullet>
              <Bullet>Use automated tools to scrape or overload the Platform.</Bullet>
              <Bullet>Impersonate WebVault or its representatives.</Bullet>
              <Bullet>Engage in any activity that disrupts the Platform's operation.</Bullet>
            </ul>
          </Section>

          {/* 15 */}
          <Section id="liability" title="15. Liability & Indemnification">
            <SubHeading>15.1 Limitation of Liability</SubHeading>
            <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/5 p-5">
              <p className="text-sm font-semibold text-red-300">
                ⚠️ Please Read Carefully
              </p>
              <p className="mt-2 text-sm leading-6 text-red-200/80">
                To the maximum extent permitted by Nigerian law, WebVault shall
                not be liable for any indirect, incidental, special,
                consequential, or punitive damages, including but not limited
                to loss of profits, data, or business opportunities, arising
                from your use of the Platform.
              </p>
              <p className="mt-3 text-sm leading-6 text-red-200/80">
                Our total aggregate liability to you for any claim arising out
                of or relating to these Terms shall not exceed the greater of:
                (a) the total amount you paid to WebVault in the 12 months
                preceding the claim, or (b) ₦100,000 (One Hundred Thousand
                Naira).
              </p>
            </div>

            <SubHeading>15.2 Seller-Buyer Transactions</SubHeading>
            <p className="mt-2">
              WebVault acts as an intermediary marketplace. We are not a party
              to the transaction between Buyers and Sellers. We do not
              guarantee the quality, safety, or legality of Listings, the
              truthfulness of descriptions, or the ability of Sellers to
              deliver.
            </p>

            <SubHeading>15.3 Indemnification</SubHeading>
            <p className="mt-2">
              You agree to indemnify, defend, and hold harmless WebVault and
              its officers, directors, employees, and agents from any claims,
              damages, losses, liabilities, costs, and expenses (including
              legal fees) arising from:
            </p>
            <ul className="mt-3 ml-1 space-y-2">
              <Bullet>Your violation of these Terms.</Bullet>
              <Bullet>Your violation of any third-party rights.</Bullet>
              <Bullet>Any content you upload to the Platform.</Bullet>
              <Bullet>Any transaction you enter into with another User.</Bullet>
            </ul>
          </Section>

          {/* 16 */}
          <Section id="termination" title="16. Termination">
            <SubHeading>16.1 Termination by You</SubHeading>
            <p className="mt-2">
              You may terminate your account at any time by contacting support.
              Termination does not relieve you of any obligations incurred
              prior to termination, including payment obligations or ongoing
              installment plans.
            </p>

            <SubHeading>16.2 Termination by WebVault</SubHeading>
            <p className="mt-2">
              We may suspend or terminate your account immediately, without
              prior notice, if:
            </p>
            <ul className="mt-3 ml-1 space-y-2">
              <Bullet>You violate these Terms or applicable law.</Bullet>
              <Bullet>You engage in fraudulent or deceptive practices.</Bullet>
              <Bullet>Your account poses a security risk to the Platform or other Users.</Bullet>
              <Bullet>We are required to do so by law.</Bullet>
            </ul>

            <SubHeading>16.3 Effect of Termination</SubHeading>
            <p className="mt-2">
              Upon termination, your right to use the Platform ceases
              immediately. We may delete your data in accordance with our
              Privacy Policy, subject to legal retention obligations.
            </p>
          </Section>

          {/* 17 */}
          <Section id="governing" title="17. Governing Law & Dispute Resolution">
            <SubHeading>17.1 Governing Law</SubHeading>
            <p className="mt-2">
              These Terms shall be governed by and construed in accordance
              with the laws of the Federal Republic of Nigeria, without regard
              to conflict of law principles.
            </p>

            <SubHeading>17.2 Dispute Resolution</SubHeading>
            <p className="mt-2">
              Any dispute arising out of or relating to these Terms shall be
              resolved as follows:
            </p>
            <ol className="mt-3 ml-1 space-y-2">
              <NumberedItem n="1">
                <strong className="text-white">Negotiation:</strong> The
                parties shall first attempt to resolve the dispute through
                good-faith negotiation.
              </NumberedItem>
              <NumberedItem n="2">
                <strong className="text-white">Mediation:</strong> If
                negotiation fails, the parties shall submit the dispute to
                mediation in Lagos, Nigeria.
              </NumberedItem>
              <NumberedItem n="3">
                <strong className="text-white">Arbitration:</strong> If
                mediation fails, the dispute shall be resolved by binding
                arbitration in accordance with the Arbitration and Mediation
                Act 2023, with the seat of arbitration in Lagos, Nigeria.
              </NumberedItem>
            </ol>

            <SubHeading>17.3 Consumer Complaints</SubHeading>
            <p className="mt-2">
              Nothing in this section prevents you from lodging a complaint
              with the Federal Competition and Consumer Protection Commission
              (FCCPC) in accordance with the FCCPA 2018.
            </p>
          </Section>

          {/* 18 */}
          <Section id="general" title="18. General Provisions">
            <SubHeading>18.1 Entire Agreement</SubHeading>
            <p className="mt-2">
              These Terms, together with our Privacy Policy, constitute the
              entire agreement between you and WebVault concerning your use of
              the Platform.
            </p>

            <SubHeading>18.2 Severability</SubHeading>
            <p className="mt-2">
              If any provision of these Terms is held to be invalid or
              unenforceable, the remaining provisions shall continue in full
              force and effect.
            </p>

            <SubHeading>18.3 Waiver</SubHeading>
            <p className="mt-2">
              Our failure to enforce any right or provision of these Terms
              shall not constitute a waiver of that right or provision.
            </p>

            <SubHeading>18.4 Assignment</SubHeading>
            <p className="mt-2">
              You may not assign or transfer these Terms without our prior
              written consent. We may assign our rights and obligations
              without restriction.
            </p>

            <SubHeading>18.5 Changes to Terms</SubHeading>
            <p className="mt-2">
              We may update these Terms from time to time. Material changes
              will be notified via email or a prominent notice on the Platform.
              Continued use of the Platform after changes constitutes
              acceptance of the revised Terms.
            </p>

            <SubHeading>18.6 Contact</SubHeading>
            <p className="mt-2">
              For questions about these Terms, contact us at:
            </p>
            <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950 p-5">
              <p className="text-sm text-slate-400">
                <span className="font-medium text-white">WebVault Legal</span>
                <br />
                Email: legal@webvault.online
                <br />
                Website: webvault.online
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
              <Link to="/terms" className="text-indigo-400">
                Terms of Service
              </Link>
              <Link to="/privacy" className="text-slate-400 hover:text-white">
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

function NumberedItem({ n, children }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-xs font-bold text-indigo-400">
        {n}
      </span>
      <span>{children}</span>
    </li>
  )
}

function Definition({ term, body }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
      <p className="font-semibold text-white">{term}</p>
      <p className="mt-1 text-sm text-slate-400">{body}</p>
    </div>
  )
}

function InstallmentStep({ day, title, body, highlight = false }) {
  return (
    <div
      className={`rounded-lg border p-4 ${
        highlight
          ? 'border-red-500/30 bg-red-500/5'
          : 'border-slate-800 bg-slate-900/50'
      }`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
            highlight
              ? 'bg-red-500/20 text-red-300'
              : 'bg-indigo-500/10 text-indigo-400'
          }`}
        >
          {day}
        </span>
        <p
          className={`text-sm font-semibold ${
            highlight ? 'text-red-300' : 'text-white'
          }`}
        >
          {title}
        </p>
      </div>
      <p className="mt-2 text-sm text-slate-400">{body}</p>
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

export default TermsOfService
