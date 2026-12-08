import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { AuthShell, FormAlert } from "@/components/auth/AuthShell";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { login, request } from "@/lib/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [location, navigate] = useLocation();

  // Is the backend reachable? Re-checks every 3 s while it is down.
  const health = useQuery({
    queryKey: ["/api/health"],
    queryFn: () => request("GET", "/api/health"),
    retry: false,
    refetchInterval: (q) => (q.state.status === "error" ? 3000 : false),
  });
  const offline = health.isError;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) return setError("Enter your email and password.");
    setBusy(true);
    try {
      await login(email, password);
      if (location === "/login" || location === "/register") navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Sign in"
      subtitle="Enter your email and password to continue."
      footer={
        <>
          Don't have an account?{" "}
          <Link href="/register" className="font-medium text-[#E60000] hover:underline">
            Create one
          </Link>
        </>
      }
    >
      {offline && (
        <FormAlert tone="warning">
          <span data-testid="backend-offline">Unable to reach the server. Please make sure the backend is running, then try again.</span>
        </FormAlert>
      )}
      {error && !offline && <FormAlert>{error}</FormAlert>}

      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" autoFocus required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <PasswordInput id="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Button type="submit" className="w-full" disabled={busy || offline} data-testid="button-login">
          {busy && <Loader2 className="animate-spin" />} Sign in
        </Button>
      </form>
    </AuthShell>
  );
}
