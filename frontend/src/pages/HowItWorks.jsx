import { Link } from 'react-router-dom'
import { 
  ShoppingCart, 
  Briefcase, 
  ArrowRight, 
  Lightbulb, 
  Lock, 
  ArrowRightLeft, 
  ClipboardList, 
  Star,
  Plus
} from 'lucide-react'
import Navbar from '../components/Navbar'

function HowItWorks() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-14">

        {/* Hero */}
        <div className="text-center">
          <p className="text-sm font-medium text-indigo-400">
            Getting Started
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
            How WebVault Works
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-400">
            A marketplace where you can buy, rent, or pay in installments
            for fully-built websites — and where developers turn their
            unused projects into income.
          </p>
        </div>

        {/* Two big CTAs */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Link
            to="/register"
            className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-6 transition hover:border-indigo-500/60"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
              <ShoppingCart className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-bold">I want to buy</h2>
            <p className="mt-2 text-sm text-slate-400">
              Browse listings, choose your payment method, and get instant access.
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-indigo-400">
              Create a buyer account <ArrowRight className="h-4 w-4" />
            </p>
          </Link>

          <Link
            to="/register"
            className="rounded-2xl border border-green-500/30 bg-green-500/5 p-6 transition hover:border-green-500/60"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
              <Briefcase className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-bold">I want to sell</h2>
            <p className="mt-2 text-sm text-slate-400">
              List your website, set your price, and get paid directly to your bank.
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-green-400">
              Create a seller account <ArrowRight className="h-4 w-4" />
            </p>
          </Link>
        </div>

        {/* ═══════════════════════════════════════ */}
        {/* FOR BUYERS                              */}
        {/* ═══════════════════════════════════════ */}
        <section className="mt-16">
          <div className="mb-8">
            <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
              For Buyers
            </span>
            <h2 className="mt-3 text-3xl font-bold">Your journey as a buyer</h2>
            <p className="mt-2 text-slate-400">
              From discovery to ownership — 5 simple steps.
            </p>
          </div>

          <div className="space-y-4">
            <StepCard
              number="1"
              title="Browse the marketplace"
              body="Use search, categories, and filters to find the perfect website. Preview live demos and inspect technologies before you commit."
              color="blue"
            />
            <StepCard
              number="2"
              title="Pick your payment method"
              body="Every listing offers three options: buy outright, rent month-to-month, or pay in installments. Prices are shown upfront in USD."
              color="blue"
            />
            <StepCard
              number="3"
              title="Checkout securely with Paystack"
              body="USD prices are converted to NGN at live exchange rates. You'll see the exact amount before you pay. Paystack handles card, transfer, and USSD."
              color="blue"
            />
            <StepCard
              number="4"
              title="Instant access after payment"
              body="As soon as payment is confirmed, you'll receive the live URL, source code (if applicable), and full handover instructions from the seller."
              color="blue"
            />
            <StepCard
              number="5"
              title="Leave a review"
              body="After 7 days (for rentals) or immediately (for purchases), you can rate the seller and help other buyers make informed decisions."
              color="blue"
            />
          </div>

          <div className="mt-6 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-blue-400">
              <Lightbulb className="h-4 w-4" /> Pro tip
            </p>
            <p className="mt-2 text-sm text-slate-300">
              Check the seller's public profile and reviews before buying.
              Trusted sellers with 4+ stars are your safest bet.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/"
              className="inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Browse Marketplace
            </Link>
            <Link
              to="/sellers"
              className="inline-flex rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-indigo-500 hover:text-white"
            >
              View Top Sellers
            </Link>
          </div>
        </section>

        {/* ═══════════════════════════════════════ */}
        {/* FOR SELLERS                             */}
        {/* ═══════════════════════════════════════ */}
        <section className="mt-20">
          <div className="mb-8">
            <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">
              For Sellers
            </span>
            <h2 className="mt-3 text-3xl font-bold">Your journey as a seller</h2>
            <p className="mt-2 text-slate-400">
              Turn your unused projects into real income.
            </p>
          </div>

          <div className="space-y-4">
            <StepCard
              number="1"
              title="Create a seller account"
              body="Sign up and select 'Seller' or 'Both' as your role. This unlocks the seller dashboard immediately."
              color="green"
            />
            <StepCard
              number="2"
              title="List your website"
              body="Add a title, description, preview image, technologies, and features. Set three prices: buy, rental, and installment."
              color="green"
            />
            <StepCard
              number="3"
              title="Get discovered"
              body="Your listing appears in search results immediately. Featured listings get premium placement on the homepage."
              color="green"
            />
            <StepCard
              number="4"
              title="Buyer pays via Paystack"
              body="When someone buys, we handle the entire payment flow. You'll get a notification the moment payment is confirmed."
              color="green"
            />
            <StepCard
              number="5"
              title="Add your bank account"
              body="Link your Nigerian bank account once. Paystack verifies the account name and creates a secure recipient ID."
              color="green"
            />
            <StepCard
              number="6"
              title="Request payouts"
              body="Your available balance appears in the Earnings dashboard. Request a payout anytime — WebVault takes only 10% commission."
              color="green"
            />
          </div>

          {/* Commission explanation */}
          <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold">How earnings work</h3>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-lg bg-slate-950 px-5 py-3">
                <span className="text-sm text-slate-400">Buyer pays</span>
                <span className="font-semibold text-white">$1,500.00</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-950 px-5 py-3">
                <span className="text-sm text-slate-400">
                  WebVault commission (10%)
                </span>
                <span className="font-semibold text-red-400">− $150.00</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-green-500/20 bg-green-500/5 px-5 py-3">
                <span className="text-sm font-medium text-white">
                  You receive
                </span>
                <span className="text-lg font-bold text-green-400">
                  $1,350.00
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Payouts are processed via Paystack Transfer. Funds typically
              arrive in your bank within 1–2 business days of approval.
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-green-500/20 bg-green-500/5 p-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-green-400">
              <Lightbulb className="h-4 w-4" /> Pro tip
            </p>
            <p className="mt-2 text-sm text-slate-300">
              The more sales you complete and the more 5-star reviews you
              collect, the higher you rank in the "Top Sellers" section —
              which means more visibility and more sales.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="inline-flex rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-500"
            >
              Become a Seller
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-indigo-500 hover:text-white"
            >
              Seller Dashboard
            </Link>
          </div>
        </section>

        {/* ═══════════════════════════════════════ */}
        {/* TRUST & SECURITY                        */}
        {/* ═══════════════════════════════════════ */}
        <section className="mt-20">
          <h2 className="text-3xl font-bold">Trust & security</h2>
          <p className="mt-2 text-slate-400">
            Built for real money from day one.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <FeatureCard
              icon={Lock}
              title="Paystack-secured payments"
              body="Every transaction is processed through Paystack — Nigeria's most trusted payment gateway. We never see or store your card details."
            />
            <FeatureCard
              icon={ArrowRightLeft}
              title="Live currency conversion"
              body="USD prices are converted to NGN at live rates. You always see the exact amount you'll pay before completing checkout."
            />
            <FeatureCard
              icon={ClipboardList}
              title="Full audit trail"
              body="Every important action — from listings to payments to payouts — is logged and traceable. Disputes are resolved fast."
            />
            <FeatureCard
              icon={Star}
              title="Verified reviews"
              body="Only buyers who complete a real transaction can leave a review. No fake ratings, no anonymous feedback."
            />
          </div>
        </section>

        {/* ═══════════════════════════════════════ */}
        {/* FAQ                                     */}
        {/* ═══════════════════════════════════════ */}
        <section className="mt-20">
          <h2 className="text-3xl font-bold">Frequently asked questions</h2>

          <div className="mt-8 space-y-4">
            <FaqItem
              q="What's the difference between buying, renting, and installments?"
              a="Buying gives you full ownership forever. Renting gives you access for a set period (usually monthly). Installments split the full purchase price into smaller payments over time — you own it after the final payment."
            />
            <FaqItem
              q="How is the price converted from USD to NGN?"
              a="We fetch the live USD → NGN rate from a trusted exchange rate API at the moment of checkout. The exact amount you'll pay in Naira is shown before you click 'Pay Now'."
            />
            <FaqItem
              q="What payment methods does Paystack accept?"
              a="Card (Visa, Mastercard, Verve), bank transfer, USSD, and Opay. All Nigerian banks are supported."
            />
            <FaqItem
              q="When can I review a seller?"
              a="For purchases and installment purchases — immediately after payment is confirmed. For rentals — 7 days after the rental starts, so you have time to experience the website."
            />
            <FaqItem
              q="How do sellers get paid?"
              a="Sellers link a Nigerian bank account. Once a buyer's payment settles, the seller can request a payout. WebVault approves it and Paystack transfers the funds to the seller's bank within 1–2 business days."
            />
            <FaqItem
              q="What commission does WebVault charge?"
              a="10% of every sale. This covers payment processing, hosting, security, admin tools, and platform maintenance. Sellers keep 90%."
            />
            <FaqItem
              q="Can I cancel an order?"
              a="Yes — pending orders can be cancelled by the buyer at any time. Once payment is complete, orders cannot be cancelled (but disputes can be raised)."
            />
            <FaqItem
              q="Are my listings protected?"
              a="Yes. Once a website is sold, rented, or placed on installment, it's automatically locked from further edits or deletion by the seller. This protects buyer rights."
            />
          </div>
        </section>

        {/* ═══════════════════════════════════════ */}
        {/* FINAL CTA                               */}
        {/* ═══════════════════════════════════════ */}
        <section className="mt-20 rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 p-10 text-center">
          <h2 className="text-3xl font-bold">Ready to get started?</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-400">
            Join the marketplace where digital assets change hands safely,
            quickly, and profitably.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-500"
            >
              Create Free Account
            </Link>
            <Link
              to="/"
              className="inline-flex rounded-lg border border-slate-700 px-6 py-3 font-semibold text-slate-300 transition hover:border-indigo-500 hover:text-white"
            >
              Browse Marketplace
            </Link>
          </div>
        </section>

      </main>
    </div>
  )
}

