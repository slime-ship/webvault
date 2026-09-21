import { useState } from 'react'

function InstallmentConsentModal({ website, onConfirm, onCancel }) {
  const [agreed, setAgreed] = useState(false)

  const handleConfirm = () => {
    if (!agreed) return
    onConfirm()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="border-b border-slate-800 px-6 py-5">
          <h2 className="text-xl font-bold text-white">
            Installment Terms
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Please review before starting this installment plan
          </p>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto px-6 py-5">
          {/* Summary */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              You're about to start an installment plan for:
            </p>
            <p className="mt-2 font-semibold text-white">
              {website.name}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Total: {website.currency} {Number(website.installment_price).toLocaleString()}
            </p>
          </div>

          {/* Terms */}
          <div className="mt-5 space-y-3 text-sm leading-6 text-slate-300">
            <p className="font-semibold text-white">
              By proceeding, you agree that:
            </p>

            <ul className="ml-1 space-y-2.5">
              <li className="flex gap-3">
                <span className="mt-0.5 shrink-0 text-indigo-400">•</span>
                <span>
                  You will make all installment payments on their scheduled dates.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 shrink-0 text-indigo-400">•</span>
                <span>
                  If you miss a payment, you have a{' '}
                  <strong className="text-white">5-day grace period</strong> to catch up.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 shrink-0 text-yellow-400">•</span>
                <span>
                  If the grace period ends without payment, the{' '}
                  <strong className="text-white">seller may suspend your access</strong>{' '}
                  to the website's credentials and handover materials.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 shrink-0 text-red-400">•</span>
                <span>
                  If you do not resume payments within{' '}
                  <strong className="text-white">30 days</strong> of suspension, the
                  agreement will be <strong className="text-white">terminated</strong>,
                  and you will lose access permanently.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 shrink-0 text-slate-500">•</span>
                <span>
                  Payments already made are non-refundable once handover has
                  occurred. Disputes are reviewed by WebVault, and the platform's
                  decision is final.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Consent checkbox */}
        <div className="border-t border-slate-800 px-6 py-5">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-700 bg-slate-950"
            />
            <span className="text-sm leading-6 text-slate-300">
              I have read and agree to the installment terms above. I understand
              that failing to make payments will result in suspension and,
              ultimately, termination of my access to this website.
            </span>
          </label>

          {/* Actions */}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!agreed}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Agree & Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InstallmentConsentModal
