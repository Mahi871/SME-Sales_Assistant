import { useState } from "react";
import { Link, useLocation } from "wouter";
import { AlertCircle, Check, Loader2, UserPlus } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { register } from "@/lib/api";
import { cn } from "@/lib/utils";

const RULES = [
  ["At least 8 characters", (p) => p.length >= 8],
  ["Contains a letter", (p) => /[A-Za-z]/.test(p)],
  ["Contains a number", (p) => /\d/.test(p)],
];

export default function Register() {
  const [form, setForm] = useState({ fullName: "", email: "", territory: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [, navigate] = useLocation();
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const rulesOk = RULES.every(([, ok]) => ok(form.password));
  const matches = form.password && form.password === form.confirm;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!rulesOk) return setError("Password does not meet the requirements");
    if (!matches) return setError("Passwords do not match");
    setBusy(true);
    try {
      const { confirm, ...payload } = form;
      await register(payload);
      navigate("/profile");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Set up your Sales Assistant profile."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[#E60000] hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="grid gap-4" noValidate>
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </div>
        )}
        <div className="grid gap-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" autoComplete="name" autoFocus value={form.fullName} onChange={set("fullName")} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="reg-email">Work email</Label>
          <Input
            id="reg-email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={set("email")}
            placeholder="you@company.com"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="territory">
            Territory <span className="font-normal text-slate-500">(optional)</span>
          </Label>
          <Input id="territory" value={form.territory} onChange={set("territory")} placeholder="e.g. Germany" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="reg-password">Password</Label>
          <PasswordInput id="reg-password" autoComplete="new-password" value={form.password} onChange={set("password")} />
          <ul className="grid gap-1 text-xs">
            {RULES.map(([label, ok]) => (
              <li key={label} className={cn("flex items-center gap-1.5", ok(form.password) ? "text-green-600" : "text-slate-500")}>
                <Check className="h-3 w-3" /> {label}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="confirm">Confirm password</Label>
          <PasswordInput id="confirm" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} />
          {form.confirm && !matches && <p className="text-xs text-red-600">Passwords do not match</p>}
        </div>
        <Button type="submit" className="mt-2 w-full" disabled={busy} data-testid="button-register">
          {busy ? <Loader2 className="animate-spin" /> : <UserPlus />} Create account
        </Button>
      </form>
    </AuthShell>
  );
}