// ─────────────────────────────────────────────
// SUBCOMPONENTS
// ─────────────────────────────────────────────

function StepCard({ number, title, body, color = 'blue' }) {
  const colors = {
    blue: 'border-blue-500/20 bg-blue-500/5 text-blue-400',
    green: 'border-green-500/20 bg-green-500/5 text-green-400',
    indigo: 'border-indigo-500/20 bg-indigo-500/5 text-indigo-400',
  }

  return (
    <div className={`flex gap-4 rounded-2xl border p-5 ${colors[color]}`}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-950 font-bold">
        {number}
      </div>
      <div>
        <h3 className="font-semibold text-white">{title}</h3>
        <p className="mt-1.5 text-sm leading-6 text-slate-400">{body}</p>
      </div>
    </div>
  )
}

// Updated to accept an SVG React component as the 'icon' prop
function FeatureCard({ icon: Icon, title, body }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-indigo-400">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3 font-semibold text-white">{title}</h3>
      <p className="mt-1.5 text-sm leading-6 text-slate-400">{body}</p>
    </div>
  )
}

function FaqItem({ q, a }) {
  return (
    <details className="group rounded-2xl border border-slate-800 bg-slate-900 p-5 open:border-indigo-500/30">
      <summary className="flex cursor-pointer items-center justify-between font-semibold text-white">
        {q}
        <Plus className="h-5 w-5 text-slate-500 transition-transform duration-300 group-open:rotate-45" />
      </summary>
      <p className="mt-3 text-sm leading-6 text-slate-400">{a}</p>
    </details>
  )
}

export default HowItWorks
