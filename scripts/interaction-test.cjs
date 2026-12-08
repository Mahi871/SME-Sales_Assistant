/** End-to-end interaction checks against the running dev server. */
const path = require("path");
const PW = process.env.PW_DIR || "/tmp/pw/node_modules";
const { chromium } = require(path.join(PW, "playwright-core"));
const sparticuz = require(path.join(PW, "@sparticuz/chromium"));
const BASE = process.env.BASE || "http://localhost:5173";
let pass = 0, fail = 0;
const check = async (name, fn) => { try { await fn(); console.log("PASS", name); pass++; } catch (e) { console.log("FAIL", name, "-", e.message.split("\n")[0]); fail++; } };
const expectText = async (page, text, timeout = 4000) => page.getByText(text, { exact: false }).first().waitFor({ timeout });

(async () => {
  const browser = await chromium.launch({ executablePath: await sparticuz.executablePath(), args: sparticuz.args.filter((a) => !a.includes("single-process")) });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && !/(401|404|409|423)/.test(m.text()) && errors.push(m.text()));

  const signIn = async (email = "john.smith@vodafone.com", password = "Demo@1234") => {
    await page.goto(BASE + "/login");
    await page.fill("#email", email);
    await page.fill("#password", password);
    await page.click("[data-testid=button-login]");
    await expectText(page, "Seller Workflow");
  };
  const api = (method, url, body) =>
    page.evaluate(async ([m, u, b]) => {
      const r = await fetch(u, { method: m, headers: { "Content-Type": "application/json" }, body: b ? JSON.stringify(b) : undefined });
      return { status: r.status, body: await r.json().catch(() => ({})) };
    }, [method, url, body]);

  // ---------------- Authentication ----------------
  await check("signed-out visitor sees the login screen", async () => {
    await page.goto(BASE + "/leads");
    await expectText(page, "Enter your email and password to continue");
  });
  await check("API refuses requests without a session (401)", async () => {
    const r = await api("GET", "/api/leads");
    if (r.status !== 401) throw new Error("got " + r.status);
  });
  await check("wrong password shows an error", async () => {
    await page.goto(BASE + "/login");
    await page.fill("#email", "john.smith@vodafone.com");
    await page.fill("#password", "wrong-pass1");
    await page.click("[data-testid=button-login]");
    await expectText(page, "Invalid email or password");
  });
  await check("demo user signs in", async () => signIn());
  await check("clicking the sidebar user opens My Profile", async () => {
    await page.click("[data-testid=sidebar-profile]");
    await expectText(page, "Your account details and activity");
    const name = await page.textContent("[data-testid=profile-name]");
    if (name !== "John Smith") throw new Error(name);
  });
  await check("profile edit saves and updates the sidebar", async () => {
    await page.fill("#p-fullName", "John A. Smith");
    await page.click("[data-testid=button-save-profile]");
    await expectText(page, "Profile updated");
    await page.waitForFunction(() => document.querySelector("[data-testid=sidebar-profile]")?.textContent.includes("John A. Smith"));
    await page.fill("#p-fullName", "John Smith");
    await page.click("[data-testid=button-save-profile]");
    await page.waitForFunction(() => document.querySelector("[data-testid=profile-name]")?.textContent === "John Smith");
  });
  await check("register a new user, see their profile, sign out", async () => {
    await page.click("[data-testid=button-logout]");
    await expectText(page, "Enter your email and password to continue");
    await page.goto(BASE + "/register");
    await page.fill("#fullName", "Priya Sharma");
    await page.fill("#reg-email", "priya@example.com");
    await page.fill("#reg-password", "Secret123");
    await page.fill("#confirm", "Secret123");
    await page.click("[data-testid=button-register]");
    await page.waitForFunction(() => document.querySelector("[data-testid=profile-name]")?.textContent === "Priya Sharma");
    await expectText(page, "PS");
  });
  await check("duplicate email is rejected", async () => {
    const r = await api("POST", "/api/auth/register", { fullName: "X Y", email: "PRIYA@example.com", password: "Secret123" });
    if (r.status !== 409) throw new Error("got " + r.status);
  });
  await check("change password, sign in with the new one", async () => {
    await page.fill("#cur-pw", "Secret123");
    await page.fill("#new-pw", "Newer4567");
    await page.fill("#conf-pw", "Newer4567");
    await page.getByRole("button", { name: "Update Password" }).click();
    await expectText(page, "Password changed");
    await page.click("[data-testid=button-logout]");
    await signIn("priya@example.com", "Newer4567");
  });
  await check("settings are private to each user", async () => {
    const r = await api("GET", "/api/settings");
    if (r.body.profile.email !== "priya@example.com") throw new Error(JSON.stringify(r.body.profile));
  });
  await check("account locks after 5 failed attempts", async () => {
    await api("POST", "/api/auth/logout");
    let last;
    for (let i = 0; i < 6; i++) last = await api("POST", "/api/auth/login", { email: "priya@example.com", password: "nope-nope1" });
    if (last.status !== 423) throw new Error("got " + last.status);
  });
  await check("demo user signs back in", async () => signIn());

  // ---------------- Application ----------------
  await check("sidebar navigates to every module", async () => {
    await page.goto(BASE + "/");
    for (const [id, title] of [["leads", "Manage and track"], ["insights", "Discover actionable"], ["generate-prospects", "Upload your lead data"], ["talking-points", "Manage and organize"], ["materials", "Materials Library"], ["analytics", "Performance Overview"], ["settings", "User Profile"], ["home", "Seller Workflow"]]) {
      await page.click(`[data-testid=nav-${id}]`);
      await expectText(page, title);
    }
  });
  await check("home assistant suggestion answers and links to leads", async () => {
    await page.goto(BASE + "/");
    await page.getByText("Show qualified leads with high intent").click();
    await expectText(page, "matching lead");
    await page.getByText("View matching leads").click();
    await expectText(page, "Showing 2 of 8 leads");
  });
  await check("home tabs switch (Leads, Deals)", async () => {
    await page.goto(BASE + "/");
    await page.getByRole("tab", { name: "Deals" }).click();
    await expectText(page, "Pipeline Snapshot");
    await page.getByRole("tab", { name: "Leads" }).click();
    await expectText(page, "All Leads (");
  });
  await check("leads search filters list", async () => {
    await page.goto(BASE + "/leads");
    await page.fill("[data-testid=input-search-leads]", "Anush");
    await expectText(page, "Showing 1 of 8 leads");
  });
  await check("leads intent dropdown filters", async () => {
    await page.goto(BASE + "/leads");
    await page.getByRole("combobox", { name: "Intent" }).click();
    await page.getByRole("option", { name: "Medium Intent" }).click();
    await expectText(page, "Showing 3 of 8 leads");
  });
  await check("add lead dialog validates and creates", async () => {
    await page.goto(BASE + "/leads");
    await page.click("[data-testid=button-add-lead]");
    await page.getByRole("button", { name: "Create Lead" }).click();
    await expectText(page, "Company name is required");
    await page.fill("#companyName", "Test Replica GmbH");
    await page.getByRole("button", { name: "Create Lead" }).click();
    await expectText(page, "Showing 9 of 9 leads");
  });
  await check("lead profile sections + chat", async () => {
    await page.goto(BASE + "/leads/1");
    await page.click("[data-testid=section-competitors]");
    await expectText(page, "Competitive Landscape");
    await page.click("[data-testid=section-outreach]");
    await expectText(page, "Outreach Plan");
    await page.fill("[data-testid=input-lead-chat]", "Who are the competitors?");
    await page.keyboard.press("Enter");
    await expectText(page, "Deutsche Telekom and O2");
  });
  await check("lead profile inline edit saves", async () => {
    await page.goto(BASE + "/leads/2");
    await page.getByLabel("Edit phone").click();
    const input = page.locator("input[autofocus], input:focus").first();
    await input.fill("+49 6151 000000");
    await page.keyboard.press("Enter");
    await expectText(page, "+49 6151 000000");
  });
  await check("unknown lead id shows 404", async () => {
    await page.goto(BASE + "/leads/999");
    await expectText(page, "404 Page Not Found");
  });
  await check("opportunities filter + ROI dialog", async () => {
    await page.goto(BASE + "/sales-deals");
    await expectText(page, "€734,458.8");
    await page.getByLabel("ROI calculator").first().click();
    await expectText(page, "Payback period");
    await page.keyboard.press("Escape");
    await page.fill("input[placeholder='Search opportunities...']", "Huntemann");
    await page.waitForTimeout(300);
    const rows = await page.locator("tbody tr").count();
    if (rows < 1) throw new Error("no rows");
  });
  await check("outreach personalises template for a lead", async () => {
    await page.goto(BASE + "/sales-outreach?lead=3");
    await expectText(page, "Transform Anush GmbH's Retail operations");
    await page.getByRole("button", { name: "Clear" }).click();
    await expectText(page, "Transform [Company Name]'s [Industry]");
  });
  await check("call practice start/stop gives simulated score", async () => {
    await page.goto(BASE + "/sales-outreach/practice");
    await page.click("[data-testid=button-start-practice]");
    await page.waitForTimeout(1300);
    await page.getByRole("button", { name: "Stop" }).click();
    await expectText(page, "Feedback");
    await page.getByRole("button", { name: "Reset Session" }).click();
    await expectText(page, "Ready to practice");
  });
  await check("lead practice-call recording controls", async () => {
    await page.goto(BASE + "/lead/1/practice-call");
    await page.click("[data-testid=button-start-recording]");
    await page.waitForTimeout(1200);
    await page.getByRole("button", { name: "Pause" }).click();
    await expectText(page, "Paused");
    await page.getByRole("button", { name: "Stop" }).click();
    await expectText(page, "mock session");
  });
  await check("sales materials competitive tab", async () => {
    await page.goto(BASE + "/sales-materials");
    await page.getByRole("tab", { name: "Competitive Intelligence" }).click();
    await expectText(page, "Vodafone Positioning");
  });
  await check("materials quick question answers", async () => {
    await page.goto(BASE + "/materials");
    await page.getByText("What IoT solutions do we offer?").click();
    await expectText(page, "IoT Solutions Product Sheet");
  });
  await check("insights type filter", async () => {
    await page.goto(BASE + "/insights");
    await page.getByRole("combobox").click();
    await page.getByRole("option", { name: "Market Opportunity" }).click();
    await expectText(page, "Showing 3 of 7 insights");
  });
  await check("talking points use pitch marks as used", async () => {
    await page.goto(BASE + "/talking-points");
    await expectText(page, "Showing 7 of 7");
    await page.getByRole("button", { name: "Use This Pitch" }).first().click();
    await expectText(page, "Pitch marked as used");
  });
  await check("generate prospects from csv", async () => {
    await page.goto(BASE + "/generate-prospects");
    await page.setInputFiles("[data-testid=input-lead-file]", { name: "leads.csv", mimeType: "text/csv", buffer: Buffer.from("company,industry,location\nA,Healthcare,Kiel\nB,Retail,Mainz\nC,Retail,Mainz\nD,Healthcare,Kiel") });
    await page.click("[data-testid=button-generate]");
    await expectText(page, "Similar Prospects", 6000);
  });
  await check("data sources sync + tabs", async () => {
    await page.goto(BASE + "/data-sources");
    await page.getByRole("button", { name: "Sync", exact: true }).first().click();
    await expectText(page, "Syncing Salesforce CRM");
    await page.getByRole("tab", { name: "Monitoring" }).click();
    await expectText(page, "Sync Activity");
    await page.getByRole("tab", { name: "Settings" }).click();
    await expectText(page, "Global Sync Settings");
  });
  await check("settings save profile", async () => {
    await page.goto(BASE + "/settings");
    await page.fill("#territory", "Hessen");
    await page.getByRole("button", { name: "Save Profile" }).click();
    await expectText(page, "Profile saved");
  });
  await check("personalized hub toggles persist across reload", async () => {
    await page.goto(BASE + "/personalized");
    await page.locator("button[role=switch]").last().click();
    await page.waitForTimeout(600);
    await page.reload({ waitUntil: "networkidle" });
    const state = await page.locator("button[role=switch]").last().getAttribute("data-state");
    if (state !== "checked") throw new Error("not persisted");
  });
  await check("data survives a backend restart (stored in database)", async () => {
    await page.goto(BASE + "/leads/2");
    await page.fill("[data-testid=input-lead-chat]", "What is the intent score?");
    await page.keyboard.press("Enter");
    await expectText(page, "propensity score of 88/100");
    require("child_process").execSync("/tmp/claude-0/api.sh restart");
    await page.goto(BASE + "/leads");
    await expectText(page, "Showing 9 of 9 leads"); // lead added earlier in this run
    await expectText(page, "Test Replica GmbH");
    await page.goto(BASE + "/leads/2");
    await expectText(page, "What is the intent score?"); // chat history reloaded
    await page.goto(BASE + "/profile");
    await page.waitForFunction(() => document.body.textContent.includes("Leads added"));
  });
  await check("sidebar collapses", async () => {
    await page.goto(BASE + "/");
    await page.getByLabel("Collapse sidebar").click();
    await page.getByLabel("Expand sidebar").click();
  });
  await check("no runtime errors", async () => { if (errors.length) throw new Error(errors.slice(0, 3).join(" | ")); });

  console.log(`\n${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
