const STORAGE_KEY = "cspLite.demo.v3";

const VERTICAL_LABELS = {
  FSI: "FSI",
  CONSUMER: "Consumer",
  TMT: "TMT",
  ENT_LIFE_SCIENCES: "Ent/Life Sciences",
};

const ROUTE_TITLES = {
  dashboard: "CS Manager Dashboard",
  portfolio: "My Portfolio",
  renewals: "Renewal Pipeline",
  risks: "Risk Center",
  ctas: "CTA Center",
  reports: "Reports",
  admin: "Admin",
};

const COHORT_CLASS = {
  STUCK: "stuck",
  TRACTION: "traction",
  VALUE: "value",
  EMBEDDED: "embedded",
};

const CATEGORY_CLASS = {
  RED: "red",
  YELLOW: "yellow",
  GREEN: "green",
};

const baseData = generateMockData();

function generateMockData() {
  const users = [
    { id: "u_mgr", name: "Dana Park", role: "CS_MANAGER", vertical: "ALL" },
    { id: "u_csm_1", name: "Ari Chen", role: "CSM", vertical: "GENERIC" },
    { id: "u_csm_2", name: "Mina Lopez", role: "CSM", vertical: "GENERIC" },
    { id: "u_csm_3", name: "Theo Singh", role: "CSM", vertical: "GENERIC" },
    { id: "u_csm_4", name: "Jules Martin", role: "CSM", vertical: "GENERIC" },
  ];

  const accountPrefixes = [
    "NorthBridge", "Crestline", "VectorTel", "Helix", "Summit", "Nova", "GridWave", "Astra", "SilverOak", "BlueHarbor",
    "Pinnacle", "Everpeak", "Redwood", "IronGate", "Clearline", "BrightPath", "MetroCore", "Orbit", "HarborPoint", "GoldenArc",
    "CoreVista", "Beacon", "Quantum", "Zenith", "Atlas", "Nimbus", "Riverstone", "Skyline", "Stonebridge", "Maplecrest",
  ];
  const accountSuffixes = ["Analytics", "Holdings", "Partners", "Systems", "Networks", "Labs", "Retail", "Capital", "Foods", "Logistics", "Energy", "Group", "Solutions", "Industries", "Health"];
  const sponsorTitles = ["CFO", "VP Finance", "VP Operations", "Head of FP&A", "SVP Strategy", "COO"];
  const riskTypes = ["PRODUCT", "VALUE", "ENGAGEMENT", "COMMERCIAL", "SUPPORT"];
  const interventionTypes = ["EBR", "VALUE_WORKSHOP", "RENEWAL_CALL", "TRAINING", "PULSE_CHECK"];
  const ctaTypes = ["EBR", "RENEWAL", "RISK_MITIGATION", "ADOPTION", "FOLLOW_UP"];
  const playbooks = ["EBR Cadence", "Renewal Stage Progression", "Risk Recovery", "Adoption Recovery", "Executive Alignment"];
  const cohortCycle = ["STUCK", "TRACTION", "VALUE", "EMBEDDED"];
  const accounts = [];
  const risks = [];
  const interventions = [];
  const alerts = [];
  const ctas = [];
  const meetings = [];
  const activityHistory = [];
  const now = new Date();
  const currentYear = now.getFullYear();

  let accountSeq = 1;
  let riskSeq = 1;
  let ctaSeq = 1;
  let alertSeq = 1;
  let interventionSeq = 1;
  let meetingSeq = 1;

  for (const csm of users.filter((u) => u.role === "CSM")) {
    for (let i = 0; i < 25; i += 1) {
      const seed = accountSeq;
      const cohort = cohortCycle[seed % cohortCycle.length];
      const healthBase = 48 + ((seed * 13) % 48);
      const health7dDelta = ((seed * 7) % 17) - 8;
      const healthScore = clamp(Math.round(healthBase + health7dDelta * 0.6), 35, 95);
      const utilizationPct = clamp(32 + ((seed * 11) % 63), 18, 95);
      const licensesPurchased = 45 + ((seed * 9) % 180);
      const licensesActive = Math.max(6, Math.round((licensesPurchased * utilizationPct) / 100));
      const renewalStage = 1 + ((seed * 3) % 5);
      const renewalConfidence = clamp((healthScore * 0.0065) + (renewalStage * 0.06) + ((seed % 7) - 3) * 0.015, 0.32, 0.96);
      const arrUsd = 120000 + ((seed * 32791) % 780000);
      const expectedArr = Math.round(arrUsd * (0.82 + ((seed % 11) * 0.02)));
      const prefix = accountPrefixes[(seed + i) % accountPrefixes.length];
      const suffix = accountSuffixes[(seed * 2 + i) % accountSuffixes.length];
      const name = `${prefix} ${suffix} ${Math.floor((i + 1 + (seed % 3)) / 1)}`;
      const monthOffset = (seed * 2 + i) % 24;
      const dayInMonth = 4 + ((seed * 5) % 23);
      const renewalDate = isoDateUTC(currentYear + Math.floor(monthOffset / 12), monthOffset % 12, dayInMonth);
      const lastEbrDate = dateDaysAgo(20 + ((seed * 9) % 170));
      const lastTouchDays = (seed * 5) % 42;
      const trendLabel = health7dDelta > 3 ? "IMPROVING" : health7dDelta < -3 ? "DECLINING" : "STABLE";
      const forecastCategory = renewalConfidence >= 0.8 ? "GREEN" : renewalConfidence >= 0.6 ? "YELLOW" : "RED";
      const verbalIntent = renewalStage >= 4 && renewalConfidence > 0.72 && seed % 3 !== 0;
      const pastRenewal = new Date(`${renewalDate}T00:00:00`) < new Date();
      let renewalCloseStatus = "OPEN";
      let finalStage = renewalStage;
      let finalExpectedArr = expectedArr;
      if (pastRenewal && seed % 4 === 0) {
        finalStage = 6;
        const closePick = seed % 3;
        renewalCloseStatus = closePick === 0 ? "CLOSED_WON" : closePick === 1 ? "CLOSED_DG" : "CLOSED_LOST";
        if (renewalCloseStatus === "CLOSED_WON") finalExpectedArr = Math.round(arrUsd);
        if (renewalCloseStatus === "CLOSED_DG") finalExpectedArr = Math.round(arrUsd * (0.55 + ((seed % 4) * 0.09)));
        if (renewalCloseStatus === "CLOSED_LOST") finalExpectedArr = 0;
      }
      const healthHistory = buildSeries(7, clamp(healthScore - health7dDelta, 30, 97), health7dDelta / 6, seed);
      const utilizationHistory = buildSeries(7, clamp(utilizationPct - ((seed % 7) - 3), 10, 98), ((seed % 5) - 2) * 0.7, seed + 7).map((v) => clamp(v, 10, 99));
      const sponsorTitle = sponsorTitles[seed % sponsorTitles.length];
      const execSponsorName = `${sampleFirstName(seed)} ${sampleLastName(seed + 3)} (${sponsorTitle})`;
      const stageHistory = buildStageHistory(csm.name, finalStage, seed, renewalCloseStatus);

      const account = {
        id: `a${accountSeq}`,
        name,
        vertical: "GENERIC",
        csmId: csm.id,
        arrUsd,
        renewalDate,
        cohort,
        renewalStage: finalStage,
        renewalCloseStatus,
        healthScore,
        healthTrend: trendLabel,
        health7dDelta,
        renewalConfidence: round2(renewalConfidence),
        licensesPurchased,
        licensesActive,
        utilizationPct: round1(utilizationPct),
        lastEbrDate,
        execSponsor: execSponsorName,
        lastTouchDays,
        openRisks: 0,
        forecastCategory,
        verbalIntent,
        expectedArr: finalExpectedArr,
        healthHistory,
        utilizationHistory,
        stageHistory,
        topSignals: buildTopSignals({ health7dDelta, cohort, renewalDate, renewalStage, utilizationPct, renewalConfidence }),
        contacts: [
          { name: execSponsorName.split(" (")[0], title: sponsorTitle, type: "Exec Sponsor" },
          { name: `${sampleFirstName(seed + 11)} ${sampleLastName(seed + 9)}`, title: "Director Planning", type: "Champion" },
        ],
      };
      accounts.push(account);

      const riskCount = seed % 4 === 0 ? 2 : seed % 3 === 0 ? 1 : 0;
      for (let r = 0; r < riskCount; r += 1) {
        const severity = r === 0 && (seed % 5 === 0 || healthScore < 58) ? "HIGH" : (r % 2 ? "LOW" : "MEDIUM");
        const status = (seed + r) % 6 === 0 ? "MITIGATING" : "OPEN";
        const mitigationPlan = status === "OPEN" && (seed + r) % 5 === 0 ? "" : `Mitigation plan for ${riskTypes[(seed + r) % riskTypes.length].toLowerCase()} risk.`;
        const detectedAt = dateTimeDaysAgo(3 + ((seed + r * 2) % 40), 9 + ((seed + r) % 8));
        risks.push({
          id: `r${riskSeq++}`,
          accountId: account.id,
          riskType: riskTypes[(seed + r) % riskTypes.length],
          severity,
          description: `${riskTypes[(seed + r) % riskTypes.length]} signal detected in weekly review.`,
          mitigationPlan,
          status,
          detectedAt,
          escalatedToCsManager: severity === "HIGH" || (seed + r) % 7 === 0,
        });
      }

      const interventionCount = 1 + (seed % 3);
      for (let j = 0; j < interventionCount; j += 1) {
        interventions.push({
          id: `i${interventionSeq++}`,
          accountId: account.id,
          type: interventionTypes[(seed + j) % interventionTypes.length],
          status: j === 0 ? "COMPLETED" : "PLANNED",
          scheduledDate: dateDaysAgo(30 - ((seed + j * 4) % 28)),
          notes: `Intervention note ${j + 1} for ${account.name}.`,
        });
      }

      const ctaCount = 2 + (seed % 3);
      for (let c = 0; c < ctaCount; c += 1) {
        const createdOffset = 2 + ((seed * 3 + c * 5) % 140);
        const createdAt = dateTimeDaysAgo(createdOffset, 8 + ((seed + c) % 8));
        let status = c === 0 ? "OPEN" : c === 1 ? "IN_PROGRESS" : ((seed + c) % 2 ? "DONE" : "OPEN");
        let closedAt = null;
        if (status === "DONE") {
          const closeLag = 1 + ((seed + c) % 20);
          closedAt = shiftIsoDays(createdAt, closeLag);
          if (new Date(closedAt) > now) closedAt = dateTimeDaysAgo(1 + (seed % 5), 15);
        }
        const dueDate = isoDateFromDate(addDays(new Date(createdAt), 7 + ((seed + c) % 18)));
        const googleTaskSync = (seed + c) % 5 === 0 ? "FAILED" : (seed + c) % 2 === 0 ? "SYNCED" : "NOT_SYNCED";
        const calendarLinked = (seed + c) % 4 === 0;
        const cta = {
          id: `c${ctaSeq++}`,
          accountId: account.id,
          title: `${ctaTypes[(seed + c) % ctaTypes.length].replaceAll("_", " ")} - ${account.name}`,
          type: ctaTypes[(seed + c) % ctaTypes.length],
          priority: healthScore < 60 || c === 0 ? "HIGH" : healthScore < 75 ? "MEDIUM" : "LOW",
          ownerId: csm.id,
          dueDate,
          status,
          source: c % 2 === 0 ? "AUTO" : "MANUAL",
          playbook: playbooks[(seed + c) % playbooks.length],
          notes: `Next step for ${account.name}.`,
          googleTaskSync,
          calendarEventId: calendarLinked ? `gcal-seed-${account.id}-${c}` : null,
          calendarSync: calendarLinked ? "SCHEDULED" : "NOT_SCHEDULED",
          slackBotScheduleHook: "PLANNED",
          createdAt,
          closedAt,
          actionTaken: "",
          history: [
            {
              at: createdAt,
              by: csm.name,
              text: `${ctaCount && c % 2 === 0 ? "Auto-opened" : "Opened"} by ${csm.name} on ${formatShortDateTime(createdAt)}`,
            },
          ],
        };
        ctas.push(cta);

        if (calendarLinked) {
          meetings.push({
            id: `m${meetingSeq++}`,
            accountId: account.id,
            ctaId: cta.id,
            title: `${account.name} - ${cta.type === "EBR" ? "EBR" : "Review"}`,
            type: cta.type === "RENEWAL" ? "Renewal Review" : cta.type === "RISK_MITIGATION" ? "Risk Mitigation" : "Customer Review",
            scheduledAt: shiftIsoDays(createdAt, 5 + ((seed + c) % 14)),
            attendees: [`${slugify(csm.name)}@company.com`, `exec.${slugify(account.name)}@example.com`],
            source: "APP_UI",
            googleCalendarSync: "SYNCED",
            status: "CONFIRMED",
          });
        }
      }

      if (health7dDelta <= -10 || riskCount > 1 || ebrOverdueSeed(lastEbrDate) > 0) {
        alerts.push({
          id: `al${alertSeq++}`,
          accountId: account.id,
          severity: health7dDelta <= -10 ? "HIGH" : "MEDIUM",
          channel: health7dDelta <= -10 ? "#cs-tier4-alerts" : "#cs-tier4-cs-manager",
          acked: seed % 3 === 0,
          message: health7dDelta <= -10
            ? `Health score dropped ${Math.abs(health7dDelta)}pts. Adoption Stage: ${cohort}. CSM: ${csm.name}.`
            : riskCount > 1
              ? "Multiple open risks require review."
              : "EBR overdue for scheduled cadence.",
          createdAt: dateTimeDaysAgo(1 + (seed % 14), 9 + (seed % 6)),
        });
      }

      activityHistory.push({
        id: `ah-${account.id}-seed1`,
        accountId: account.id,
        at: dateTimeDaysAgo(8 + (seed % 20), 2),
        actor: "System",
        field: "health score",
        fromValue: String(clamp(healthScore - health7dDelta, 30, 100)),
        toValue: String(healthScore),
        source: "SYSTEM",
        message: `System changed health score from ${clamp(healthScore - health7dDelta, 30, 100)} to ${healthScore}`,
      });
      activityHistory.push({
        id: `ah-${account.id}-seed2`,
        accountId: account.id,
        at: dateTimeDaysAgo(4 + (seed % 12), 11),
        actor: csm.name,
        field: "renewal confidence",
        fromValue: `${Math.max(20, Math.round((renewalConfidence - 0.05) * 100))}%`,
        toValue: `${Math.round(renewalConfidence * 100)}%`,
        source: "USER",
        message: `${csm.name} changed Renewal Probability from ${Math.max(20, Math.round((renewalConfidence - 0.05) * 100))}% to ${Math.round(renewalConfidence * 100)}%`,
      });

      accountSeq += 1;
    }
  }

  for (const account of accounts) {
    account.openRisks = risks.filter((r) => r.accountId === account.id && r.status !== "RESOLVED").length;
  }

  return { users, accounts, risks, interventions, alerts, ctas, meetings, activityHistory };
}

function buildSeries(len, base, step, seed) {
  const out = [];
  let current = base;
  for (let i = 0; i < len; i += 1) {
    current = current + step + (((seed + i * 3) % 5) - 2) * 0.35;
    out.push(Math.round(current));
  }
  return out;
}

