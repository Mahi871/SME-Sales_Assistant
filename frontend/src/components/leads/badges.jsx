import { Badge } from "@/components/ui/badge";

export const intentVariant = (i) => (i === "High" ? "green" : i === "Medium" ? "yellow" : "red");

export const statusVariant = (s) =>
  ({ New: "default", "In Progress": "purple", Qualified: "blue", Converted: "green", Lost: "red" })[s] ?? "default";

export const IntentBadge = ({ level }) => <Badge variant={intentVariant(level)}>{level} Intent</Badge>;

export const StatusBadge = ({ status }) => <Badge variant={statusVariant(status)}>{status}</Badge>;
