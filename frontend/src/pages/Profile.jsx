import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  Briefcase,
  Calendar,
  Clock,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Save,
  Target,
  User,
  Users,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { logout, request, useMe, useSaveSettings } from "@/lib/api";

const TIMEZONES = ["Europe/Berlin", "Europe/London", "Europe/Paris", "Europe/Madrid", "Europe/Amsterdam", "Asia/Kolkata", "UTC"];
const fmt = (iso) => (iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "—");

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <Icon className="h-4 w-4 shrink-0 text-slate-500" />
      <span className="w-24 shrink-0 text-slate-500">{label}</span>
      <span className="min-w-0 truncate font-medium text-slate-900">{value || "—"}</span>
    </div>
  );
}

export default function Profile() {
  const { data: me } = useMe();
  const { data: stats } = useQuery({ queryKey: ["/api/profile/stats"], queryFn: () => request("GET", "/api/profile/stats") });
  const saveProfile = useSaveSettings("profile");
  const [form, setForm] = useState(null);
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwBusy, setPwBusy] = useState(false);
  const [, navigate] = useLocation();

  useEffect(() => {
    if (me)
      setForm({
        fullName: me.fullName,
        email: me.email,
        phone: me.phone,
        department: me.department,
        territory: me.territory,
        timezone: me.timezone,
      });
  }, [me]);
  if (!me || !form) return null;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const dirty = Object.keys(form).some((k) => form[k] !== me[k]);

  const save = (e) => {
    e.preventDefault();
    saveProfile.mutate(form, {
      onSuccess: () => toast({ title: "Profile updated", description: "Your changes were saved to the database." }),
      onError: (err) => toast({ title: "Could not save profile", description: err.message, variant: "destructive" }),
    });
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) return toast({ title: "New passwords do not match", variant: "destructive" });
    setPwBusy(true);
    try {
      await request("POST", "/api/auth/change-password", { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      toast({ title: "Password changed" });
    } catch (err) {
      toast({ title: "Could not change password", description: err.message, variant: "destructive" });
    } finally {
      setPwBusy(false);
    }
  };

  const signOut = async () => {
    await logout();
    navigate("/login");
  };

  const activity = [
    ["Leads added", stats?.leadsCreated, Users, "text-[#E60000]"],
    ["Opportunities created", stats?.opportunitiesCreated, Target, "text-blue-600"],
    ["Pitches used", stats?.pitchesUsed, Zap, "text-green-600"],
    ["Assistant questions", stats?.assistantQuestions, MessageSquare, "text-purple-600"],
  ];

  return (
    <>
      <PageHeader
        title="My Profile"
        subtitle="Your account details and activity"
        actions={
          <Button variant="secondary" onClick={signOut} data-testid="button-logout">
            <LogOut /> Sign out
          </Button>
        }
      />
      <div className="grid grid-cols-1 gap-6 p-6 xl:grid-cols-3">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#E60000] text-2xl font-semibold text-white">
                {me.initials}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-xl font-bold text-slate-900" data-testid="profile-name">
                  {me.fullName}
                </h2>
                <p className="text-sm text-slate-500">
                  {me.role} · {me.department || "—"}
                </p>
              </div>
            </div>
            <div className="mt-6 space-y-3 border-t border-slate-200 pt-6">
              <Detail icon={Mail} label="Email" value={me.email} />
              <Detail icon={Phone} label="Phone" value={me.phone} />
              <Detail icon={Briefcase} label="Department" value={me.department} />
              <Detail icon={MapPin} label="Territory" value={me.territory} />
              <Detail icon={Clock} label="Timezone" value={me.timezone} />
              <Detail icon={Calendar} label="Member since" value={fmt(me.createdAt)} />
              <Detail icon={User} label="Last sign-in" value={fmt(me.lastLoginAt)} />
            </div>
          </Card>
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-slate-900">Your activity</h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {activity.map(([label, n, Icon, color]) => (
                <div key={label} className="rounded-lg border border-slate-200 p-3">
                  <Icon className={`h-4 w-4 ${color}`} />
                  <div className="mt-2 text-2xl font-bold text-slate-900">{n ?? "–"}</div>
                  <div className="text-xs text-slate-500">{label}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-2">
          <Card className="p-6">
            <h3 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
              <User className="h-5 w-5 text-[#E60000]" /> Edit Profile
            </h3>
            <form onSubmit={save} className="mt-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  ["fullName", "Full Name"],
                  ["email", "Email"],
                  ["phone", "Phone"],
                  ["department", "Department"],
                  ["territory", "Territory"],
                ].map(([k, l]) => (
                  <div key={k} className="grid gap-2">
                    <Label htmlFor={`p-${k}`}>{l}</Label>
                    <Input
                      id={`p-${k}`}
                      type={k === "email" ? "email" : "text"}
                      className="bg-slate-50"
                      value={form[k] ?? ""}
                      onChange={set(k)}
                    />
                  </div>
                ))}
                <div className="grid gap-2">
                  <Label>Timezone</Label>
                  <Select
                    triggerClassName="bg-slate-50"
                    value={form.timezone}
                    onValueChange={(v) => setForm((f) => ({ ...f, timezone: v }))}
                    options={TIMEZONES}
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                {dirty && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      setForm({
                        fullName: me.fullName,
                        email: me.email,
                        phone: me.phone,
                        department: me.department,
                        territory: me.territory,
                        timezone: me.timezone,
                      })
                    }
                  >
                    Cancel
                  </Button>
                )}
                <Button type="submit" disabled={!dirty || saveProfile.isPending} data-testid="button-save-profile">
                  <Save /> Save Profile
                </Button>
              </div>
            </form>
          </Card>

          <Card className="p-6">
            <h3 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
              <KeyRound className="h-5 w-5 text-[#E60000]" /> Change Password
            </h3>
            <form onSubmit={changePassword} className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="grid gap-2">
                <Label htmlFor="cur-pw">Current password</Label>
                <PasswordInput
                  id="cur-pw"
                  autoComplete="current-password"
                  value={pw.currentPassword}
                  onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-pw">New password</Label>
                <PasswordInput
                  id="new-pw"
                  autoComplete="new-password"
                  value={pw.newPassword}
                  onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="conf-pw">Confirm new password</Label>
                <PasswordInput
                  id="conf-pw"
                  autoComplete="new-password"
                  value={pw.confirm}
                  onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
                />
              </div>
              <p className="text-xs text-slate-500 md:col-span-2">At least 8 characters, with a letter and a number.</p>
              <div className="flex justify-end">
                <Button type="submit" disabled={pwBusy || !pw.currentPassword || !pw.newPassword}>
                  <KeyRound /> Update Password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
