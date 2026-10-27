import { BarChart3, Brain, Target } from "lucide-react";

/** Two-column frame for the sign-in and sign-up screens. */
export function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-[480px] shrink-0 flex-col justify-between bg-[#E60000] p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="" className="h-10 w-10 rounded-lg ring-2 ring-white/30" />
          <div>
            <div className="text-xl font-bold leading-6">Vodafone</div>
            <div className="text-sm text-red-100">SME Sales Assistant</div>
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-bold leading-tight">Your complete sales command center</h2>
          <ul className="mt-8 space-y-5 text-red-50">
            {[
              [Target, "Prioritise the leads most likely to buy"],
              [Brain, "AI research, talking points and outreach in one place"],
              [BarChart3, "Track pipeline and performance as you go"],
            ].map(([Icon, text]) => (
              <li key={text} className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                  <Icon className="h-5 w-5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-red-100">Data is stored securely in your organisation's database.</p>
      </aside>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <img src="/logo.svg" alt="" className="h-9 w-9" />
            <div className="text-lg font-bold">
              Vodafone <span className="font-normal text-slate-500">SME Sales Assistant</span>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
