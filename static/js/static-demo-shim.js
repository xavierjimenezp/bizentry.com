(() => {
  const SITE_DEMO = {"demo_label": "Schema validator", "demo_preset_only": false, "demo_types": [{"id": "entries", "label": "Entries"}, {"id": "checks", "label": "Checks"}, {"id": "reviews", "label": "Reviews"}], "demo_items": [{"name": "Vendor Invoice · INV-2026-0418", "provider": "Accounts Payable · Schema v2.4", "detail": "Structured supplier invoice with EIN format, currency code, and net-30 due-date validation.", "price": "$14,850.00", "meta": "Entry EN-101 · 6/6 rules passing", "badge": "Validated", "types": ["entries"]}, {"name": "New Hire Record · EMP-2026-089", "provider": "People Operations · Schema v2.1", "detail": "Employee onboarding record checking corporate email domain, start date, and salary band.", "price": "Band L5", "meta": "Entry EN-102 · 6/6 rules passing", "badge": "Validated", "types": ["entries"]}, {"name": "Freight Manifest · BOL-88412-US", "provider": "Logistics Desk · Schema v3.0", "detail": "Outbound container manifest enforcing UN/LOCODE port codes, gross weight, and seal checksum.", "price": "18,400 kg", "meta": "Entry EN-103 · 6/6 rules passing", "badge": "Validated", "types": ["entries"]}, {"name": "ISO-4217 Currency & Bounds · Rule", "provider": "Validation Engine · Format Guard", "detail": "Verifies three-letter currency codes and positive decimal amounts within approval ceilings.", "price": "Strict", "meta": "Check CH-201 · Regex + Range", "badge": "Active", "types": ["checks"]}, {"name": "Chronological Date Integrity · Rule", "provider": "Validation Engine · Temporal Guard", "detail": "Ensures invoice due dates and shipping windows never precede their issue timestamps.", "price": "Required", "meta": "Check CH-202 · Date Logic", "badge": "Active", "types": ["checks"]}, {"name": "Reference Pattern Checksum · Rule", "provider": "Validation Engine · ID Guard", "detail": "Enforces canonical prefixes and numeric segments across invoices, employees, and bills of lading.", "price": "Checksum", "meta": "Check CH-203 · Pattern Match", "badge": "Active", "types": ["checks"]}, {"name": "AP Batch #44 · Exception Queue", "provider": "Controller Review · Handoff", "detail": "Three supplier invoices flagged for tax-ID mismatch awaiting operator correction.", "price": "3 Flags", "meta": "Review RV-301 · Escalated", "badge": "Needs Fix", "types": ["reviews"]}, {"name": "Q2 Onboarding Intake · Audit", "provider": "HR Compliance · Handoff", "detail": "Verified new-hire records packaged as schema-compliant JSON for payroll import.", "price": "12 Ready", "meta": "Review RV-302 · Cleared", "badge": "Approved", "types": ["reviews"]}, {"name": "Port of Savannah Dispatch · Sign-Off", "provider": "Customs Desk · Handoff", "detail": "Manifest package checked against hazardous-class and container-weight tolerances.", "price": "Cleared", "meta": "Review RV-303 · Ready", "badge": "Ready", "types": ["reviews"]}]};
  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (!origFetch) return;

  function buildDemoPayload(urlString) {
    const parsed = new URL(urlString, window.location.origin);
    const validTypes = new Set(SITE_DEMO.demo_types.map((t) => t.id));
    const kind = (parsed.searchParams.get("type") || SITE_DEMO.demo_types[0].id).toLowerCase();
    if (!validTypes.has(kind)) {
      return { status: 400, body: { error: "Choose one of the available demo categories." } };
    }
    const rawQuery = SITE_DEMO.demo_preset_only
      ? ""
      : (parsed.searchParams.get("query") || "").trim().slice(0, 120);
    let items = SITE_DEMO.demo_items.filter((item) => item.types.includes(kind));
    if (rawQuery && !SITE_DEMO.demo_preset_only) {
      const needle = rawQuery.toLowerCase();
      items = [...items].sort((a, b) => {
        const aHit = Object.values(a).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        const bHit = Object.values(b).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        return aHit - bHit;
      });
      items = items.map((item) => ({ ...item, name: `${rawQuery} · ${item.name}` }));
    }
    return {
      status: 200,
      body: {
        demo: true,
        type: kind,
        query: rawQuery,
        label: SITE_DEMO.demo_label,
        results: items.slice(0, 3),
      },
    };
  }

  window.fetch = function staticDemoFetch(input, init) {
    const urlStr = typeof input === "string" ? input : (input && input.url) || "";
    if (/(^|\/)(api\/demo|api\/search)(\?|$)/.test(urlStr)) {
      const res = buildDemoPayload(urlStr);
      return Promise.resolve(
        new Response(JSON.stringify(res.body), {
          status: res.status,
          headers: { "Content-Type": "application/json" },
        })
      );
    }
    return origFetch(input, init);
  };
})();
