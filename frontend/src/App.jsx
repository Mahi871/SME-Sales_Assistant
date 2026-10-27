import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { Route, Switch, useLocation } from "wouter";
import { queryClient, useMe } from "@/lib/api";
import { AppLayout } from "@/components/layout/AppLayout";
import { Toaster } from "@/components/ui/toast";
import Home from "@/pages/Home";
import Leads from "@/pages/Leads";
import LeadProfile from "@/pages/LeadProfile";
import GenerateProspects from "@/pages/GenerateProspects";
import SalesDeals from "@/pages/SalesDeals";
import SalesOutreach from "@/pages/SalesOutreach";
import CallPractice from "@/pages/CallPractice";
import LeadPracticeCall from "@/pages/LeadPracticeCall";
import Materials from "@/pages/Materials";
import SalesMaterials from "@/pages/SalesMaterials";
import Insights from "@/pages/Insights";
import TalkingPoints from "@/pages/TalkingPoints";
import Analytics from "@/pages/Analytics";
import Personalized from "@/pages/Personalized";
import DataSources from "@/pages/DataSources";
import SettingsPage from "@/pages/Settings";
import NotFound from "@/pages/NotFound";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Profile from "@/pages/Profile";
import { Loader2 } from "lucide-react";

/** Shows the sign-in screens until a user is authenticated, then the app. */
function AuthGate() {
  const { data: user, isLoading } = useMe();
  const [location, navigate] = useLocation();

  useEffect(() => {
    if (user && (location === "/login" || location === "/register")) navigate("/");
  }, [user, location, navigate]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
      </div>
    );
  }
  if (!user) return location === "/register" ? <Register /> : <Login />;

  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/leads" component={Leads} />
        <Route path="/leads/:id" component={LeadProfile} />
        <Route path="/generate-prospects" component={GenerateProspects} />
        <Route path="/sales-deals" component={SalesDeals} />
        <Route path="/sales-outreach" component={SalesOutreach} />
        <Route path="/sales-outreach/practice" component={CallPractice} />
        <Route path="/lead/:id/practice-call" component={LeadPracticeCall} />
        <Route path="/materials" component={Materials} />
        <Route path="/sales-materials" component={SalesMaterials} />
        <Route path="/insights" component={Insights} />
        <Route path="/talking-points" component={TalkingPoints} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/personalized" component={Personalized} />
        <Route path="/data-sources" component={DataSources} />
        <Route path="/settings" component={SettingsPage} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthGate />
      <Toaster />
    </QueryClientProvider>
  );
}