function buildStageHistory(ownerName, stage, seed, closeStatus = "OPEN") {
  const labels = [
    "Baseline and stakeholders mapped",
    "Success outcomes aligned",
    "Value evidence package reviewed",
    "Commercial alignment in progress",
    "Close plan finalized",
    closeStatus === "CLOSED_WON"
      ? "Renewal closed won"
      : closeStatus === "CLOSED_DG"
        ? "Renewal closed downgrade"
        : closeStatus === "CLOSED_LOST"
          ? "Renewal closed lost"
          : "Renewal closed",
  ];
  const history = [];
  for (let s = 1; s <= stage; s += 1) {
    history.push({
      stage: s,
      date: dateDaysAgo(55 - (seed % 17) - (stage - s) * 11),
      by: ownerName,
      notes: labels[s - 1],
    });
  }
  return history;
}

function buildTopSignals({ health7dDelta, cohort, renewalDate, renewalStage, utilizationPct, renewalConfidence }) {
  return [
    health7dDelta < -6 ? `Health dropped ${Math.abs(health7dDelta)}pts WoW.` : health7dDelta > 4 ? `Health improved ${health7dDelta}pts WoW.` : "Health trend stable this week.",
    `Renewal in ${daysUntil(renewalDate)} days at stage ${renewalStage}.`,
    `Utilization ${Math.round(utilizationPct)}% · renewal confidence ${Math.round(renewalConfidence * 100)}%.`,
    cohort === "STUCK" ? "Re-activation playbook recommended." : "Maintain value evidence cadence.",
  ];
}

function sampleFirstName(seed) {
  const names = ["Priya", "Nina", "Jordan", "Liam", "Maya", "Nora", "Amara", "Evan", "Rita", "Hugo", "Tessa", "Marcus", "Aisha", "Derek"];
  return names[seed % names.length];
}

function sampleLastName(seed) {
  const names = ["Raman", "Cole", "Hale", "Ortega", "Patel", "Esquivel", "Khan", "Brooks", "Solis", "Park", "Wong", "Lewis", "Grant", "Kim"];
  return names[seed % names.length];
}

function ebrOverdueSeed(lastEbrDate) {
  const d = Math.floor((Date.now() - new Date(lastEbrDate).getTime()) / 86400000);
  return Math.max(0, d - 90);
}

function dateDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return isoDateFromDate(d);
}

