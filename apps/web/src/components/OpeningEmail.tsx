'use client'

type Props = {
  playerName: string
  companyName: string
  productName: string
  onContinue: () => void
}

export function OpeningEmail({ playerName, companyName, productName, onContinue }: Props) {
  const domain = companyName.toLowerCase().replace(/\s+/g, '')
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0b1220] px-4 py-10 text-slate-100">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(ellipse at 20% 10%, #1e3a5f 0%, transparent 50%), radial-gradient(ellipse at 80% 90%, #0f766e33 0%, transparent 45%)',
        }}
      />
      <div className="relative w-full max-w-xl animate-[emailIn_0.7s_ease-out]">
        <p className="mb-3 text-xs uppercase tracking-[0.25em] text-teal-400/80">Inbox · First play</p>
        <article className="overflow-hidden rounded-xl border border-slate-600/80 bg-slate-950 shadow-2xl shadow-black/40">
          <header className="flex items-center gap-2 border-b border-slate-700 bg-slate-900 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 text-xs text-slate-400">mail · recruiting@{domain}.example</span>
          </header>
          <div className="space-y-4 px-5 py-6">
            <div className="space-y-1 text-sm text-slate-400">
              <p>
                <span className="text-slate-500">From:</span> Talent · {companyName}
              </p>
              <p>
                <span className="text-slate-500">To:</span> {playerName || 'You'}
              </p>
              <p>
                <span className="text-slate-500">Subject:</span>{' '}
                <span className="text-slate-100">You have an interview — {productName}</span>
              </p>
            </div>
            <div className="space-y-3 border-t border-slate-800 pt-4 text-[15px] leading-relaxed text-slate-200">
              <p>Hi {playerName || 'there'},</p>
              <p>
                Good news — we would like you to interview for Associate Product Manager on{' '}
                <strong className="font-semibold text-teal-200">{productName}</strong> at{' '}
                <strong className="font-semibold text-teal-200">{companyName}</strong>.
              </p>
              <p>
                Please arrive at HQ for conversations with the Product Lead and CPO. Come ready to
                reason about trade-offs, not recite frameworks.
              </p>
              <p className="text-slate-400">— Talent Ops</p>
            </div>
            <button
              type="button"
              onClick={onContinue}
              className="w-full rounded-lg bg-teal-700 px-4 py-3 text-sm font-medium text-white hover:bg-teal-600"
            >
              Head to the office
            </button>
          </div>
        </article>
      </div>
    </main>
  )
}
