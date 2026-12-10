import { QueryClient, useMutation, useQuery } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry: false } },
});

// Plain-language messages for failures that carry no message of their own.
const FALLBACK = {
  network: "Unable to reach the server. Please check that it is running and try again.",
  server: "Something went wrong on our side. Please try again in a moment.",
};

export async function request(method, url, body) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    const err = new Error(FALLBACK.network);
    err.status = 0;
    throw err;
  }
  const data = await res.json().catch(() => ({}));
  // Session missing or expired → drop the signed-in user so the login screen shows.
  if (res.status === 401 && !url.startsWith("/api/auth/")) queryClient.setQueryData(ME_KEY, null);
  if (!res.ok) {
    let message = typeof data.message === "string" ? data.message : "";
    if (data.code === "BACKEND_OFFLINE") message = FALLBACK.network;
    if (!message) message = res.status >= 500 ? FALLBACK.server : "Request failed. Please try again.";
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

const get = (url) => () => request("GET", url);

// ---- Authentication -------------------------------------------------------
export const ME_KEY = ["/api/auth/me"];

/** The signed-in user, or null when signed out. */
export const useMe = () =>
  useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        return await request("GET", "/api/auth/me");
      } catch (e) {
        if (e.status === 401) return null;
        throw e;
      }
    },
    staleTime: Infinity,
  });

function updateSessionCache(user) {
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== ME_KEY[0],
  });
  queryClient.setQueryData(ME_KEY, user);
}

export async function login(email, password) {
  const user = await request("POST", "/api/auth/login", { email, password });
  updateSessionCache(user);
  return user;
}

export async function register(form) {
  const user = await request("POST", "/api/auth/register", form);
  updateSessionCache(user);
  return user;
}

export async function logout() {
  await request("POST", "/api/auth/logout").catch(() => {});
  updateSessionCache(null);
}

export const useLeads = () => useQuery({ queryKey: ["/api/leads"], queryFn: get("/api/leads") });

export const useLead = (id) => useQuery({ queryKey: ["/api/leads", id], queryFn: get(`/api/leads/${id}`) });

export const useInsights = () => useQuery({ queryKey: ["/api/insights"], queryFn: get("/api/insights") });

export const useTalkingPoints = () => useQuery({ queryKey: ["/api/talking-points"], queryFn: get("/api/talking-points") });

export const useOpportunities = () => useQuery({ queryKey: ["/api/opportunities"], queryFn: get("/api/opportunities") });

export const useDataSources = () => useQuery({ queryKey: ["/api/data-sources"], queryFn: get("/api/data-sources"), refetchInterval: 3000 });

export const useSettings = () => useQuery({ queryKey: ["/api/settings"], queryFn: get("/api/settings") });

export const useDashboardStats = () => useQuery({ queryKey: ["/api/dashboard/stats"], queryFn: get("/api/dashboard/stats") });

export const useCreateLead = () =>
  useMutation({
    mutationFn: (lead) => request("POST", "/api/leads", lead),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/leads"] }),
  });

export const useUpdateLead = (id) =>
  useMutation({
    mutationFn: (patch) => request("PATCH", `/api/leads/${id}`, patch),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/leads"] }),
  });

export const useCreateOpportunity = () =>
  useMutation({
    mutationFn: (opp) => request("POST", "/api/opportunities", opp),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/opportunities"] }),
  });

export const useSaveSettings = (section) =>
  useMutation({
    mutationFn: (values) => request("PUT", `/api/settings/${section}`, values),
    onSuccess: (settings) => {
      queryClient.setQueryData(["/api/settings"], settings);
      if (section === "profile") queryClient.invalidateQueries({ queryKey: ME_KEY });
    },
  });