function dateTimeDaysAgo(days, hour = 10) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function shiftIsoDays(iso, days) {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function isoDateFromDate(date) {
  return date.toISOString().slice(0, 10);
}

function isoDateUTC(year, monthIndex, day) {
  return new Date(Date.UTC(year, monthIndex, day)).toISOString().slice(0, 10);
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

const state = loadState();

const els = {
  navList: document.getElementById("nav-list"),
  pageTitle: document.getElementById("page-title"),
  roleSelect: document.getElementById("role-select"),
  verticalSelect: document.getElementById("vertical-select"),
  viewRoot: document.getElementById("view-root"),
  detailPane: document.getElementById("detail-pane"),
  contentGrid: document.querySelector(".content-grid"),
};

init();

function init() {
  if (!baseData.users.some((u) => u.id === state.csmFilter)) state.csmFilter = "ALL";
  if (state.role === "CSM" && state.csmFilter === "ALL") state.csmFilter = baseData.users.find((u) => u.role === "CSM")?.id || "ALL";
  els.roleSelect.value = state.role;
  els.verticalSelect.value = state.csmFilter;
  bindEvents();
  ensureSelectedAccount();
  render();
}

function loadState() {
  const defaults = {
    route: "dashboard",
    role: "CS_MANAGER",
    csmFilter: "ALL",
    dashboardLens: "CS_MANAGER",
    dashboardPeriod: "QUARTER",
    dashboardQuarter: currentQuarter(),
    dashboardYear: new Date().getFullYear(),
    reportsPeriod: "QUARTER",
    reportsQuarter: currentQuarter(),
    reportsYear: new Date().getFullYear(),
    reportsCsmFilter: "ALL",
    selectedAccountId: baseData.accounts[0]?.id || null,
    portfolioView: "priority",
    riskFilter: "ALL",
    ctaFilter: "ALL",
    alertsAcked: {},
    accounts: structuredClone(baseData.accounts),
    activityHistory: structuredClone(baseData.activityHistory || []),
    ctas: structuredClone(baseData.ctas),
    meetings: structuredClone(baseData.meetings),
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      ...defaults,
      ...parsed,
      csmFilter: parsed.csmFilter || parsed.vertical || "ALL",
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : defaults.accounts,
      activityHistory: Array.isArray(parsed.activityHistory) ? parsed.activityHistory : defaults.activityHistory,
      ctas: Array.isArray(parsed.ctas) ? parsed.ctas : defaults.ctas,
      meetings: Array.isArray(parsed.meetings) ? parsed.meetings : defaults.meetings,
      alertsAcked: parsed.alertsAcked && typeof parsed.alertsAcked === "object" ? parsed.alertsAcked : {},
    };
  } catch {
    return defaults;
  }
}

function persist() {
  const save = {
    route: state.route,
    role: state.role,
    csmFilter: state.csmFilter,
    dashboardLens: state.dashboardLens,
    dashboardPeriod: state.dashboardPeriod,
    dashboardQuarter: state.dashboardQuarter,
    dashboardYear: state.dashboardYear,
    reportsPeriod: state.reportsPeriod,
    reportsQuarter: state.reportsQuarter,
    reportsYear: state.reportsYear,
    reportsCsmFilter: state.reportsCsmFilter,
    selectedAccountId: state.selectedAccountId,
    portfolioView: state.portfolioView,
    riskFilter: state.riskFilter,
    ctaFilter: state.ctaFilter,
    alertsAcked: state.alertsAcked,
    accounts: state.accounts,
    activityHistory: state.activityHistory,
    ctas: state.ctas,
    meetings: state.meetings,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
}

function bindEvents() {
  els.navList.addEventListener("click", (event) => {
    const button = event.target.closest(".nav-item");
    if (!button) return;
    state.route = button.dataset.route;
    render();
  });

  els.roleSelect.addEventListener("change", () => {
    state.role = els.roleSelect.value;
    if (state.role === "CSM") {
      const csm = selectedCsmUser() || baseData.users.find((u) => u.role === "CSM");
      if (csm) state.csmFilter = csm.id;
      state.dashboardLens = "CSM";
      els.verticalSelect.value = state.csmFilter;
    } else if (state.dashboardLens === "CSM" && state.csmFilter === "ALL") {
      state.dashboardLens = "CS_MANAGER";
    }
    render();
  });

  els.verticalSelect.addEventListener("change", () => {
    state.csmFilter = els.verticalSelect.value;
    if (state.csmFilter === "ALL" && state.dashboardLens === "CSM" && state.role !== "CSM") {
      state.dashboardLens = "CS_MANAGER";
    }
    ensureSelectedAccount();
    render();
  });

  els.viewRoot.addEventListener("click", handleRootClick);
  els.detailPane.addEventListener("click", handleRootClick);

  els.viewRoot.addEventListener("submit", handleRootSubmit);
  els.detailPane.addEventListener("submit", handleRootSubmit);
  els.viewRoot.addEventListener("change", handleRootChange);
}

function handleRootChange(event) {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;

  if (target.matches("[data-dashboard-control]")) {
    const control = target.dataset.dashboardControl;
    if (control === "lens") {
      state.dashboardLens = target.value;
      if (state.dashboardLens === "CSM" && state.csmFilter === "ALL") {
        state.csmFilter = baseData.users.find((u) => u.role === "CSM")?.id || "ALL";
        els.verticalSelect.value = state.csmFilter;
      }
    }
    if (control === "period") state.dashboardPeriod = target.value;
    if (control === "quarter") state.dashboardQuarter = Number(target.value);
    if (control === "year") state.dashboardYear = Number(target.value);
    render();
  }

  if (target.matches("[data-reports-control]")) {
    const control = target.dataset.reportsControl;
    if (control === "period") state.reportsPeriod = target.value;
    if (control === "quarter") state.reportsQuarter = Number(target.value);
    if (control === "year") state.reportsYear = Number(target.value);
    if (control === "csm") state.reportsCsmFilter = target.value;
    render();
  }
}

function handleRootClick(event) {
  const actionEl = event.target.closest("[data-action]");
  if (!actionEl) return;
  const action = actionEl.dataset.action;

  if (action === "open-account") {
    state.selectedAccountId = actionEl.dataset.accountId;
    renderDetail();
    return;
  }

  if (action === "ack-alert") {
    state.alertsAcked[actionEl.dataset.alertId] = true;
    persist();
    render();
    return;
  }

  if (action === "set-portfolio-view") {
    state.portfolioView = actionEl.dataset.view;
    render();
    return;
  }

  if (action === "set-risk-filter") {
    state.riskFilter = actionEl.dataset.filter;
    render();
    return;
  }

  if (action === "set-cta-filter") {
    state.ctaFilter = actionEl.dataset.filter;
    render();
    return;
  }

  if (action === "sync-cta-task") {
    syncCtaToGoogleTask(actionEl.dataset.ctaId);
    return;
  }

  if (action === "complete-cta") {
    updateCta(actionEl.dataset.ctaId, { status: "DONE" });
    return;
  }

  if (action === "mark-cta-progress") {
    updateCta(actionEl.dataset.ctaId, { status: "IN_PROGRESS" });
    return;
  }

  if (action === "create-cta-from-account") {
    createAutoCtaFromAccount(actionEl.dataset.accountId);
    state.route = "ctas";
    render();
    return;
  }

  if (action === "schedule-review-shortcut") {
    state.selectedAccountId = actionEl.dataset.accountId;
    state.route = "ctas";
    render();
    return;
  }
}

function handleRootSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;

  if (form.matches("#renewal-update-form")) {
    event.preventDefault();
    const fd = new FormData(form);
    const accountId = String(fd.get("accountId") || "");
    const account = getAccount(accountId);
    if (!account) return;
    const actor = currentActorName();
    const stageBefore = Number(account.renewalStage);
    const stageAfter = clamp(Number(fd.get("renewalStage") || stageBefore), 1, 6);
    const stageChangeNote = String(fd.get("stageChangeNote") || "").trim();
    if (stageAfter !== stageBefore && !stageChangeNote) {
      window.alert("Please record the activity that led to the renewal stage change for audit purposes.");
      return;
    }

    const expectedArrInput = Math.max(0, Number(fd.get("expectedArr") || account.expectedArr));
    const closeStatusInput = String(fd.get("renewalCloseStatus") || account.renewalCloseStatus || "OPEN");

    const updates = {
      renewalConfidence: clamp(Number(fd.get("renewalProbabilityPct") || Math.round(account.renewalConfidence * 100)) / 100, 0, 1),
      forecastCategory: String(fd.get("confidenceBand") || account.forecastCategory),
      verbalIntent: String(fd.get("verbalIntent") || (account.verbalIntent ? "YES" : "NO")) === "YES",
      cohort: String(fd.get("adoptionStage") || account.cohort),
      renewalStage: stageAfter,
      renewalCloseStatus: closeStatusInput,
      expectedArr: expectedArrInput,
    };

    if (updates.renewalStage < 6 && updates.expectedArr > Number(account.arrUsd)) {
      window.alert(`Expected ARR forecast cannot exceed ARR up for renewal (${currency(account.arrUsd)}).`);
      return;
    }
    if (updates.renewalStage === 6) {
      if (updates.renewalCloseStatus === "CLOSED_LOST" && updates.expectedArr !== 0) {
        window.alert("Closed Lost requires Expected ARR = 0.");
        return;
      }
      if (updates.renewalCloseStatus === "CLOSED_DG" && !(updates.expectedArr > 0 && updates.expectedArr < Number(account.arrUsd))) {
        window.alert(`Closed DG requires Expected ARR > 0 and < ARR up for renewal (${currency(account.arrUsd)}).`);
        return;
      }
      if (updates.renewalCloseStatus === "CLOSED_WON" && updates.expectedArr !== Number(account.arrUsd)) {
        window.alert(`Closed Won requires Expected ARR = ARR up for renewal (${currency(account.arrUsd)}).`);
        return;
      }
      if (updates.renewalCloseStatus === "OPEN") {
        window.alert("Stage 6 requires a close status (Closed Won / Closed DG / Closed Lost).");
        return;
      }
    }
    if (updates.renewalStage < 6) {
      updates.renewalCloseStatus = "OPEN";
    }

    const fieldMap = [
      ["renewalConfidence", "Renewal Probability", (v) => `${Math.round(Number(v) * 100)}%`],
      ["forecastCategory", "Confidence", String],
      ["verbalIntent", "Verbal Intent", (v) => (v ? "Yes" : "No")],
      ["cohort", "Adoption Stage", String],
      ["renewalStage", "Renewal Stage", (v) => `Stage ${v}`],
      ["renewalCloseStatus", "Renewal Close Status", renewalCloseStatusLabel],
      ["expectedArr", "Expected ARR", (v) => currency(Number(v))],
    ];

    for (const [key, label, fmt] of fieldMap) {
      if (!isEqualAuditValue(account[key], updates[key])) {
        recordActivity(accountId, {
          actor,
          source: "USER",
          field: label.toLowerCase(),
          fromValue: fmt(account[key]),
          toValue: fmt(updates[key]),
          message: `${actor} changed ${label} from ${fmt(account[key])} to ${fmt(updates[key])}`,
        });
      }
    }

    if (stageAfter !== stageBefore) {
      recordActivity(accountId, {
        actor,
        source: "USER",
        field: "renewal stage activity",
        fromValue: "",
        toValue: stageChangeNote,
        message: `${actor} recorded stage-change activity: ${stageChangeNote}`,
      });
    }

    Object.assign(account, updates);
    account.healthTrend = account.health7dDelta > 2 ? "IMPROVING" : account.health7dDelta < -2 ? "DECLINING" : "STABLE";
    persist();
    render();
    return;
  }

  if (form.matches("#cta-create-form")) {
    event.preventDefault();
    const fd = new FormData(form);
    const accountId = String(fd.get("accountId") || "");
    const title = String(fd.get("title") || "").trim();
    if (!accountId || !title) return;
    const cta = {
      id: `c${Date.now()}`,
      accountId,
      title,
      type: String(fd.get("type") || "OTHER"),
      priority: String(fd.get("priority") || "MEDIUM"),
      ownerId: getOwnerIdForAccount(accountId),
      dueDate: String(fd.get("dueDate") || todayPlus(7)),
      status: "OPEN",
      source: "MANUAL",
      playbook: String(fd.get("playbook") || "Custom"),
      notes: String(fd.get("notes") || "").trim(),
      googleTaskSync: "NOT_SYNCED",
      calendarEventId: null,
      calendarSync: "NOT_SCHEDULED",
      slackBotScheduleHook: "PLANNED",
      createdAt: new Date().toISOString(),
      closedAt: null,
      actionTaken: "",
      history: [{ at: new Date().toISOString(), by: currentActorName(), text: `Opened by ${currentActorName()} on ${formatShortDateTime(new Date().toISOString())}` }],
    };
    state.ctas.unshift(cta);
    persist();
    form.reset();
    render();
    return;
  }

  if (form.matches(".cta-edit-form")) {
    event.preventDefault();
    const fd = new FormData(form);
    const ctaId = String(fd.get("ctaId") || "");
    const cta = state.ctas.find((x) => x.id === ctaId);
    if (!cta) return;
    const actor = currentActorName();
    const nextStatus = String(fd.get("status") || cta.status);
    const nextNotes = String(fd.get("notes") || "").trim();
    const nextAction = String(fd.get("actionTaken") || "").trim();

    if (cta.actionTaken !== nextAction) {
      appendCtaHistory(cta, `${actor} updated action taken from ${cta.actionTaken || "blank"} to ${nextAction || "blank"}`);
      cta.actionTaken = nextAction;
    }
    if (cta.notes !== nextNotes) {
      appendCtaHistory(cta, `${actor} updated notes`);
      cta.notes = nextNotes;
    }
    if (cta.status !== nextStatus) {
      const oldStatus = cta.status;
      cta.status = nextStatus;
      if (["DONE", "CANCELLED"].includes(nextStatus)) cta.closedAt = new Date().toISOString();
      if (!["DONE", "CANCELLED"].includes(nextStatus)) cta.closedAt = null;
      const statusLabel =
        nextStatus === "OPEN" && (oldStatus === "DONE" || oldStatus === "CANCELLED")
          ? `${actor} re-opened CTA on ${formatShortDateTime(new Date().toISOString())}`
          : nextStatus === "DONE"
            ? `${actor} closed CTA on ${formatShortDateTime(new Date().toISOString())}`
            : nextStatus === "CANCELLED"
              ? `${actor} cancelled CTA on ${formatShortDateTime(new Date().toISOString())}`
              : `${actor} changed CTA status from ${oldStatus} to ${nextStatus}`;
      appendCtaHistory(cta, statusLabel);
    }

    persist();
    render();
    return;
  }

  if (form.matches("#meeting-schedule-form") || form.matches("#detail-meeting-form")) {
    event.preventDefault();
    const fd = new FormData(form);
    const accountId = String(fd.get("accountId") || "");
    const ctaId = String(fd.get("ctaId") || "") || null;
    const title = String(fd.get("title") || "").trim() || `Review - ${accountName(accountId)}`;
    const date = String(fd.get("date") || "");
    const time = String(fd.get("time") || "09:00");
    if (!accountId || !date) return;

    const iso = new Date(`${date}T${time}:00`).toISOString();
    const meetingId = `m${Date.now()}`;
    state.meetings.unshift({
      id: meetingId,
      accountId,
      ctaId,
      title,
      type: String(fd.get("meetingType") || "Customer Review"),
      scheduledAt: iso,
      attendees: String(fd.get("attendees") || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      source: "APP_UI",
      googleCalendarSync: "SYNCED",
      status: "CONFIRMED",
    });

    if (ctaId) {
      updateCta(ctaId, { calendarEventId: `gcal-${Date.now()}`, calendarSync: "SCHEDULED" }, false);
    }

    persist();
    form.reset();
    render();
    return;
  }
}

function updateCta(ctaId, patch, rerender = true) {
  const cta = state.ctas.find((item) => item.id === ctaId);
  if (!cta) return;
  Object.assign(cta, patch);
  if (patch.status && ["DONE", "CANCELLED"].includes(patch.status)) cta.closedAt = cta.closedAt || new Date().toISOString();
  if (patch.status && !["DONE", "CANCELLED"].includes(patch.status) && cta.closedAt && patch.closedAt === undefined) cta.closedAt = null;
  persist();
  if (rerender) render();
}

function syncCtaToGoogleTask(ctaId) {
  const cta = state.ctas.find((item) => item.id === ctaId);
  if (!cta) return;
  cta.googleTaskSync = "SYNCED";
  cta.status = cta.status === "OPEN" ? "IN_PROGRESS" : cta.status;
  appendCtaHistory(cta, `${currentActorName()} synced CTA to Google Tasks`);
  persist();
  render();
}

function createAutoCtaFromAccount(accountId) {
  const account = getAccount(accountId);
  if (!account) return;
  state.ctas.unshift({
    id: `c${Date.now()}`,
    accountId,
    title: `CSM follow-up: ${account.name}`,
    type: "FOLLOW_UP",
    priority: account.healthScore < 60 ? "HIGH" : "MEDIUM",
    ownerId: account.csmId,
    dueDate: todayPlus(account.renewalDate ? Math.min(Math.max(daysUntil(account.renewalDate) - 14, 2), 14) : 7),
    status: "OPEN",
    source: "MANUAL",
    playbook: account.cohort === "STUCK" ? "Stuck Adoption Stage Re-Activation" : "Portfolio Follow-up",
    notes: "Created from account quick action. Add next-step details and sync to Google Tasks.",
    googleTaskSync: "NOT_SYNCED",
    calendarEventId: null,
    calendarSync: "NOT_SCHEDULED",
    slackBotScheduleHook: "PLANNED",
    createdAt: new Date().toISOString(),
    closedAt: null,
    actionTaken: "",
    history: [{ at: new Date().toISOString(), by: currentActorName(), text: `Opened by ${currentActorName()} on ${formatShortDateTime(new Date().toISOString())}` }],
  });
  persist();
}

function ensureSelectedAccount() {
  const accounts = getVisibleAccounts();
  if (!accounts.length) {
    state.selectedAccountId = null;
    return;
  }
  const exists = accounts.some((a) => a.id === state.selectedAccountId);
  if (!exists) state.selectedAccountId = accounts[0].id;
}

function render() {
  if (state.dashboardLens === "CSM" && state.csmFilter === "ALL") {
    state.csmFilter = baseData.users.find((u) => u.role === "CSM")?.id || "ALL";
    els.verticalSelect.value = state.csmFilter;
  }
  ensureSelectedAccount();
  els.pageTitle.textContent = ROUTE_TITLES[state.route] || "CSP Lite";

  for (const btn of els.navList.querySelectorAll(".nav-item")) {
    btn.classList.toggle("active", btn.dataset.route === state.route);
    btn.disabled = false;
  }

  const routeHtml = renderRoute();
  els.viewRoot.innerHTML = routeHtml;
  const hideDetailPane = state.route === "reports" || (state.route === "dashboard" && state.dashboardLens === "CS_MANAGER");
  if (els.contentGrid) els.contentGrid.classList.toggle("single-pane", hideDetailPane);
  if (hideDetailPane) {
    els.detailPane.style.display = "none";
    els.detailPane.innerHTML = "";
  } else {
    els.detailPane.style.display = "";
    renderDetail();
  }
  persist();
}

function renderDetail() {
  const account = state.selectedAccountId ? getAccount(state.selectedAccountId) : null;
  if (!account) {
    els.detailPane.innerHTML = `<div class="detail-empty"><p class="muted">No account selected for current filter.</p></div>`;
    return;
  }

  const accountRisks = getRisksForAccount(account.id);
  const accountCtas = getCtasForAccount(account.id);
  const accountMeetings = getMeetingsForAccount(account.id);
  const stageHistory = [...account.stageHistory].slice(-4).reverse();
  const activityRows = getActivityHistoryForAccount(account.id).slice(0, 12);

  els.detailPane.innerHTML = `
    <div class="detail-card">
      <div class="flex" style="justify-content:space-between;align-items:flex-start;">
        <div>
          <h3 class="detail-title">${escapeHtml(account.name)}</h3>
          <p class="detail-sub">${escapeHtml(userName(account.csmId))} (CSM) · Generic Portfolio</p>
        </div>
        <span class="pill ${cohortClass(account.cohort)}">${escapeHtml(account.cohort)}</span>
      </div>
      <div class="kv-list">
        <div class="kv-row"><span>ARR</span><span>${currency(account.arrUsd)}</span></div>
        <div class="kv-row"><span>Renewal</span><span>${formatDate(account.renewalDate)} (${daysUntil(account.renewalDate)}d)</span></div>
        <div class="kv-row"><span>Health</span><span class="${metricToneClass(account.healthScore)}">${account.healthScore}</span></div>
        <div class="kv-row"><span>Renewal Confidence</span><span>${percent(account.renewalConfidence)}</span></div>
        <div class="kv-row"><span>Adoption Stage</span><span>${escapeHtml(account.cohort)}</span></div>
        <div class="kv-row"><span>Renewal Stage</span><span>${renderStageDots(account.renewalStage)}</span></div>
        <div class="kv-row"><span>Close Status</span><span>${escapeHtml(renewalCloseStatusLabel(account.renewalCloseStatus || "OPEN"))}</span></div>
      </div>
      <div class="priority-actions">
        <button type="button" class="action-btn" data-action="create-cta-from-account" data-account-id="${account.id}">Create CTA</button>
        <button type="button" class="ghost-btn" data-action="schedule-review-shortcut" data-account-id="${account.id}">Schedule Review</button>
      </div>
    </div>

    <div class="detail-card">
      <h4 class="detail-title">Signals</h4>
      <div class="kv-list">
        ${account.topSignals.map((s) => `<div class="tile"><p>${escapeHtml(s)}</p></div>`).join("")}
      </div>
    </div>

    <div class="detail-card">
      <h4 class="detail-title">Renewal Pipeline</h4>
      <p class="detail-sub">Pacing model (1-5) with CS Manager visibility. Expected ARR is constrained to 0..ARR up for renewal; values below ARR indicate downgrade/churn risk.</p>
      <div class="kv-list">
        <div class="kv-row"><span>Forecast</span><span><span class="pill ${categoryClass(account.forecastCategory)}">${account.forecastCategory}</span></span></div>
        <div class="kv-row"><span>Expected ARR</span><span>${currency(account.expectedArr)}</span></div>
        <div class="kv-row"><span>Verbal Intent</span><span>${account.verbalIntent ? "Yes" : "No"}</span></div>
        <div class="kv-row"><span>Renewal Close</span><span>${escapeHtml(renewalCloseStatusLabel(account.renewalCloseStatus || "OPEN"))}</span></div>
      </div>
      <form id="renewal-update-form" class="form-inline" style="margin-top:10px;">
        <input type="hidden" name="accountId" value="${account.id}">
        <div class="row">
          <label>Renewal Probability (%)<input type="number" min="0" max="100" name="renewalProbabilityPct" value="${Math.round(account.renewalConfidence * 100)}"></label>
          <label>Confidence
            <select name="confidenceBand">
              ${["GREEN", "YELLOW", "RED"].map((x) => `<option value="${x}" ${account.forecastCategory === x ? "selected" : ""}>${x}</option>`).join("")}
            </select>
          </label>
        </div>
        <div class="row">
          <label>Verbal Intent
            <select name="verbalIntent">
              <option value="YES" ${account.verbalIntent ? "selected" : ""}>Yes</option>
              <option value="NO" ${!account.verbalIntent ? "selected" : ""}>No</option>
            </select>
          </label>
          <label>Adoption Stage
            <select name="adoptionStage">
              ${["STUCK", "TRACTION", "VALUE", "EMBEDDED"].map((x) => `<option value="${x}" ${account.cohort === x ? "selected" : ""}>${x}</option>`).join("")}
            </select>
          </label>
        </div>
        <div class="row">
          <label>Renewal Stage
            <select name="renewalStage">
              ${[1,2,3,4,5,6].map((n) => `<option value="${n}" ${account.renewalStage === n ? "selected" : ""}>${n === 6 ? "Stage 6 (Closed)" : `Stage ${n}`}</option>`).join("")}
            </select>
          </label>
          <label>Final Close Status
            <select name="renewalCloseStatus">
              ${["OPEN","CLOSED_WON","CLOSED_DG","CLOSED_LOST"].map((x) => `<option value="${x}" ${(account.renewalCloseStatus || "OPEN") === x ? "selected" : ""}>${renewalCloseStatusLabel(x)}</option>`).join("")}
            </select>
          </label>
        </div>
        <div class="row">
          <label>Expected ARR<input type="number" min="0" step="1" name="expectedArr" value="${Math.round(account.expectedArr)}"></label>
          <label>ARR Up For Renewal<input type="number" value="${Math.round(account.arrUsd)}" disabled></label>
        </div>
        <label>Activity Leading to Renewal Stage Change (required only if stage changes)
          <textarea name="stageChangeNote" placeholder="Describe the customer interaction or evidence that led to the stage change"></textarea>
        </label>
        <button type="submit" class="action-btn">Save Renewal Updates</button>
      </form>
      <div class="feed" style="margin-top:10px;">
        ${stageHistory.map((row) => `
          <div class="feed-item">
            <p><strong>Stage ${row.stage}</strong> · ${escapeHtml(row.notes)}</p>
            <p class="meta">${formatDate(row.date)} · ${escapeHtml(row.by)}</p>
          </div>`).join("")}
      </div>
    </div>

    <div class="detail-card">
      <h4 class="detail-title">Activity History</h4>
      <p class="detail-sub">Audit trail for manual renewal field edits and system-generated changes (e.g., health score updates)</p>
      <div class="feed" style="margin-top:10px;">
        ${activityRows.map((row) => `
          <div class="feed-item">
            <p>${escapeHtml(row.message)}</p>
            <p class="meta">${formatDateTime(row.at)} · ${escapeHtml(row.source || "USER")}</p>
          </div>`).join("") || `<p class="muted">No activity history recorded yet.</p>`}
      </div>
    </div>

    <div class="detail-card">
      <h4 class="detail-title">Risk & CTAs</h4>
      <div class="kv-list">
        <div class="kv-row"><span>Open Risks</span><span>${accountRisks.filter((r) => r.status !== "RESOLVED").length}</span></div>
        <div class="kv-row"><span>Open CTAs</span><span>${accountCtas.filter((c) => !["DONE", "CANCELLED"].includes(c.status)).length}</span></div>
        <div class="kv-row"><span>Google Tasks Sync</span><span>${accountCtas.filter((c) => c.googleTaskSync === "SYNCED").length}/${accountCtas.length || 0} synced</span></div>
      </div>
      <div class="feed" style="margin-top:10px;">
        ${accountCtas.slice(0, 3).map((cta) => `
          <div class="feed-item">
            <p><strong>${escapeHtml(cta.title)}</strong></p>
            <p class="meta">${escapeHtml(cta.type)} · ${escapeHtml(cta.status)} · Due ${formatDate(cta.dueDate)}</p>
          </div>`).join("") || `<p class="muted">No CTAs yet.</p>`}
      </div>
    </div>

    <div class="detail-card">
      <h4 class="detail-title">Schedule Meeting (Google Calendar)</h4>
      <p class="detail-sub">In-app scheduling modeled now. Slack bot invocation is planned (out of current scope).</p>
      <form id="detail-meeting-form" class="form-inline">
        <input type="hidden" name="accountId" value="${account.id}">
        <div class="row">
          <label>Meeting Title<input name="title" value="${escapeAttr(`${account.name} - EBR / Review`)}"></label>
          <label>Meeting Type
            <select name="meetingType">
              <option>Customer Review</option>
              <option>EBR</option>
              <option>Renewal Review</option>
              <option>Risk Mitigation</option>
            </select>
          </label>
        </div>
        <div class="row">
          <label>Date<input name="date" type="date" value="${todayPlus(5)}"></label>
          <label>Time<input name="time" type="time" value="10:00"></label>
        </div>
        <label>Attendees (comma separated)
          <input name="attendees" value="${escapeAttr(defaultAttendees(account))}">
        </label>
        <button type="submit" class="action-btn">Create Google Calendar Event</button>
      </form>
      <div class="feed" style="margin-top:10px;">
        ${accountMeetings.slice(0, 3).map((m) => `
          <div class="feed-item">
            <p><strong>${escapeHtml(m.title)}</strong></p>
            <p class="meta">${escapeHtml(m.type)} · ${formatDateTime(m.scheduledAt)} · ${escapeHtml(m.googleCalendarSync)}</p>
          </div>`).join("") || `<p class="muted">No meetings scheduled yet.</p>`}
      </div>
    </div>
  `;
}

function renderRoute() {
  switch (state.route) {
    case "dashboard":
      return renderDashboard();
    case "portfolio":
      return renderPortfolio();
    case "renewals":
      return renderRenewals();
    case "risks":
      return renderRisks();
    case "ctas":
      return renderCtas();
    case "reports":
      return renderReports();
    case "admin":
      return renderAdmin();
    default:
      return `<div class="panel"><div class="panel-body"><p class="muted">Unknown route.</p></div></div>`;
  }
}

function renderDashboard() {
  const scopeAccounts = getDashboardScopeAccounts();
  const kpis = portfolioKpis(scopeAccounts);
  const alerts = getVisibleAlerts().slice(0, 5);
  const scopeIds = new Set(scopeAccounts.map((a) => a.id));
  const scopedCtas = state.ctas.filter((c) => scopeIds.has(c.accountId));
  const scopedRisks = baseData.risks.filter((r) => scopeIds.has(r.accountId));
  const forecastLossArr = sum(scopeAccounts.map((a) => Math.max(0, a.arrUsd - a.expectedArr)));
  const closedWon = scopeAccounts.filter((a) => a.renewalCloseStatus === "CLOSED_WON").length;
  const closedDg = scopeAccounts.filter((a) => a.renewalCloseStatus === "CLOSED_DG").length;
  const closedLost = scopeAccounts.filter((a) => a.renewalCloseStatus === "CLOSED_LOST").length;
  const escalationsOpen = scopedRisks.filter((r) => r.escalatedToCsManager && r.status !== "RESOLVED").length;
  const downgradeRecoveries = scopeAccounts.filter((a) => a.expectedArr < a.arrUsd && a.expectedArr > 0 && !isRenewalClosed(a)).length;
  const churnRisks = scopeAccounts.filter((a) => a.expectedArr === 0 && !isRenewalClosed(a)).length;
  const closeReviews = scopeAccounts.filter((a) => isRenewalClosed(a) && daysUntil(a.renewalDate) >= -14).length;
  const renewalsUnder45 = scopeAccounts.filter((a) => !isRenewalClosed(a) && daysUntil(a.renewalDate) <= 45).length;
  const managerActionQueue = getPriorityQueue(scopeAccounts).slice(0, 8).map((item) => ({
    ...item,
    nextAction:
      item.account.renewalStage >= 6 ? "Review closed outcome + lessons" :
      item.account.openRisks > 1 ? "Drive mitigation owner + due date" :
      item.account.expectedArr < item.account.arrUsd ? "Review downgrade risk and recovery plan" :
      daysUntil(item.account.renewalDate) <= 45 ? "Push renewal pacing + executive alignment" :
      "Maintain cadence and monitor",
  }));
  const trend = getWeeklyDashboardTrend({
    year: state.dashboardYear,
    quarter: state.dashboardQuarter,
    period: state.dashboardPeriod,
    lens: state.dashboardLens,
    csmId: state.csmFilter === "ALL" ? null : state.csmFilter,
  });
  const latestWeek = trend.rows.at(-1) || null;
  const priorWeek = trend.rows.at(-2) || null;
  const deltaGrr = latestWeek && priorWeek ? latestWeek.grrPct - priorWeek.grrPct : 0;
  const deltaHealth = latestWeek && priorWeek ? latestWeek.avgHealth - priorWeek.avgHealth : 0;
  const csmOptions = baseData.users.filter((u) => u.role === "CSM");
  const yearOptions = Array.from({ length: 5 }, (_, idx) => new Date().getFullYear() - 2 + idx);
  const teamRows = csmOptions.map((user) => {
    const scoped = allAccounts().filter((a) => a.csmId === user.id);
    const metrics = portfolioKpis(scoped);
    const csmIds = new Set(scoped.map((a) => a.id));
    const csmCtas = state.ctas.filter((c) => csmIds.has(c.accountId));
    const csmOpenCtas = csmCtas.filter((c) => !["DONE", "CANCELLED"].includes(c.status)).length;
    const csmClosed7d = csmCtas.filter((c) => c.closedAt && daysSince(c.closedAt) <= 7).length;
    const csmUnmitigated = baseData.risks.filter((r) => csmIds.has(r.accountId) && r.status === "OPEN" && !r.mitigationPlan.trim()).length;
    const csmTrend = getWeeklyDashboardTrend({
      year: state.dashboardYear,
      quarter: state.dashboardQuarter,
      period: state.dashboardPeriod,
      lens: "CSM",
      csmId: user.id,
    });
    const tw = csmTrend.rows.at(-1);
    const pw = csmTrend.rows.at(-2);
    return `
      <tr>
        <td><button class="link" data-action="open-account" data-account-id="${scoped[0]?.id || ""}">${escapeHtml(user.name)}</button></td>
        <td>${scoped.length}</td>
        <td>${average(scoped.map((a) => a.healthScore)).toFixed(0)}</td>
        <td>${scoped.filter((a) => a.cohort === "STUCK").length}</td>
        <td>${percent(metrics.grrForecast)}</td>
        <td>${scoped.filter((a) => daysUntil(a.renewalDate) <= 90).length}</td>
        <td>${scoped.filter((a) => ebrOverdueDays(a) > 0).length}</td>
        <td>${csmOpenCtas}</td>
        <td>${csmClosed7d}</td>
        <td>${csmUnmitigated}</td>
        <td>${tw ? signedPctPoints((tw.grrPct - (pw?.grrPct ?? tw.grrPct))) : "—"}</td>
        <td>${tw ? signedNumber(tw.avgHealth - (pw?.avgHealth ?? tw.avgHealth), 1) : "—"}</td>
      </tr>`;
  }).join("");

  return `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h3>Portfolio Command Center</h3>
          <p>Generic portfolio view (no vertical segmentation) with weekly trend changes by quarter or full year.</p>
        </div>
        <div class="flex">
          <label class="inline-field">View
            <select data-dashboard-control="lens">
              <option value="CS_MANAGER" ${state.dashboardLens === "CS_MANAGER" ? "selected" : ""}>CS Manager</option>
              <option value="CSM" ${state.dashboardLens === "CSM" ? "selected" : ""}>CSM</option>
            </select>
          </label>
          <label class="inline-field">Period
            <select data-dashboard-control="period">
              <option value="QUARTER" ${state.dashboardPeriod === "QUARTER" ? "selected" : ""}>In-Quarter</option>
              <option value="YEAR" ${state.dashboardPeriod === "YEAR" ? "selected" : ""}>In-Year</option>
            </select>
          </label>
          <label class="inline-field">Quarter
            <select data-dashboard-control="quarter" ${state.dashboardPeriod === "YEAR" ? "disabled" : ""}>
              <option value="1" ${state.dashboardQuarter === 1 ? "selected" : ""}>Q1</option>
              <option value="2" ${state.dashboardQuarter === 2 ? "selected" : ""}>Q2</option>
              <option value="3" ${state.dashboardQuarter === 3 ? "selected" : ""}>Q3</option>
              <option value="4" ${state.dashboardQuarter === 4 ? "selected" : ""}>Q4</option>
            </select>
          </label>
          <label class="inline-field">Year
            <select data-dashboard-control="year">
              ${yearOptions.map((y) => `<option value="${y}" ${state.dashboardYear === y ? "selected" : ""}>${y}</option>`).join("")}
            </select>
          </label>
          ${state.dashboardLens === "CSM" ? `
            <label class="inline-field">CSM
              <select id="dashboard-csm-note" disabled>
                ${csmOptions.map((u) => `<option ${state.csmFilter === u.id ? "selected" : ""}>${escapeHtml(u.name)}</option>`).join("")}
              </select>
            </label>` : ""}
        </div>
      </div>
      <div class="panel-body">
        <div class="callout" style="margin-bottom:12px;">
          <p><strong>Recommended CS Manager Actions:</strong> ${escalationsOpen} escalations open · ${downgradeRecoveries} downgrade recoveries · ${churnRisks} churn risks · ${renewalsUnder45} renewals &lt;45d · ${closeReviews} recent closes to review</p>
          <p>Use the Action Board below to route ownership, unblock mitigation plans, and accelerate renewal pacing.</p>
        </div>
        <div class="kpi-row">
          ${renderStatCard("Portfolio GRR Forecast", percent(kpis.grrForecast), `${scopeAccounts.length} accounts in scope`, scoreBandClass(kpis.grrForecast * 100))}
          ${renderStatCard("Open ARR", currency(kpis.openRenewalArr), "Renewals still in-flight", "metric-warn")}
          ${renderStatCard("Closed ARR", currency(kpis.closedRenewalArr), `Closed result ARR ${currency(kpis.closedResultArr)}`, "metric-good")}
          ${renderStatCard("ARR at Risk", currency(kpis.arrAtRisk), `${kpis.atRiskAccounts} accounts <60 health or <60% confidence`, kpis.arrAtRisk > 1000000 ? "metric-bad" : "metric-warn")}
          ${renderStatCard("Adoption Stage: Stuck", String(kpis.stuckCount), `${deltaLabel(kpis.stuckDelta, true)} vs last week`, kpis.stuckCount > 2 ? "metric-bad" : "metric-warn")}
          ${renderStatCard("Open Risks (Unmitigated)", String(kpis.unmitigatedRisks), `${kpis.escalatedRisks} escalated to CS Manager`, kpis.unmitigatedRisks > 1 ? "metric-bad" : "metric-good")}
          ${renderStatCard("Forecast Loss ARR", currency(forecastLossArr), "ARR gap vs current renewable ARR", forecastLossArr > 0 ? "metric-bad" : "metric-good")}
          ${renderStatCard("CTA Execution", `${scopedCtas.filter((c) => !["DONE","CANCELLED"].includes(c.status)).length} open`, `${scopedCtas.filter((c) => c.closedAt && daysSince(c.closedAt) <= 7).length} closed in last 7d`, "metric-warn")}
        </div>
      </div>
    </section>

    <section class="split">
      <section class="panel">
        <div class="panel-head"><div><h3>Where We Are (Map)</h3><p>${escapeHtml(trend.label)} situational awareness snapshot</p></div></div>
        <div class="panel-body">
          <div class="grid-2">
            ${renderStatCard("Latest GRR Forecast", latestWeek ? `${latestWeek.grrPct.toFixed(1)}%` : "—", `WoW ${signedPctPoints(deltaGrr)}`, deltaGrr >= 0 ? "metric-good" : "metric-bad")}
            ${renderStatCard("Latest Avg Health", latestWeek ? latestWeek.avgHealth.toFixed(1) : "—", `WoW ${signedNumber(deltaHealth, 1)} pts`, deltaHealth >= 0 ? "metric-good" : "metric-bad")}
            ${renderStatCard("New CTAs (Latest Week)", latestWeek ? String(latestWeek.ctaNew) : "—", `Closed ${latestWeek ? latestWeek.ctaClosed : "—"} · Open ${latestWeek ? latestWeek.ctaOpen : "—"}`, "metric-warn")}
            ${renderStatCard("Scope", state.dashboardLens === "CSM" ? (selectedCsmUser()?.name || "CSM") : "CS Manager", state.dashboardPeriod === "QUARTER" ? `Q${state.dashboardQuarter} ${state.dashboardYear}` : `${state.dashboardYear}`, "metric-good")}
            ${renderStatCard("Closed Outcomes", `${closedWon} Won / ${closedDg} DG / ${closedLost} Lost`, "Renewals at final stage", closedLost > 0 ? "metric-bad" : "metric-good")}
            ${renderStatCard("Unmitigated Risk Pressure", String(scopedRisks.filter((r) => r.status === "OPEN" && !r.mitigationPlan.trim()).length), "Missing mitigation plans", scopedRisks.filter((r) => r.status === "OPEN" && !r.mitigationPlan.trim()).length ? "metric-bad" : "metric-good")}
          </div>
          <div class="callout" style="margin-top:12px;">
            <p>Use this as orientation: current posture, momentum, and where losses are emerging before diving into team-level action.</p>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><div><h3>Where To Go (Action Board)</h3><p>Highest-priority CS Manager interventions and re-orientation actions</p></div></div>
        <div class="panel-body">
          <div class="feed">
            ${managerActionQueue.map((item) => `
              <div class="feed-item ${item.account.expectedArr < item.account.arrUsd || item.account.openRisks > 1 ? "unacked" : ""}">
                <p><strong>${escapeHtml(item.account.name)}</strong> · ${escapeHtml(item.reason)} · ${currency(Math.max(0, item.account.arrUsd - item.account.expectedArr))} loss gap</p>
                <p class="meta">${daysUntil(item.account.renewalDate)}d to renewal · ${escapeHtml(userName(item.account.csmId))} · Stage ${item.account.renewalStage}</p>
                <p class="meta"><strong>Next action:</strong> ${escapeHtml(item.nextAction)}</p>
                <div class="priority-actions">
                  <button type="button" class="ghost-btn" data-action="open-account" data-account-id="${item.account.id}">Open Account</button>
                  <button type="button" class="action-btn" data-action="create-cta-from-account" data-account-id="${item.account.id}">Create CTA</button>
                </div>
              </div>`).join("")}
          </div>
        </div>
      </section>
    </section>

    <section class="split">
      <section class="panel">
        <div class="panel-head"><div><h3>Alert Feed</h3><p>Recent Slack-style alerts with acknowledgement state</p></div></div>
        <div class="panel-body">
          <div class="feed">
            ${alerts.map((a) => {
              const acct = getAccount(a.accountId);
              const acked = a.acked || state.alertsAcked[a.id];
              return `<div class="feed-item ${acked ? "" : "unacked"}">
                <p><strong>${escapeHtml(acct?.name || "Account")}</strong> · ${escapeHtml(a.message)}</p>
                <p class="meta">${escapeHtml(a.channel)} · ${relativeTime(a.createdAt)}</p>
                ${acked ? "" : `<div class="priority-actions"><button type="button" class="ghost-btn" data-action="ack-alert" data-alert-id="${a.id}">Acknowledge</button></div>`}
              </div>`;
            }).join("")}
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><div><h3>CSM Execution Signals</h3><p>Actionability indicators: CTA throughput, risk hygiene, and pace changes</p></div></div>
        <div class="panel-body">
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>CSM</th><th>Accounts</th><th>Avg Health</th><th>Stuck</th><th>GRR Forecast</th><th>Renewals &lt;90d</th><th>EBRs Overdue</th><th>Open CTAs</th><th>CTAs Closed (7d)</th><th>Unmitigated Risks</th><th>GRR WoW</th><th>Health WoW</th></tr></thead>
              <tbody>${teamRows || `<tr><td colspan="12">No rows for current filter.</td></tr>`}</tbody>
            </table>
          </div>
        </div>
      </section>
    </section>

    <section class="panel">
      <div class="panel-head"><div><h3>Weekly Trend Changes</h3><p>GRR forecast, health, and CTA throughput week over week (${escapeHtml(trend.rows.length)} weeks)</p></div></div>
      <div class="panel-body">
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Week</th><th>Scope Accounts</th><th>GRR Forecast %</th><th>WoW Δ</th><th>Avg Health</th><th>WoW Δ</th><th>CTA Open</th><th>CTA New</th><th>CTA Closed</th>
              </tr>
            </thead>
            <tbody>
              ${trend.rows.map((row, idx) => {
                const prev = idx > 0 ? trend.rows[idx - 1] : null;
                const grrDelta = prev ? row.grrPct - prev.grrPct : 0;
                const healthDelta = prev ? row.avgHealth - prev.avgHealth : 0;
                return `<tr>
                  <td>${escapeHtml(row.weekLabel)}</td>
                  <td>${row.accountCount}</td>
                  <td>${row.grrPct.toFixed(1)}%</td>
                  <td class="${grrDelta >= 0 ? "metric-good" : "metric-bad"}">${prev ? signedPctPoints(grrDelta) : "—"}</td>
                  <td>${row.avgHealth.toFixed(1)}</td>
                  <td class="${healthDelta >= 0 ? "metric-good" : "metric-bad"}">${prev ? signedNumber(healthDelta, 1) : "—"}</td>
                  <td>${row.ctaOpen}</td>
                  <td>${row.ctaNew}</td>
                  <td>${row.ctaClosed}</td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head"><div><h3>Weekly Trend Changes</h3><p>Trend table for weekly pacing changes (GRR, health, CTA throughput)</p></div></div>
      <div class="panel-body">
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Week</th><th>Scope Accounts</th><th>GRR Forecast %</th><th>WoW Δ</th><th>Avg Health</th><th>WoW Δ</th><th>CTA Open</th><th>CTA New</th><th>CTA Closed</th>
              </tr>
            </thead>
            <tbody>
              ${trend.rows.map((row, idx) => {
                const prev = idx > 0 ? trend.rows[idx - 1] : null;
                const grrDelta = prev ? row.grrPct - prev.grrPct : 0;
                const healthDelta = prev ? row.avgHealth - prev.avgHealth : 0;
                return `<tr>
                  <td>${escapeHtml(row.weekLabel)}</td>
                  <td>${row.accountCount}</td>
                  <td>${row.grrPct.toFixed(1)}%</td>
                  <td class="${grrDelta >= 0 ? "metric-good" : "metric-bad"}">${prev ? signedPctPoints(grrDelta) : "—"}</td>
                  <td>${row.avgHealth.toFixed(1)}</td>
                  <td class="${healthDelta >= 0 ? "metric-good" : "metric-bad"}">${prev ? signedNumber(healthDelta, 1) : "—"}</td>
                  <td>${row.ctaOpen}</td>
                  <td>${row.ctaNew}</td>
                  <td>${row.ctaClosed}</td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>`;
}

function renderPortfolio() {
  const accounts = getVisibleAccounts();
  const kpis = portfolioKpis(accounts);
  const priority = getPriorityQueue(accounts).slice(0, 5);
  const view = state.portfolioView;

  return `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h3>CSM Portfolio Workspace</h3>
          <p>${state.role === "CSM" ? "Daily workspace for your book of business" : "CS Manager drill-down view of selected portfolio"}</p>
        </div>
      </div>
      <div class="panel-body">
        <div class="kpi-row">
          ${renderStatCard("My GRR Forecast", percent(kpis.grrForecast), `${accounts.length} accounts`, scoreBandClass(kpis.grrForecast * 100))}
          ${renderStatCard("ARR at Risk", currency(kpis.arrAtRisk), `${kpis.atRiskAccounts} accounts`, kpis.atRiskAccounts > 1 ? "metric-bad" : "metric-warn")}
          ${renderStatCard("Accounts Due This Week", String(accounts.filter((a) => daysUntil(a.renewalDate) <= 7).length), "Renewals or scheduled reviews", "metric-warn")}
          ${renderStatCard("Open Risks", String(getVisibleRisks().length), `${kpis.unmitigatedRisks} missing mitigation plans`, kpis.unmitigatedRisks ? "metric-bad" : "metric-good")}
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head"><div><h3>Priority Action Queue</h3><p>Top action candidates using health, renewal urgency, risks, and EBR recency</p></div></div>
      <div class="panel-body">
        <div class="grid-2">
          ${priority.map((item) => `
            <article class="priority-card">
              <div class="priority-head">
                <div>
                  <p class="priority-title">${escapeHtml(item.account.name)}</p>
                  <p class="priority-meta">${daysUntil(item.account.renewalDate)}d to renewal · ${escapeHtml(userName(item.account.csmId))}</p>
                </div>
                <div class="badge-score">${item.score.toFixed(0)}</div>
              </div>
              <div class="flex" style="margin-top:8px;">
                <span class="pill ${cohortClass(item.account.cohort)}">${escapeHtml(item.account.cohort)}</span>
                <span class="pill ${categoryClass(item.account.forecastCategory)}">${escapeHtml(item.reason)}</span>
              </div>
              <p class="muted" style="margin:8px 0 0;">${escapeHtml(item.summary)}</p>
              <div class="priority-actions">
                <button type="button" class="ghost-btn" data-action="open-account" data-account-id="${item.account.id}">Open Account</button>
                <button type="button" class="action-btn" data-action="create-cta-from-account" data-account-id="${item.account.id}">Create CTA</button>
                <button type="button" class="ghost-btn" data-action="schedule-review-shortcut" data-account-id="${item.account.id}">Schedule Review</button>
              </div>
            </article>`).join("")}
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div><h3>Account List</h3><p>Gainsight-style operational list with quick actions</p></div>
      </div>
      <div class="panel-body">
        <div class="toolbar">
          <div class="chips">
            ${renderChip("set-portfolio-view", "priority", "Priority", view === "priority", "view")}
            ${renderChip("set-portfolio-view", "cohort", "Adoption Stage", view === "cohort", "view")}
            ${renderChip("set-portfolio-view", "renewal", "Renewal Date", view === "renewal", "view")}
            ${renderChip("set-portfolio-view", "health", "Health", view === "health", "view")}
          </div>
          <p class="mini-note">Terminology updated per request: CSM + CS Manager</p>
        </div>
        ${renderPortfolioTable(accounts, view)}
      </div>
    </section>`;
}

function renderRenewals() {
  const accounts = getVisibleAccounts(true).filter((a) => daysUntil(a.renewalDate) <= 365).sort((a, b) => daysUntil(a.renewalDate) - daysUntil(b.renewalDate));
  const arr30 = sum(accounts.filter((a) => daysUntil(a.renewalDate) <= 30).map((a) => a.arrUsd));
  const arr90 = sum(accounts.filter((a) => daysUntil(a.renewalDate) <= 90).map((a) => a.arrUsd));
  const arr180 = sum(accounts.filter((a) => daysUntil(a.renewalDate) <= 180).map((a) => a.arrUsd));
  const grr = portfolioKpis(accounts).grrForecast;

  return `
    <section class="panel">
      <div class="panel-head"><div><h3>Renewal Pipeline Tracker</h3><p>Portfolio-wide renewal pacing and forecast categories. Click an account to open editable audited details.</p></div></div>
      <div class="panel-body">
        <div class="kpi-row">
          ${renderStatCard("ARR Next 30 Days", currency(arr30), "Near-term renewal exposure", arr30 > 500000 ? "metric-bad" : "metric-warn")}
          ${renderStatCard("ARR Next 90 Days", currency(arr90), "Operational planning window", "metric-warn")}
          ${renderStatCard("ARR Next 180 Days", currency(arr180), "Mid-term pipeline", "metric-good")}
          ${renderStatCard("Forecast GRR", percent(grr), "Weighted by renewal confidence", scoreBandClass(grr * 100))}
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head"><div><h3>Pipeline Table</h3><p>Click account name to open details pane and update Renewal Probability, Confidence, Verbal Intent, Adoption Stage, and Renewal Stage.</p></div></div>
      <div class="panel-body">
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Account</th><th>CSM</th><th>ARR</th><th>Forecast Loss ARR</th><th>Renewal Date</th><th>Days Left</th><th>Stage</th><th>Close</th><th>Forecast</th><th>Confidence</th><th>Verbal Intent</th><th>Expected ARR</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${accounts.map((a) => `
                <tr>
                  <td><button type="button" class="link" data-action="open-account" data-account-id="${a.id}">${escapeHtml(a.name)}</button></td>
                  <td>${escapeHtml(userName(a.csmId))}</td>
                  <td>${currency(a.arrUsd)}</td>
                  <td class="${(a.arrUsd - a.expectedArr) > 0 ? "metric-bad" : "metric-good"}">${currency(Math.max(0, a.arrUsd - a.expectedArr))}</td>
                  <td>${formatDate(a.renewalDate)}</td>
                  <td class="${daysUntil(a.renewalDate) < 30 ? "metric-bad" : daysUntil(a.renewalDate) < 60 ? "metric-warn" : ""}">${daysUntil(a.renewalDate)}</td>
                  <td>${renderStageDots(a.renewalStage)}</td>
                  <td><span class="pill ${a.renewalCloseStatus === "CLOSED_LOST" ? "red" : a.renewalCloseStatus === "CLOSED_DG" ? "yellow" : a.renewalCloseStatus === "CLOSED_WON" ? "green" : "gray"}">${renewalCloseStatusLabel(a.renewalCloseStatus || "OPEN")}</span></td>
                  <td><span class="pill ${categoryClass(a.forecastCategory)}">${a.forecastCategory}</span></td>
                  <td>${percent(a.renewalConfidence)}</td>
                  <td>${a.verbalIntent ? "Yes" : "No"}</td>
                  <td>${currency(a.expectedArr)}</td>
                  <td><button type="button" class="link" data-action="open-account" data-account-id="${a.id}">View</button></td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>`;
}

function renderRisks() {
  const risks = getVisibleRisks();
  const filtered = state.riskFilter === "ALL" ? risks : risks.filter((r) => r.riskType === state.riskFilter);
  const missingMitigation = filtered.filter((r) => !r.mitigationPlan.trim() && r.status === "OPEN");
  const escalated = filtered.filter((r) => r.escalatedToCsManager);
  const types = ["ALL", "PRODUCT", "VALUE", "ENGAGEMENT", "COMMERCIAL", "SUPPORT"];

  return `
    <section class="panel">
      <div class="panel-head"><div><h3>Risk Center</h3><p>Open risks across portfolios with mitigation tracking and escalation visibility</p></div></div>
      <div class="panel-body">
        <div class="kpi-row">
          ${renderStatCard("Total Open", String(filtered.filter((r) => r.status !== "RESOLVED").length), "Risk flags in current filter", "metric-warn")}
          ${renderStatCard("High Severity", String(filtered.filter((r) => r.severity === "HIGH").length), "Prioritize this week", "metric-bad")}
          ${renderStatCard("Missing Mitigation >48h", String(missingMitigation.length), "Escalate to CSM + CS Manager", missingMitigation.length ? "metric-bad" : "metric-good")}
          ${renderStatCard("Escalated to CS Manager", String(escalated.length), "Portfolio escalations", escalated.length ? "metric-warn" : "metric-good")}
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head"><div><h3>Risk Table</h3><p>Filter by risk type and drill into accounts</p></div></div>
      <div class="panel-body">
        <div class="toolbar"><div class="chips">${types.map((t) => renderChip("set-risk-filter", t, t, state.riskFilter === t, "filter")).join("")}</div></div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Account</th><th>CSM</th><th>Type</th><th>Severity</th><th>Description</th><th>Mitigation Plan</th><th>Days Open</th><th>Status</th><th>Escalated</th></tr></thead>
            <tbody>
              ${filtered.map((r) => {
                const a = getAccount(r.accountId);
                return `
                  <tr>
                    <td><button type="button" class="link" data-action="open-account" data-account-id="${a?.id || ""}">${escapeHtml(a?.name || "Unknown")}</button></td>
                    <td>${escapeHtml(a ? userName(a.csmId) : "-")}</td>
                    <td><span class="pill gray">${escapeHtml(r.riskType)}</span></td>
                    <td><span class="pill ${r.severity === "HIGH" ? "red" : r.severity === "MEDIUM" ? "yellow" : "blue"}">${escapeHtml(r.severity)}</span></td>
                    <td>${escapeHtml(r.description)}</td>
                    <td class="${!r.mitigationPlan.trim() ? "metric-bad" : ""}">${escapeHtml(r.mitigationPlan || "Missing")}</td>
                    <td>${daysSince(r.detectedAt)}</td>
                    <td>${escapeHtml(r.status)}</td>
                    <td>${r.escalatedToCsManager ? "Yes" : "No"}</td>
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>`;
}

function renderCtas() {
  const ctas = getVisibleCtas();
  const filtered = state.ctaFilter === "ALL" ? ctas : ctas.filter((c) => c.status === state.ctaFilter);
  const visibleAccounts = getVisibleAccounts(true);
  const selectedAccount = getAccount(state.selectedAccountId) || visibleAccounts[0];
  const openCtas = filtered.filter((c) => !["DONE", "CANCELLED"].includes(c.status));
  const synced = filtered.filter((c) => c.googleTaskSync === "SYNCED");
  const scheduled = filtered.filter((c) => c.calendarSync === "SCHEDULED");
  const meetings = getVisibleMeetings();

  return `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h3>CTA Center (CSM)</h3>
          <p>Added per your request: task-level execution with Google Tasks sync and Google Calendar scheduling from the app UI.</p>
        </div>
      </div>
      <div class="panel-body">
        <div class="kpi-row">
          ${renderStatCard("Open CTAs", String(openCtas.length), "Across current filter", openCtas.length > 5 ? "metric-warn" : "metric-good")}
          ${renderStatCard("Google Tasks Synced", String(synced.length), `${filtered.length} total CTAs`, synced.length < filtered.length ? "metric-warn" : "metric-good")}
          ${renderStatCard("Reviews Scheduled", String(scheduled.length), "CTAs linked to Google Calendar events", scheduled.length ? "metric-good" : "metric-warn")}
          ${renderStatCard("Slack Bot Scheduling", "Planned", "Out of current scope (placeholder only)", "metric-warn")}
        </div>
      </div>
    </section>

    <section class="split">
      <section class="panel">
        <div class="panel-head"><div><h3>CTA Backlog</h3><p>Gainsight-style action queue with sync state</p></div></div>
        <div class="panel-body">
          <div class="toolbar">
            <div class="chips">
              ${renderChip("set-cta-filter", "ALL", "All", state.ctaFilter === "ALL", "filter")}
              ${renderChip("set-cta-filter", "OPEN", "Open", state.ctaFilter === "OPEN", "filter")}
              ${renderChip("set-cta-filter", "IN_PROGRESS", "In Progress", state.ctaFilter === "IN_PROGRESS", "filter")}
              ${renderChip("set-cta-filter", "DONE", "Done", state.ctaFilter === "DONE", "filter")}
            </div>
          </div>
          <div class="feed">
            ${filtered.map((cta) => {
              const acct = getAccount(cta.accountId);
              const dueDays = daysUntil(cta.dueDate);
              return `
                <div class="feed-item ${cta.status !== "DONE" && dueDays < 2 ? "unacked" : ""}">
                  <p><strong>${cta.status === "DONE" ? "✓ " : ""}${escapeHtml(cta.title)}</strong> · <span class="pill ${cta.priority === "HIGH" ? "red" : cta.priority === "MEDIUM" ? "yellow" : "blue"}">${escapeHtml(cta.priority)}</span></p>
                  <p class="meta">${escapeHtml(acct?.name || "Unknown")} · ${escapeHtml(cta.type)} · Due ${formatDate(cta.dueDate)} (${dueDays}d)</p>
                  <p class="meta">Status: ${escapeHtml(cta.status)} · Google Tasks: ${escapeHtml(cta.googleTaskSync)} · Calendar: ${escapeHtml(cta.calendarSync)}</p>
                  <p class="meta">Playbook: ${escapeHtml(cta.playbook)} · Slack bot schedule hook: ${escapeHtml(cta.slackBotScheduleHook)}</p>
                  <div class="priority-actions">
                    <button type="button" class="ghost-btn" data-action="open-account" data-account-id="${cta.accountId}">Open Account</button>
                  </div>
                  <form class="form-inline cta-edit-form" style="margin-top:10px;">
                    <input type="hidden" name="ctaId" value="${cta.id}">
                    <div class="row">
                      <label>Status
                        <select name="status">
                          ${["OPEN","IN_PROGRESS","DONE","CANCELLED"].map((s) => `<option value="${s}" ${cta.status === s ? "selected" : ""}>${s}</option>`).join("")}
                        </select>
                      </label>
                      <label>Action Taken
                        <input name="actionTaken" value="${escapeAttr(cta.actionTaken || "")}" placeholder="What action was taken">
                      </label>
                    </div>
                    <label>Notes
                      <textarea name="notes" placeholder="Outcome, follow-up notes, and context">${escapeHtml(cta.notes || "")}</textarea>
                    </label>
                    <button type="submit" class="action-btn">Save CTA Update</button>
                  </form>
                  <div class="feed" style="margin-top:10px;">
                    ${(cta.history || []).slice().reverse().slice(0, 4).map((h) => `
                      <div class="feed-item">
                        <p>${escapeHtml(h.text)}</p>
                        <p class="meta">${formatDateTime(h.at)}</p>
                      </div>`).join("") || `<p class="muted">No CTA activity logged yet.</p>`}
                  </div>
                </div>`;
            }).join("") || `<p class="muted">No CTAs match the filter.</p>`}
          </div>
        </div>
      </section>

      <section class="card-stack">
        <section class="panel">
          <div class="panel-head"><div><h3>Create CTA</h3><p>Manual CTA creation for CSM workflows</p></div></div>
          <div class="panel-body">
            <form id="cta-create-form" class="form-inline">
              <div class="row">
                <label>Account
                  <select name="accountId">
                    ${visibleAccounts.map((a) => `<option value="${a.id}" ${selectedAccount?.id === a.id ? "selected" : ""}>${escapeHtml(a.name)}</option>`).join("")}
                  </select>
                </label>
                <label>Title<input name="title" value="${escapeAttr(selectedAccount ? `Next-step review for ${selectedAccount.name}` : "")}"></label>
              </div>
              <div class="row">
                <label>CTA Type
                  <select name="type">
                    <option>EBR</option>
                    <option>RENEWAL</option>
                    <option>RISK_MITIGATION</option>
                    <option>ADOPTION</option>
                    <option>FOLLOW_UP</option>
                    <option>OTHER</option>
                  </select>
                </label>
                <label>Priority
                  <select name="priority">
                    <option>HIGH</option>
                    <option selected>MEDIUM</option>
                    <option>LOW</option>
                  </select>
                </label>
              </div>
              <div class="row">
                <label>Due Date<input type="date" name="dueDate" value="${todayPlus(7)}"></label>
                <label>Playbook<input name="playbook" value="Customer Review Follow-up"></label>
              </div>
              <label>Notes<textarea name="notes" placeholder="Outcome, owner, and next step notes"></textarea></label>
              <button type="submit" class="action-btn">Create CTA</button>
            </form>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><div><h3>Schedule Review (Google Calendar)</h3><p>In-app meeting scheduling tied to CTA or account</p></div></div>
          <div class="panel-body">
            <form id="meeting-schedule-form" class="form-inline">
              <div class="row">
                <label>Account
                  <select name="accountId">
                    ${visibleAccounts.map((a) => `<option value="${a.id}" ${selectedAccount?.id === a.id ? "selected" : ""}>${escapeHtml(a.name)}</option>`).join("")}
                  </select>
                </label>
                <label>Linked CTA
                  <select name="ctaId">
                    <option value="">None</option>
                    ${ctas.filter((c) => !selectedAccount || c.accountId === selectedAccount.id).map((c) => `<option value="${c.id}">${escapeHtml(c.title)}</option>`).join("")}
                  </select>
                </label>
              </div>
              <div class="row">
                <label>Meeting Title<input name="title" value="${escapeAttr(selectedAccount ? `${selectedAccount.name} - Quarterly Review` : "Quarterly Review")}"></label>
                <label>Meeting Type
                  <select name="meetingType">
                    <option>Customer Review</option>
                    <option>EBR</option>
                    <option>Renewal Review</option>
                    <option>Risk Mitigation</option>
                  </select>
                </label>
              </div>
              <div class="row">
                <label>Date<input type="date" name="date" value="${todayPlus(6)}"></label>
                <label>Time<input type="time" name="time" value="11:00"></label>
              </div>
              <label>Attendees (comma separated)
                <input name="attendees" value="${escapeAttr(selectedAccount ? defaultAttendees(selectedAccount) : "")}">
              </label>
              <button type="submit" class="action-btn">Create Google Calendar Event</button>
            </form>
            <div class="callout" style="margin-top:10px;">
              <p><strong>Planned next scope:</strong> Slack bot can call the app backend to create the same meeting intent from Slack commands or buttons.</p>
              <p>Current MVP models the UI + data contract (source=APP_UI, googleCalendarSync=SYNCED) and CTA linkage.</p>
            </div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><div><h3>Recent Scheduled Meetings</h3><p>Google Calendar sync status log</p></div></div>
          <div class="panel-body">
            <div class="feed">
              ${meetings.slice(0, 6).map((m) => `
                <div class="feed-item">
                  <p><strong>${escapeHtml(m.title)}</strong></p>
                  <p class="meta">${escapeHtml(accountName(m.accountId))} · ${formatDateTime(m.scheduledAt)} · ${escapeHtml(m.googleCalendarSync)}</p>
                  <p class="meta">Source: ${escapeHtml(m.source)}${m.ctaId ? ` · CTA ${escapeHtml(m.ctaId)}` : ""}</p>
                </div>`).join("") || `<p class="muted">No meetings scheduled yet.</p>`}
            </div>
          </div>
        </section>
      </section>
    </section>`;
}

function renderReports() {
  const allScoped = getVisibleAccounts(true);
  const reportScopeAccounts = state.reportsCsmFilter === "ALL"
    ? allScoped
    : allScoped.filter((a) => a.csmId === state.reportsCsmFilter);
  const periodAccounts = filterAccountsByRenewalPeriod(reportScopeAccounts, state.reportsYear, state.reportsQuarter, state.reportsPeriod);
  const cohorts = ["STUCK", "TRACTION", "VALUE", "EMBEDDED"];
  const portfolio = portfolioKpis(periodAccounts);
  const trend = getWeeklyDashboardTrend({
    year: state.reportsYear,
    quarter: state.reportsQuarter,
    period: state.reportsPeriod,
    lens: state.reportsCsmFilter === "ALL" ? "CS_MANAGER" : "CSM",
    csmId: state.reportsCsmFilter === "ALL" ? null : state.reportsCsmFilter,
  });
  const bridge = buildArrBridge(periodAccounts);
  const yearOptions = Array.from({ length: 5 }, (_, idx) => new Date().getFullYear() - 2 + idx);
  const reportCsmOptions = baseData.users.filter((u) => u.role === "CSM");
  const byCsm = baseData.users.filter((u) => u.role === "CSM").map((u) => {
    const scoped = filterAccountsByRenewalPeriod(allScoped.filter((a) => a.csmId === u.id), state.reportsYear, state.reportsQuarter, state.reportsPeriod);
    const metrics = portfolioKpis(scoped);
    return {
      csm: u.name,
      arr: sum(scoped.map((a) => a.arrUsd)),
      openArr: metrics.openRenewalArr,
      closedArr: metrics.closedRenewalArr,
      forecastedArr: Math.round(sum(scoped.map((a) => a.arrUsd * effectiveRenewalRatio(a)))),
      grr: metrics.grrForecast,
      stuck: scoped.filter((a) => a.cohort === "STUCK").length,
      count: scoped.length,
    };
  });
  const weightedCsmRollup = weightedAverage(byCsm.map((r) => ({ value: r.grr, weight: r.arr })));
  const periodLabel = state.reportsPeriod === "QUARTER" ? `Q${state.reportsQuarter} ${state.reportsYear}` : `${state.reportsYear}`;

  return `
    <section class="panel">
      <div class="panel-head">
        <div><h3>GRR Pacing Reports</h3><p>Full-width reporting view with period-based pacing, bridge, and weighted GRR rollups</p></div>
        <div class="flex">
          <label class="inline-field">Period
            <select data-reports-control="period">
              <option value="QUARTER" ${state.reportsPeriod === "QUARTER" ? "selected" : ""}>Quarter</option>
              <option value="YEAR" ${state.reportsPeriod === "YEAR" ? "selected" : ""}>Year</option>
            </select>
          </label>
          <label class="inline-field">Quarter
            <select data-reports-control="quarter" ${state.reportsPeriod === "YEAR" ? "disabled" : ""}>
              <option value="1" ${state.reportsQuarter === 1 ? "selected" : ""}>Q1</option>
              <option value="2" ${state.reportsQuarter === 2 ? "selected" : ""}>Q2</option>
              <option value="3" ${state.reportsQuarter === 3 ? "selected" : ""}>Q3</option>
              <option value="4" ${state.reportsQuarter === 4 ? "selected" : ""}>Q4</option>
            </select>
          </label>
          <label class="inline-field">Year
            <select data-reports-control="year">
              ${yearOptions.map((y) => `<option value="${y}" ${state.reportsYear === y ? "selected" : ""}>${y}</option>`).join("")}
            </select>
          </label>
          <label class="inline-field">CSM
            <select data-reports-control="csm">
              <option value="ALL" ${state.reportsCsmFilter === "ALL" ? "selected" : ""}>All CSMs</option>
              ${reportCsmOptions.map((u) => `<option value="${u.id}" ${state.reportsCsmFilter === u.id ? "selected" : ""}>${escapeHtml(u.name)}</option>`).join("")}
            </select>
          </label>
        </div>
      </div>
      <div class="panel-body">
        <div class="kpi-row">
          ${renderStatCard("Starting ARR", currency(bridge.startingArr), `${periodAccounts.length} renewals in ${periodLabel}${state.reportsCsmFilter === "ALL" ? "" : ` · ${escapeHtml(userName(state.reportsCsmFilter))}`}`, "metric-good")}
          ${renderStatCard("GRR Forecast", percent(portfolio.grrForecast), `Weighted rollup · CSM aggregate ${percent(weightedCsmRollup)}`, scoreBandClass(portfolio.grrForecast * 100))}
          ${renderStatCard("Open ARR", currency(portfolio.openRenewalArr), "Still in-flight", "metric-warn")}
          ${renderStatCard("Closed ARR", currency(portfolio.closedRenewalArr), `Closed result ARR ${currency(portfolio.closedResultArr)}`, "metric-good")}
        </div>
      </div>
    </section>

    <section class="split">
      <section class="panel">
        <div class="panel-head"><div><h3>GRR Pacing Trend</h3><p>${escapeHtml(trend.label)} · Forecast trajectory vs target</p></div></div>
        <div class="panel-body">
          <div class="chart-shell">${renderGrrTrendSvg(trend.rows, 0.95)}</div>
          <div class="chart-legend">
            <span class="chart-key"><span class="swatch" style="background:#2f6fed"></span>Forecast GRR %</span>
            <span class="chart-key"><span class="swatch" style="background:#0e7a6d"></span>Avg Health (scaled)</span>
            <span class="chart-key"><span class="swatch" style="background:#d98e0f"></span>Target GRR (95%)</span>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><div><h3>ARR Bridge</h3><p>${escapeHtml(periodLabel)} renewal cohort bridge</p></div></div>
        <div class="panel-body">
          <div class="chart-shell">${renderArrBridgeSvg(bridge)}</div>
          <div class="chart-legend">
            <span class="chart-key"><span class="swatch" style="background:#2f6fed"></span>Positive / retained</span>
            <span class="chart-key"><span class="swatch" style="background:#c83d4f"></span>Loss / churn</span>
            <span class="chart-key"><span class="swatch" style="background:#64748b"></span>In-flight</span>
          </div>
        </div>
      </section>
    </section>

    <section class="split">
      <section class="panel">
        <div class="panel-head"><div><h3>By CSM (Weighted GRR)</h3><p>Uses same GRR formula as portfolio rollup for alignment</p></div></div>
        <div class="panel-body">
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>CSM</th><th>Accounts</th><th>ARR Renewing</th><th>Open ARR</th><th>Closed ARR</th><th>Forecasted ARR</th><th>GRR %</th><th>Stuck</th></tr></thead>
              <tbody>
                ${byCsm.map((row) => `
                  <tr>
                    <td>${escapeHtml(row.csm)}</td>
                    <td>${row.count}</td>
                    <td>${currency(row.arr)}</td>
                    <td>${currency(row.openArr)}</td>
                    <td>${currency(row.closedArr)}</td>
                    <td>${currency(row.forecastedArr)}</td>
                    <td>${percent(row.grr)}</td>
                    <td>${row.stuck}</td>
                  </tr>`).join("")}
                <tr>
                  <td><strong>Portfolio (Weighted)</strong></td>
                  <td>${periodAccounts.length}</td>
                  <td>${currency(bridge.startingArr)}</td>
                  <td>${currency(bridge.openArr)}</td>
                  <td>${currency(bridge.closedArr)}</td>
                  <td>${currency(bridge.forecastedArr)}</td>
                  <td><strong>${percent(portfolio.grrForecast)}</strong></td>
                  <td>${periodAccounts.filter((a) => a.cohort === "STUCK").length}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><div><h3>Adoption Stage Mix</h3><p>Account count by adoption stage for selected period</p></div></div>
        <div class="panel-body">
          <div class="legend-list">
            ${cohorts.map((c) => `<div class="legend-row"><span class="pill ${cohortClass(c)}">${c}</span><span></span><span>${periodAccounts.filter((a) => a.cohort === c).length}</span></div>`).join("")}
          </div>
          <div class="callout" style="margin-top:12px;">
            <p>ARR bridge definitions: Starting ARR, ARR Lost (downgrade + churn forecast gap), ARR Churned (expected ARR=0), ARR Closed, ARR Open, ARR Forecasted.</p>
            <p>GRR pacing charts use the same weighted formula as the dashboard to prevent CSM/portfolio mismatch.</p>
          </div>
        </div>
      </section>
    </section>`;
}

function renderAdmin() {
  const integrationRows = [
    ["Salesforce Sync", "Connected", "Last sync 18 min ago", "Inbound/outbound writeback hooks modeled"],
    ["Snowflake Usage Sync", "Connected", "Daily batch at 02:00 UTC", "Health score inputs present in demo data"],
    ["Slack Bot", "Connected", "Alert channels active", "Meeting scheduling via bot is planned (not in scope)"],
    ["Google Tasks", "Partial", "CTA sync modeled in UI", "Needs backend OAuth/service integration"],
    ["Google Calendar", "Partial", "In-app scheduling modeled", "Slack bot invocation deferred"],
    ["Google Slides / Gmail", "Planned", "EBR generation/send flows from PRD", "Not implemented in this static MVP"],
  ];

  return `
    <section class="panel">
      <div class="panel-head"><div><h3>Admin Panel (Lite)</h3><p>Implementation planning surface aligned to the PRD and your added CTA/calendar requirements</p></div></div>
      <div class="panel-body grid-2">
        <div class="tile">
          <h4>Role Mapping Applied</h4>
          <p><strong>CSBP → CSM</strong></p>
          <p><strong>CSD → CS Manager</strong></p>
        </div>
        <div class="tile">
          <h4>Scope Delta Applied</h4>
          <p>CTAs added for CSM workflows with Google Tasks sync state and Google Calendar scheduling from app UI.</p>
          <p>Slack bot scheduling trigger explicitly marked as out of current scope.</p>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head"><div><h3>Integration Status</h3><p>What the full build would need beyond this prototype</p></div></div>
      <div class="panel-body">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Integration</th><th>Status</th><th>Timing / Signal</th><th>Notes</th></tr></thead>
            <tbody>
              ${integrationRows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head"><div><h3>Delivery Phasing (Suggested)</h3><p>Pragmatic path from this MVP to production</p></div></div>
      <div class="panel-body">
        <div class="feed">
          <div class="feed-item"><p><strong>Phase 1</strong> · Frontend workflows + mock data + CTA/Calendar UX (this MVP)</p></div>
          <div class="feed-item"><p><strong>Phase 2</strong> · FastAPI + Postgres schemas (accounts, renewal_pipeline, risk_flags, ctas, meetings)</p></div>
          <div class="feed-item"><p><strong>Phase 3</strong> · Salesforce/Snowflake sync + Slack alerts + Google Tasks/Calendar real integrations</p></div>
          <div class="feed-item"><p><strong>Phase 4</strong> · EBR deck generation (Slides/Gmail), admin controls, auth/RBAC, observability</p></div>
        </div>
      </div>
    </section>`;
}

function renderPortfolioTable(accounts, view) {
  let rows = [...accounts];
  if (view === "priority") rows = getPriorityQueue(accounts).map((x) => x.account);
  if (view === "renewal") rows.sort((a, b) => daysUntil(a.renewalDate) - daysUntil(b.renewalDate));
  if (view === "health") rows.sort((a, b) => a.healthScore - b.healthScore);
  if (view === "cohort") rows.sort((a, b) => cohortSort(a.cohort) - cohortSort(b.cohort) || a.name.localeCompare(b.name));

  return `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Account</th><th>ARR</th><th>Adoption Stage</th><th>Health</th><th>Utilization</th><th>Renewal</th><th>Stage</th><th>Confidence</th><th>Last Touch</th><th>Quick Actions</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((a) => `
            <tr>
              <td>
                <button type="button" class="link" data-action="open-account" data-account-id="${a.id}">${escapeHtml(a.name)}</button>
                <div class="muted">${escapeHtml(userName(a.csmId))} · Generic Portfolio</div>
              </td>
              <td>${currency(a.arrUsd)}</td>
              <td><span class="pill ${cohortClass(a.cohort)}">${a.cohort}</span></td>
              <td>
                <div class="flex"><strong class="${metricToneClass(a.healthScore)}">${a.healthScore}</strong><span class="muted">${deltaLabel(a.health7dDelta)}</span></div>
                <div class="sparkline" aria-hidden="true">${a.healthHistory.map((v) => `<span style="height:${Math.max(6, Math.round(v * 0.22))}px"></span>`).join("")}</div>
              </td>
              <td>
                <div class="muted">${a.utilizationPct.toFixed(0)}% (${a.licensesActive}/${a.licensesPurchased})</div>
                <div class="progress"><span style="width:${clamp(a.utilizationPct, 0, 100)}%"></span></div>
              </td>
              <td class="${daysUntil(a.renewalDate) < 60 ? "metric-bad" : ""}">${formatDate(a.renewalDate)}<div class="muted">${daysUntil(a.renewalDate)} days</div></td>
              <td>${renderStageDots(a.renewalStage)}</td>
              <td><span class="pill ${categoryClass(a.forecastCategory)}">${percent(a.renewalConfidence)}</span></td>
              <td class="${a.lastTouchDays > 30 ? "metric-bad" : ""}">${a.lastTouchDays}d ago</td>
              <td>
                <div class="priority-actions">
                  <button type="button" class="ghost-btn" data-action="create-cta-from-account" data-account-id="${a.id}">CTA</button>
                  <button type="button" class="ghost-btn" data-action="schedule-review-shortcut" data-account-id="${a.id}">Schedule</button>
                </div>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderHeatmap(accounts) {
  const months = nextMonthBuckets(6);
  const verticals = ["FSI", "CONSUMER", "TMT", "ENT_LIFE_SCIENCES"];

  const cells = [];
  cells.push(`<div class="heatmap-cell header">Month</div>`);
  for (const v of verticals) {
    cells.push(`<div class="heatmap-cell header">${escapeHtml(VERTICAL_LABELS[v])}</div>`);
  }

  for (const month of months) {
    cells.push(`<div class="heatmap-cell header">${escapeHtml(month.label)}</div>`);
    for (const v of verticals) {
      const scoped = accounts.filter((a) => a.vertical === v && a.renewalDate.startsWith(month.key));
      const arr = sum(scoped.map((a) => a.arrUsd));
      const avgConf = average(scoped.map((a) => a.renewalConfidence));
      const cls = !scoped.length ? "" : avgConf >= 0.8 ? "score-green" : avgConf >= 0.6 ? "score-yellow" : "score-red";
      cells.push(`<div class="heatmap-cell ${cls}">
        <div><strong>${scoped.length}</strong> accts</div>
        <div class="mini-note">${scoped.length ? currency(arr) : "—"}</div>
        <div class="mini-note">${scoped.length ? percent(avgConf) : ""}</div>
      </div>`);
    }
  }

  return `<div class="heatmap">${cells.join("")}</div>`;
}

function renderStatCard(label, value, sub, toneClass = "") {
  return `
    <article class="stat">
      <p class="stat-label">${escapeHtml(label)}</p>
      <p class="stat-value ${toneClass}">${escapeHtml(value)}</p>
      <p class="stat-sub">${escapeHtml(sub)}</p>
    </article>`;
}

function renderChip(action, value, label, active, paramName) {
  return `<button type="button" class="chip-btn ${active ? "active" : ""}" data-action="${action}" data-${paramName}="${value}">${escapeHtml(label)}</button>`;
}

function getVisibleAccounts(ignoreRole = false) {
  let accounts = [...allAccounts()];
  if (!ignoreRole && state.role === "CSM") {
    const csm = selectedCsmUser() || baseData.users.find((u) => u.role === "CSM");
    if (csm) accounts = accounts.filter((a) => a.csmId === csm.id);
  }
  if (state.csmFilter !== "ALL") accounts = accounts.filter((a) => a.csmId === state.csmFilter);
  return accounts;
}

function getAccount(id) {
  return allAccounts().find((a) => a.id === id) || null;
}

function getVisibleRisks() {
  const visibleIds = new Set(getVisibleAccounts(true).map((a) => a.id));
  return baseData.risks.filter((r) => visibleIds.has(r.accountId));
}

function getVisibleAlerts() {
  const visibleIds = new Set(getVisibleAccounts(true).map((a) => a.id));
  return baseData.alerts
    .filter((a) => visibleIds.has(a.accountId))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function getVisibleCtas() {
  const visibleIds = new Set(getVisibleAccounts(true).map((a) => a.id));
  return state.ctas.filter((c) => visibleIds.has(c.accountId));
}

function getVisibleMeetings() {
  const visibleIds = new Set(getVisibleAccounts(true).map((a) => a.id));
  return state.meetings
    .filter((m) => visibleIds.has(m.accountId))
    .sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt));
}

function getRisksForAccount(accountId) {
  return baseData.risks.filter((r) => r.accountId === accountId);
}

function getCtasForAccount(accountId) {
  return state.ctas.filter((c) => c.accountId === accountId).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
}

function getMeetingsForAccount(accountId) {
  return state.meetings.filter((m) => m.accountId === accountId).sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt));
}

function getActivityHistoryForAccount(accountId) {
  return (state.activityHistory || [])
    .filter((row) => row.accountId === accountId)
    .sort((a, b) => new Date(b.at) - new Date(a.at));
}

function recordActivity(accountId, entry) {
  state.activityHistory = state.activityHistory || [];
  state.activityHistory.unshift({
    id: `ah-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    accountId,
    at: new Date().toISOString(),
    actor: entry.actor || currentActorName(),
    field: entry.field || "",
    fromValue: entry.fromValue ?? "",
    toValue: entry.toValue ?? "",
    source: entry.source || "USER",
    message: entry.message || "",
  });
}

function currentActorName() {
  if (state.role === "CSM") return selectedCsmUser()?.name || baseData.users.find((u) => u.role === "CSM")?.name || "CSM";
  if (state.dashboardLens === "CSM" && selectedCsmUser()) return selectedCsmUser().name;
  return baseData.users.find((u) => u.role === "CS_MANAGER")?.name || "CS Manager";
}

function appendCtaHistory(cta, text) {
  cta.history = Array.isArray(cta.history) ? cta.history : [];
  cta.history.push({
    at: new Date().toISOString(),
    by: currentActorName(),
    text,
  });
}

function isEqualAuditValue(a, b) {
  if (typeof a === "number" || typeof b === "number") return Number(a) === Number(b);
  return String(a) === String(b);
}

function filterAccountsByRenewalPeriod(accounts, year, quarter, period) {
  return accounts.filter((a) => {
    const d = new Date(`${a.renewalDate}T00:00:00`);
    if (Number.isNaN(d.getTime())) return false;
    if (d.getFullYear() !== Number(year)) return false;
    if (period === "YEAR") return true;
    const q = Math.floor(d.getMonth() / 3) + 1;
    return q === Number(quarter);
  });
}

function buildArrBridge(accounts) {
  const startingArr = sum(accounts.map((a) => a.arrUsd));
  const closedArr = sum(accounts.filter((a) => isRenewalClosed(a)).map((a) => a.arrUsd));
  const openArr = sum(accounts.filter((a) => !isRenewalClosed(a)).map((a) => a.arrUsd));
  const forecastedArr = Math.round(sum(accounts.map((a) => a.arrUsd * effectiveRenewalRatio(a))));
  const arrLost = Math.max(0, startingArr - forecastedArr);
  const arrChurned = sum(accounts.filter((a) => Number(a.expectedArr) === 0).map((a) => a.arrUsd));
  return { startingArr, arrLost, arrChurned, closedArr, openArr, forecastedArr };
}

function weightedAverage(rows) {
  const totalWeight = sum(rows.map((r) => r.weight));
  if (!totalWeight) return 0;
  return sum(rows.map((r) => Number(r.value || 0) * Number(r.weight || 0))) / totalWeight;
}

function renderGrrTrendSvg(rows, targetRatio = 0.95) {
  if (!rows.length) return `<p class="muted">No weekly data for selected period.</p>`;
  const w = 720;
  const h = 260;
  const pad = { t: 18, r: 14, b: 34, l: 40 };
  const plotW = w - pad.l - pad.r;
  const plotH = h - pad.t - pad.b;
  const targetPct = targetRatio * 100;
  const grrVals = rows.map((r) => r.grrPct);
  const healthScaled = rows.map((r) => r.avgHealth); // both plotted on 0-100 scale
  const maxY = Math.max(100, ...grrVals, ...healthScaled, targetPct);
  const minY = 0;
  const xAt = (i) => pad.l + (rows.length === 1 ? plotW / 2 : (i / (rows.length - 1)) * plotW);
  const yAt = (v) => pad.t + (1 - (v - minY) / (maxY - minY || 1)) * plotH;
  const linePath = (vals) => vals.map((v, i) => `${i ? "L" : "M"} ${xAt(i).toFixed(1)} ${yAt(v).toFixed(1)}`).join(" ");
  const grrPath = linePath(grrVals);
  const healthPath = linePath(healthScaled);
  const targetY = yAt(targetPct).toFixed(1);
  const gridVals = [0, 25, 50, 75, 100];
  return `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="GRR pacing trend chart">
      ${gridVals.map((v) => `<line x1="${pad.l}" y1="${yAt(v)}" x2="${w - pad.r}" y2="${yAt(v)}" stroke="#e3eaf5" stroke-width="1"/>`).join("")}
      ${gridVals.map((v) => `<text x="${pad.l - 6}" y="${yAt(v) + 4}" text-anchor="end" font-size="10" fill="#66758f">${v}%</text>`).join("")}
      <line x1="${pad.l}" y1="${targetY}" x2="${w - pad.r}" y2="${targetY}" stroke="#d98e0f" stroke-dasharray="4 4" stroke-width="2"/>
      <path d="${grrPath}" fill="none" stroke="#2f6fed" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${healthPath}" fill="none" stroke="#0e7a6d" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
      ${rows.map((r, i) => `<circle cx="${xAt(i)}" cy="${yAt(r.grrPct)}" r="3" fill="#2f6fed"><title>${r.weekLabel}: GRR ${r.grrPct.toFixed(1)}%, Health ${r.avgHealth.toFixed(1)}, CTA New ${r.ctaNew}, Closed ${r.ctaClosed}</title></circle>`).join("")}
      ${rows.map((r, i) => `<text x="${xAt(i)}" y="${h - 12}" text-anchor="middle" font-size="9" fill="#66758f">${escapeHtml(r.weekLabel)}</text>`).join("")}
    </svg>`;
}

function renderArrBridgeSvg(bridge) {
  const items = [
    { label: "Starting ARR", value: bridge.startingArr, tone: "#2f6fed" },
    { label: "ARR Lost", value: bridge.arrLost, tone: "#c83d4f" },
    { label: "ARR Churned", value: bridge.arrChurned, tone: "#9f1239" },
    { label: "ARR Closed", value: bridge.closedArr, tone: "#0e7a6d" },
    { label: "ARR Open", value: bridge.openArr, tone: "#64748b" },
    { label: "ARR Forecasted", value: bridge.forecastedArr, tone: "#1d4ed8" },
  ];
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const w = 720;
  const h = 260;
  const pad = { t: 20, r: 12, b: 52, l: 48 };
  const plotW = w - pad.l - pad.r;
  const plotH = h - pad.t - pad.b;
  const bw = plotW / items.length * 0.68;
  return `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="ARR bridge chart">
      ${[0, 0.25, 0.5, 0.75, 1].map((p) => {
        const y = pad.t + (1 - p) * plotH;
        const val = Math.round(maxVal * p);
        return `<g><line x1="${pad.l}" y1="${y}" x2="${w - pad.r}" y2="${y}" stroke="#e3eaf5"/><text x="${pad.l - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#66758f">${compactCurrency(val)}</text></g>`;
      }).join("")}
      ${items.map((item, idx) => {
        const x = pad.l + (idx + 0.5) * (plotW / items.length) - bw / 2;
        const bh = (item.value / maxVal) * plotH;
        const y = pad.t + plotH - bh;
        return `
          <g>
            <rect x="${x}" y="${y}" width="${bw}" height="${Math.max(1, bh)}" rx="8" fill="${item.tone}" opacity="0.92">
              <title>${item.label}: ${currency(item.value)}</title>
            </rect>
            <text x="${x + bw / 2}" y="${y - 6}" text-anchor="middle" font-size="10" fill="#334155">${compactCurrency(item.value)}</text>
            <text x="${x + bw / 2}" y="${h - 22}" text-anchor="middle" font-size="9" fill="#66758f">${item.label}</text>
          </g>`;
      }).join("")}
    </svg>`;
}

function portfolioKpis(accounts) {
  const totalArr = sum(accounts.map((a) => a.arrUsd));
  const expectedWeighted = sum(accounts.map((a) => a.arrUsd * effectiveRenewalRatio(a)));
  const arrAtRiskAccounts = accounts.filter((a) => a.healthScore < 60 || a.renewalConfidence < 0.6);
  const allRisks = baseData.risks.filter((r) => accounts.some((a) => a.id === r.accountId));
  const openRenewalArr = sum(accounts.filter((a) => !isRenewalClosed(a)).map((a) => a.arrUsd));
  const closedRenewalArr = sum(accounts.filter((a) => isRenewalClosed(a)).map((a) => a.arrUsd));
  const closedResultArr = sum(accounts.filter((a) => isRenewalClosed(a)).map((a) => a.expectedArr));
  return {
    totalArr,
    grrForecast: totalArr ? expectedWeighted / totalArr : 0,
    arrAtRisk: sum(arrAtRiskAccounts.map((a) => a.arrUsd)),
    atRiskAccounts: arrAtRiskAccounts.length,
    stuckCount: accounts.filter((a) => a.cohort === "STUCK").length,
    stuckDelta: -1,
    unmitigatedRisks: allRisks.filter((r) => r.status === "OPEN" && !r.mitigationPlan.trim()).length,
    escalatedRisks: allRisks.filter((r) => r.escalatedToCsManager).length,
    openRenewalArr,
    closedRenewalArr,
    closedResultArr,
  };
}

function getPriorityQueue(accounts) {
  return accounts
    .map((account) => {
      const healthDrop = Math.max(0, -account.health7dDelta);
      const days = daysUntil(account.renewalDate);
      const renewalUrgency = clamp((180 - days) / 180, 0, 1) * 100;
      const riskCount = getRisksForAccount(account.id).filter((r) => r.status !== "RESOLVED").length;
      const overdue = Math.max(0, ebrOverdueDays(account));
      const score = healthDrop * 3 + renewalUrgency * 0.9 + riskCount * 14 + Math.min(45, overdue * 0.5);

      let reason = "Monitor";
      if (healthDrop >= 12) reason = "Health Drop";
      else if (days <= 45) reason = "Renewal Urgent";
      else if (riskCount >= 2) reason = "Risk Heavy";
      else if (overdue > 0) reason = "EBR Overdue";

      const summary = [
        healthDrop ? `Health ${healthDrop}pt drop` : `Health ${account.healthScore}`,
        `${days}d to renewal`,
        riskCount ? `${riskCount} open risk${riskCount > 1 ? "s" : ""}` : "No open risks",
        overdue > 0 ? `EBR overdue ${overdue}d` : "EBR within cadence",
      ].join(" · ");

      return { account, score, reason, summary };
    })
    .sort((a, b) => b.score - a.score);
}

function csmsForCurrentFilter() {
  const csmUsers = baseData.users.filter((u) => u.role === "CSM");
  return state.csmFilter === "ALL" ? csmUsers : csmUsers.filter((u) => u.id === state.csmFilter);
}

function allAccounts() {
  return Array.isArray(state.accounts) ? state.accounts : baseData.accounts;
}

function selectedCsmUser() {
  return baseData.users.find((u) => u.role === "CSM" && u.id === state.csmFilter) || null;
}

function getDashboardScopeAccounts() {
  if (state.dashboardLens === "CSM") {
    const csmId = state.csmFilter === "ALL" ? (baseData.users.find((u) => u.role === "CSM")?.id || null) : state.csmFilter;
    return allAccounts().filter((a) => !csmId || a.csmId === csmId);
  }
  return state.csmFilter === "ALL"
    ? [...allAccounts()]
    : allAccounts().filter((a) => a.csmId === state.csmFilter);
}

function getWeeklyDashboardTrend({ year, quarter, period, lens, csmId }) {
  const weeks = period === "YEAR" ? weeksInYear(year) : weeksInQuarter(year, quarter);
  const scopeAccounts = (lens === "CSM" && csmId)
    ? allAccounts().filter((a) => a.csmId === csmId)
    : (lens === "CSM"
      ? allAccounts().filter((a) => a.csmId === (baseData.users.find((u) => u.role === "CSM")?.id || ""))
      : (state.csmFilter === "ALL" ? [...allAccounts()] : allAccounts().filter((a) => a.csmId === state.csmFilter)));

  const rows = weeks.map((week, idx) => {
    const accountStats = scopeAccounts.map((account) => accountWeekSnapshot(account, week.start, idx));
    const totalArr = sum(accountStats.map((a) => a.arrUsd));
    const weighted = sum(accountStats.map((a) => a.arrUsd * a.renewalConfidence));
    const avgHealth = average(accountStats.map((a) => a.healthScore));
    const ctaOpen = countOpenCtasAtWeekEnd(scopeAccounts.map((a) => a.id), week.end);
    const ctaNew = countCtasCreatedInWeek(scopeAccounts.map((a) => a.id), week.start, week.end);
    const ctaClosed = countCtasClosedInWeek(scopeAccounts.map((a) => a.id), week.start, week.end);
    return {
      weekLabel: week.label,
      start: week.start,
      end: week.end,
      accountCount: scopeAccounts.length,
      grrPct: totalArr ? (weighted / totalArr) * 100 : 0,
      avgHealth,
      ctaOpen,
      ctaNew,
      ctaClosed,
    };
  });

  const label = period === "YEAR" ? `${year} (weekly)` : `Q${quarter} ${year} (weekly)`;
  return { rows, label };
}

function accountWeekSnapshot(account, weekStart, idx) {
  if (isRenewalClosed(account)) {
    return { arrUsd: account.arrUsd, healthScore: Number(account.healthScore), renewalConfidence: effectiveRenewalRatio(account) };
  }
  const d = Math.floor((new Date(weekStart).getTime() - Date.now()) / 86400000 / 7);
  const wobble = Math.sin((idx + account.id.length + account.arrUsd / 10000) * 0.8) * 2.8;
  const trendCarry = (account.health7dDelta * 0.22) - d * 0.08;
  const healthScore = clamp(account.healthScore + wobble + trendCarry, 35, 96);
  const projectedConfidence = clamp(account.renewalConfidence + ((healthScore - account.healthScore) * 0.004) + Math.cos(idx + account.renewalStage) * 0.01, 0.28, 0.98);
  const expectedRetentionRatio = account.arrUsd > 0 ? clamp(Number(account.expectedArr || 0) / Number(account.arrUsd), 0, 1) : 0;
  const renewalConfidence = projectedConfidence * expectedRetentionRatio;
  return { arrUsd: account.arrUsd, healthScore, renewalConfidence };
}

function countOpenCtasAtWeekEnd(accountIds, weekEndIso) {
  const ids = new Set(accountIds);
  const end = new Date(weekEndIso);
  return state.ctas.filter((cta) => {
    if (!ids.has(cta.accountId)) return false;
    const createdAt = new Date(cta.createdAt || `${cta.dueDate}T00:00:00Z`);
    if (createdAt > end) return false;
    if (!cta.closedAt) return !["DONE", "CANCELLED"].includes(cta.status);
    return new Date(cta.closedAt) > end;
  }).length;
}

function countCtasCreatedInWeek(accountIds, weekStartIso, weekEndIso) {
  const ids = new Set(accountIds);
  const start = new Date(weekStartIso);
  const end = new Date(weekEndIso);
  return state.ctas.filter((cta) => {
    if (!ids.has(cta.accountId)) return false;
    const createdAt = new Date(cta.createdAt || `${cta.dueDate}T00:00:00Z`);
    return createdAt >= start && createdAt <= end;
  }).length;
}

function countCtasClosedInWeek(accountIds, weekStartIso, weekEndIso) {
  const ids = new Set(accountIds);
  const start = new Date(weekStartIso);
  const end = new Date(weekEndIso);
  return state.ctas.filter((cta) => {
    if (!ids.has(cta.accountId) || !cta.closedAt) return false;
    const closedAt = new Date(cta.closedAt);
    return closedAt >= start && closedAt <= end;
  }).length;
}

function weeksInQuarter(year, quarter) {
  const startMonth = (quarter - 1) * 3;
  const start = startOfWeek(new Date(year, startMonth, 1));
  const endBoundary = new Date(year, startMonth + 3, 0);
  const rows = [];
  let cursor = new Date(start);
  while (cursor <= endBoundary) {
    const weekStart = new Date(cursor);
    const weekEnd = new Date(cursor);
    weekEnd.setDate(weekEnd.getDate() + 6);
    rows.push({
      start: weekStart.toISOString(),
      end: weekEnd.toISOString(),
      label: `${weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
    });
    cursor.setDate(cursor.getDate() + 7);
  }
  return rows;
}

function weeksInYear(year) {
  const start = startOfWeek(new Date(year, 0, 1));
  const endBoundary = new Date(year, 11, 31);
  const rows = [];
  let cursor = new Date(start);
  while (cursor <= endBoundary) {
    const weekStart = new Date(cursor);
    const weekEnd = new Date(cursor);
    weekEnd.setDate(weekEnd.getDate() + 6);
    rows.push({
      start: weekStart.toISOString(),
      end: weekEnd.toISOString(),
      label: `${weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
    });
    cursor.setDate(cursor.getDate() + 7);
  }
  return rows;
}

function startOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Monday start
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + diff);
  return d;
}

function currentQuarter() {
  return Math.floor(new Date().getMonth() / 3) + 1;
}

function renderStageDots(stage) {
  return `<span class="stage-dots">${[1,2,3,4,5,6].map((n) => `<span class="${n <= stage ? "on" : ""}" title="${n === 6 ? "Stage 6 (Closed)" : `Stage ${n}`}"></span>`).join("")}</span>`;
}

function cohortClass(cohort) {
  return COHORT_CLASS[cohort] || "gray";
}

function categoryClass(cat) {
  return CATEGORY_CLASS[cat] || "gray";
}

function isRenewalClosed(account) {
  return Number(account.renewalStage) >= 6 && (account.renewalCloseStatus || "OPEN") !== "OPEN";
}

function renewalCloseStatusLabel(status) {
  return ({
    OPEN: "Open",
    CLOSED_WON: "Closed Won",
    CLOSED_DG: "Closed DG",
    CLOSED_LOST: "Closed Lost",
  })[status] || status || "Open";
}

function effectiveRenewalRatio(account) {
  if (isRenewalClosed(account)) {
    return account.arrUsd > 0 ? clamp(Number(account.expectedArr) / Number(account.arrUsd), 0, 1) : 0;
  }
  if (!account.arrUsd) return 0;
  const expectedRetentionRatio = clamp(Number(account.expectedArr || 0) / Number(account.arrUsd), 0, 1);
  return clamp(Number(account.renewalConfidence || 0), 0, 1) * expectedRetentionRatio;
}

function userName(id) {
  return baseData.users.find((u) => u.id === id)?.name || "Unknown";
}

function accountName(id) {
  return getAccount(id)?.name || "Unknown";
}

function getOwnerIdForAccount(accountId) {
  return getAccount(accountId)?.csmId || baseData.users.find((u) => u.role === "CSM")?.id || "u_csm_1";
}

function ebrOverdueDays(account) {
  if (!account.lastEbrDate) return 999;
  const days = Math.floor((Date.now() - new Date(account.lastEbrDate).getTime()) / 86400000);
  return Math.max(0, days - 90);
}

function metricToneClass(score) {
  if (score < 60) return "metric-bad";
  if (score < 75) return "metric-warn";
  return "metric-good";
}

function scoreBandClass(percentValue) {
  if (percentValue >= 97) return "metric-good";
  if (percentValue >= 93) return "metric-warn";
  return "metric-bad";
}

function cohortSort(cohort) {
  return ({ STUCK: 1, TRACTION: 2, VALUE: 3, EMBEDDED: 4 })[cohort] || 99;
}

function nextMonthBuckets(count) {
  const now = new Date();
  const buckets = [];
  for (let i = 0; i < count; i += 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + i, 1));
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    buckets.push({ key: `${y}-${m}`, label: d.toLocaleDateString("en-US", { month: "short", year: "2-digit" }) });
  }
  return buckets;
}

function daysUntil(dateStr) {
  const target = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.ceil((target - today) / 86400000);
}

function daysSince(iso) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

function relativeTime(iso) {
  const d = daysSince(iso);
  if (d <= 0) return "today";
  if (d === 1) return "1 day ago";
  return `${d} days ago`;
}

function todayPlus(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function defaultAttendees(account) {
  return `${slugify(userName(account.csmId))}@company.com, customer.exec@${slugify(account.name)}.com`;
}

function slugify(str) {
  return String(str).toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");
}

function sum(values) {
  return values.reduce((acc, v) => acc + Number(v || 0), 0);
}

function average(values) {
  return values.length ? sum(values) / values.length : 0;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function currency(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value || 0);
}

function compactCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value || 0);
}

function percent(value) {
  return `${Math.round((value || 0) * 100)}%`;
}

function signedPctPoints(value) {
  const n = Number(value || 0);
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(1)} pts`;
}

function signedNumber(value, digits = 0) {
  const n = Number(value || 0);
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(digits)}`;
}

function formatDate(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

function formatShortDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function deltaLabel(delta, inverseBad = false) {
  if (!Number.isFinite(delta)) return "";
  if (delta === 0) return "No change";
  const sign = delta > 0 ? "+" : "";
  if (inverseBad) {
    return `${sign}${delta} count`;
  }
  return `${sign}${delta} pts / 7d`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(str) {
  return escapeHtml(str).replaceAll("`", "&#96;");
}
