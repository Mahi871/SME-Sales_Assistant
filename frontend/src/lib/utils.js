import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs) => twMerge(clsx(inputs));

export const formatEuro = (n, opts = {}) => "€" + n.toLocaleString("en-US", { maximumFractionDigits: 2, ...opts });

export const formatDate = (iso, opts = { month: "short", day: "numeric", year: "numeric" }) =>
  new Date(iso).toLocaleDateString("en-US", opts);

export const daysUntil = (iso) => Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 86400000));

export const timeNow = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
