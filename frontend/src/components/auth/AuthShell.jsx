/** Centered, minimal frame shared by the sign-in and sign-up screens. */
export function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 flex flex-col items-center text-center">
            <img src="/logo.svg" alt="" className="h-11 w-11" />
            <p className="mt-3 text-sm font-semibold text-slate-900">Vodafone</p>
            <p className="text-xs text-slate-500">SME Sales Assistant</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-8 py-8 shadow-sm">
            <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>

          {footer && <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>}
        </div>
      </main>
      <footer className="pb-6 text-center text-xs text-slate-400">© {new Date().getFullYear()} Vodafone SME Sales Assistant</footer>
    </div>
  );
}

/** Inline error / warning message used inside the auth forms. */
export function FormAlert({ tone = "error", children }) {
  const styles = tone === "warning" ? "border-amber-200 bg-amber-50 text-amber-800" : "border-red-200 bg-red-50 text-red-700";
  return (
    <div role="alert" className={`mb-4 rounded-lg border px-3 py-2.5 text-sm ${styles}`}>
      {children}
    </div>
  );
}
