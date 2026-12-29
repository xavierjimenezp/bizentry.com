/* bizentry.com — Interactive Guided Data-Entry & Live Schema Validator */
(function () {
  "use strict";

  const TEMPLATES = {
    invoice: {
      title: "Vendor Invoice Entry",
      subtitle: "Capture AP invoice header fields with tax-ID, currency, and due-date validation.",
      schemaId: "schema://ap.vendor_invoice.v2",
      fields: [
        {
          id: "invoiceNumber",
          label: "Invoice Reference",
          type: "text",
          placeholder: "INV-2026-0418",
          hint: "Format: INV-YYYY-NNNN",
        },
        {
          id: "vendorName",
          label: "Legal Vendor Name",
          type: "text",
          placeholder: "Northstar Precision Supply LLC",
          hint: "Minimum 3 characters",
        },
        {
          id: "taxId",
          label: "US Tax ID (EIN)",
          type: "text",
          placeholder: "84-2910457",
          hint: "Format: NN-NNNNNNN",
        },
        {
          id: "currency",
          label: "Currency (ISO-4217)",
          type: "text",
          placeholder: "USD",
          hint: "USD, EUR, GBP, or CAD",
        },
        {
          id: "amount",
          label: "Invoice Total",
          type: "number",
          placeholder: "14850.00",
          hint: "Between 1.00 and 250000.00",
        },
        {
          id: "issueDate",
          label: "Issue Date",
          type: "date",
          hint: "ISO YYYY-MM-DD",
        },
        {
          id: "dueDate",
          label: "Payment Due Date",
          type: "date",
          hint: "Must be on or after Issue Date",
          wide: true,
        },
      ],
      validSample: {
        invoiceNumber: "INV-2026-0418",
        vendorName: "Northstar Precision Supply LLC",
        taxId: "84-2910457",
        currency: "USD",
        amount: "14850.00",
        issueDate: "2026-05-01",
        dueDate: "2026-05-31",
      },
      errorSample: {
        invoiceNumber: "INV26-41",
        vendorName: "NS",
        taxId: "8429104",
        currency: "US$",
        amount: "-420.50",
        issueDate: "2026-05-20",
        dueDate: "2026-05-04",
      },
      rules: [
        {
          id: "r_inv_fmt",
          field: "invoiceNumber",
          name: "Invoice Reference Pattern",
          check: (d) => /^INV-20\d{2}-\d{4}$/.test(d.invoiceNumber.trim()),
          ok: "Matches canonical INV-YYYY-NNNN pattern",
          err: "Expected INV-20XX-NNNN (e.g. INV-2026-0418)",
        },
        {
          id: "r_vendor",
          field: "vendorName",
          name: "Required Legal Vendor Name",
          check: (d) => d.vendorName.trim().length >= 3,
          ok: "Non-empty legal entity name supplied",
          err: "Vendor name must contain at least 3 characters",
        },
        {
          id: "r_ein",
          field: "taxId",
          name: "EIN Tax Identifier Regex",
          check: (d) => /^\d{2}-\d{7}$/.test(d.taxId.trim()),
          ok: "Valid 9-digit EIN hyphenated format",
          err: "Must match NN-NNNNNNN (e.g. 84-2910457)",
        },
        {
          id: "r_curr",
          field: "currency",
          name: "ISO-4217 Currency Allowlist",
          check: (d) => /^(USD|EUR|GBP|CAD)$/.test(d.currency.trim().toUpperCase()),
          ok: "Supported settlement currency",
          err: "Use an ISO code: USD, EUR, GBP, or CAD",
        },
        {
          id: "r_amt",
          field: "amount",
          name: "Invoice Amount Numeric Bounds",
          check: (d) => {
            const n = Number(d.amount);
            return Number.isFinite(n) && n >= 1 && n <= 250000;
          },
          ok: "Within $1.00–$250,000.00 AP approval ceiling",
          err: "Amount must be a number between 1.00 and 250000.00",
        },
        {
          id: "r_dates",
          field: "dueDate",
          name: "Chronological Due-Date Check",
          check: (d) => Boolean(d.issueDate && d.dueDate && d.dueDate >= d.issueDate),
          ok: "Due date is on or after issue date",
          err: "Due date cannot precede invoice issue date",
        },
      ],
    },

    newhire: {
      title: "New Hire Onboarding Record",
      subtitle: "Validate employee IDs, corporate email domains, compensation bands, and start dates.",
      schemaId: "schema://hr.new_hire.v2",
      fields: [
        {
          id: "employeeId",
          label: "Employee ID",
          type: "text",
          placeholder: "EMP-2026-089",
          hint: "Format: EMP-YYYY-NNN",
        },
        {
          id: "fullName",
          label: "Full Legal Name",
          type: "text",
          placeholder: "Elena Vasquez",
          hint: "First and last name required",
        },
        {
          id: "workEmail",
          label: "Corporate Email",
          type: "email",
          placeholder: "e.vasquez@acme-ops.com",
          hint: "Valid business email address",
        },
        {
          id: "department",
          label: "Department Code",
          type: "text",
          placeholder: "ENG",
          hint: "ENG, OPS, FIN, or SALES",
        },
        {
          id: "baseSalary",
          label: "Annual Base (USD)",
          type: "number",
          placeholder: "118000",
          hint: "Band bounds: 45000 to 320000",
        },
        {
          id: "startDate",
          label: "Start Date",
          type: "date",
          hint: "Must be 2026-01-01 or later",
        },
      ],
      validSample: {
        employeeId: "EMP-2026-089",
        fullName: "Elena Vasquez",
        workEmail: "e.vasquez@acme-ops.com",
        department: "ENG",
        baseSalary: "118000",
        startDate: "2026-06-15",
      },
      errorSample: {
        employeeId: "E-89",
        fullName: "Elena",
        workEmail: "elena@gmail",
        department: "UNKNOWN",
        baseSalary: "24000",
        startDate: "2024-11-01",
      },
      rules: [
        {
          id: "r_emp_id",
          field: "employeeId",
          name: "Employee ID Pattern",
          check: (d) => /^EMP-20\d{2}-\d{3}$/.test(d.employeeId.trim()),
          ok: "Valid EMP-YYYY-NNN sequence",
          err: "Expected EMP-20XX-NNN (e.g. EMP-2026-089)",
        },
        {
          id: "r_fullname",
          field: "fullName",
          name: "First & Last Name Check",
          check: (d) => d.fullName.trim().split(/\s+/).length >= 2,
          ok: "Contains both given and family name",
          err: "Enter full legal name (first and last)",
        },
        {
          id: "r_email",
          field: "workEmail",
          name: "Work Email Syntax",
          check: (d) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(d.workEmail.trim()),
          ok: "Well-formed corporate email address",
          err: "Provide a valid email like name@company.com",
        },
        {
          id: "r_dept",
          field: "department",
          name: "Department Enum",
          check: (d) => /^(ENG|OPS|FIN|SALES)$/.test(d.department.trim().toUpperCase()),
          ok: "Recognized cost-center code",
          err: "Must be one of ENG, OPS, FIN, or SALES",
        },
        {
          id: "r_salary",
          field: "baseSalary",
          name: "Compensation Band Bounds",
          check: (d) => {
            const n = Number(d.baseSalary);
            return Number.isFinite(n) && n >= 45000 && n <= 320000;
          },
          ok: "Within approved payroll band ($45k–$320k)",
          err: "Annual base must fall between 45000 and 320000",
        },
        {
          id: "r_start",
          field: "startDate",
          name: "Active Hiring Year Guard",
          check: (d) => Boolean(d.startDate && d.startDate >= "2026-01-01"),
          ok: "Scheduled in active 2026+ onboarding cycle",
          err: "Start date must be on or after 2026-01-01",
        },
      ],
    },

    freight: {
      title: "Freight Manifest Dispatch",
      subtitle: "Enforce bill-of-lading format, UN/LOCODE ports, container seal checksums, and weight limits.",
      schemaId: "schema://logistics.freight_manifest.v3",
      fields: [
        {
          id: "bolNumber",
          label: "Bill of Lading #",
          type: "text",
          placeholder: "BOL-88412-US",
          hint: "Format: BOL-NNNNN-CC",
        },
        {
          id: "originPort",
          label: "Origin UN/LOCODE",
          type: "text",
          placeholder: "USSAV",
          hint: "5 uppercase letters (e.g. USSAV)",
        },
        {
          id: "destPort",
          label: "Destination UN/LOCODE",
          type: "text",
          placeholder: "NLRTM",
          hint: "5 uppercase letters, must differ from origin",
        },
        {
          id: "grossWeightKg",
          label: "Gross Weight (kg)",
          type: "number",
          placeholder: "18400",
          hint: "ISO container max: 500 to 30480 kg",
        },
        {
          id: "sealChecksum",
          label: "Seal Tag (Mod-7)",
          type: "text",
          placeholder: "SL-4207",
          hint: "Format SL-NNNN where digit sum is divisible by 7 (e.g. 4+2+0+7=13? No -> SL-4217 = 14)",
        },
        {
          id: "departDate",
          label: "Vessel Departure",
          type: "date",
          hint: "Valid ISO departure date",
        },
      ],
      validSample: {
        bolNumber: "BOL-88412-US",
        originPort: "USSAV",
        destPort: "NLRTM",
        grossWeightKg: "18400",
        sealChecksum: "SL-4217",
        departDate: "2026-06-08",
      },
      errorSample: {
        bolNumber: "BOL-99",
        originPort: "SAV",
        destPort: "SAV",
        grossWeightKg: "44500",
        sealChecksum: "SL-1111",
        departDate: "",
      },
      rules: [
        {
          id: "r_bol",
          field: "bolNumber",
          name: "Bill of Lading Pattern",
          check: (d) => /^BOL-\d{5}-[A-Z]{2}$/.test(d.bolNumber.trim().toUpperCase()),
          ok: "Canonical BOL-NNNNN-CC format",
          err: "Expected BOL-NNNNN-CC (e.g. BOL-88412-US)",
        },
        {
          id: "r_origin",
          field: "originPort",
          name: "Origin UN/LOCODE Format",
          check: (d) => /^[A-Z]{5}$/.test(d.originPort.trim().toUpperCase()),
          ok: "Valid 5-letter UN/LOCODE port",
          err: "Must be 5 letters (e.g. USSAV)",
        },
        {
          id: "r_dest",
          field: "destPort",
          name: "Distinct Destination Port",
          check: (d) => {
            const o = d.originPort.trim().toUpperCase();
            const dst = d.destPort.trim().toUpperCase();
            return /^[A-Z]{5}$/.test(dst) && dst !== o;
          },
          ok: "Valid destination distinct from origin",
          err: "Must be a 5-letter UN/LOCODE differing from origin",
        },
        {
          id: "r_weight",
          field: "grossWeightKg",
          name: "ISO Container Gross Weight",
          check: (d) => {
            const w = Number(d.grossWeightKg);
            return Number.isFinite(w) && w >= 500 && w <= 30480;
          },
          ok: "Within 30,480 kg ISO container limit",
          err: "Weight must be between 500 and 30480 kg",
        },
        {
          id: "r_seal",
          field: "sealChecksum",
          name: "Security Seal Mod-7 Checksum",
          check: (d) => {
            const m = /^SL-(\d{4})$/.exec(d.sealChecksum.trim().toUpperCase());
            if (!m) return false;
            const sum = m[1].split("").reduce((acc, ch) => acc + Number(ch), 0);
            return sum > 0 && sum % 7 === 0;
          },
          ok: "Seal prefix & Mod-7 digit checksum verified",
          err: "Use SL-NNNN where digits sum to a multiple of 7 (e.g. SL-4217)",
        },
        {
          id: "r_depart",
          field: "departDate",
          name: "Scheduled Departure Date",
          check: (d) => /^\d{4}-\d{2}-\d{2}$/.test(d.departDate.trim()),
          ok: "Valid ISO vessel departure date",
          err: "Select a valid departure date",
        },
      ],
    },
  };

  let activeTemplateKey = "invoice";
  let formState = Object.assign({}, TEMPLATES.invoice.validSample);

  const elFields = document.getElementById("wb-fields");
  const elRuleList = document.getElementById("wb-rule-list");
  const elRuleBadge = document.getElementById("wb-rule-badge");
  const elJsonOutput = document.getElementById("wb-json-output");
  const elFormTitle = document.getElementById("wb-form-title");
  const elFormSubtitle = document.getElementById("wb-form-subtitle");
  const elSchemaId = document.getElementById("wb-schema-id");
  const elScoreText = document.getElementById("wb-score-text");
  const elScoreFill = document.getElementById("wb-score-fill");
  const elScoreTrack = document.getElementById("wb-score-track");

  // Hero telemetry mirror elements
  const elHeroScoreRing = document.getElementById("hero-score-ring");
  const elHeroScoreValue = document.getElementById("hero-score-value");
  const elHeroStatusPill = document.getElementById("hero-status-pill");
  const elHeroTplName = document.getElementById("hero-template-name");
  const elHeroRulesSummary = document.getElementById("hero-rules-summary");
  const elHeroPillList = document.getElementById("hero-pill-list");

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlightJson(obj) {
    const raw = JSON.stringify(obj, null, 2);
    return escapeHtml(raw).replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        if (/^"/.test(match)) {
          if (/:$/.test(match)) return '<span class="json-key">' + match + "</span>";
          return '<span class="json-str">' + match + "</span>";
        }
        if (/true|false|null/.test(match)) return '<span class="json-bool">' + match + "</span>";
        return '<span class="json-num">' + match + "</span>";
      }
    );
  }

  function renderFields() {
    if (!elFields) return;
    const tpl = TEMPLATES[activeTemplateKey];
    elFormTitle.textContent = tpl.title;
    elFormSubtitle.textContent = tpl.subtitle;
    elSchemaId.textContent = tpl.schemaId;

    elFields.innerHTML = "";
    tpl.fields.forEach((field) => {
      const wrap = document.createElement("div");
      wrap.className = "field-group" + (field.wide ? " field-group--wide" : "");

      const labelRow = document.createElement("div");
      labelRow.className = "field-label-row";

      const label = document.createElement("label");
      label.setAttribute("for", "f-" + field.id);
      label.textContent = field.label;

      const stateTag = document.createElement("span");
      stateTag.className = "field-state";
      stateTag.id = "st-" + field.id;

      labelRow.appendChild(label);
      labelRow.appendChild(stateTag);

      const input = document.createElement("input");
      input.className = "field-input";
      input.id = "f-" + field.id;
      input.type = field.type;
      input.placeholder = field.placeholder || "";
      input.value = formState[field.id] ?? "";
      if (field.type === "number") input.step = "any";

      input.addEventListener("input", () => {
        formState[field.id] = input.value;
        evaluateAndRender();
      });

      const hint = document.createElement("span");
      hint.className = "field-hint";
      hint.id = "hint-" + field.id;
      hint.textContent = field.hint || "";

      wrap.appendChild(labelRow);
      wrap.appendChild(input);
      wrap.appendChild(hint);
      elFields.appendChild(wrap);
    });
  }

  function evaluateAndRender() {
    if (!elRuleList) return;
    const tpl = TEMPLATES[activeTemplateKey];
    const results = tpl.rules.map((rule) => ({
      rule,
      passed: Boolean(rule.check(formState)),
    }));

    const passedCount = results.filter((r) => r.passed).length;
    const total = results.length;
    const score = Math.round((passedCount / total) * 100);

    // Update field inline statuses
    const fieldStatusMap = {};
    results.forEach(({ rule, passed }) => {
      if (!fieldStatusMap[rule.field]) {
        fieldStatusMap[rule.field] = { passed, msg: passed ? rule.ok : rule.err };
      } else if (!passed) {
        fieldStatusMap[rule.field] = { passed: false, msg: rule.err };
      }
    });

    tpl.fields.forEach((field) => {
      const input = document.getElementById("f-" + field.id);
      const st = document.getElementById("st-" + field.id);
      const hint = document.getElementById("hint-" + field.id);
      const info = fieldStatusMap[field.id];
      if (!input || !st || !hint) return;
      if (!info) {
        st.textContent = "OK";
        st.className = "field-state is-pass";
        input.classList.remove("is-invalid");
        input.classList.add("is-valid");
        return;
      }
      if (info.passed) {
        st.textContent = "PASS";
        st.className = "field-state is-pass";
        input.classList.remove("is-invalid");
        input.classList.add("is-valid");
        hint.textContent = field.hint || info.msg;
        hint.classList.remove("is-error");
      } else {
        st.textContent = "FLAG";
        st.className = "field-state is-fail";
        input.classList.remove("is-valid");
        input.classList.add("is-invalid");
        hint.textContent = info.msg;
        hint.classList.add("is-error");
      }
    });

    // Update score progress bar
    elScoreText.textContent = `${score}% · ${passedCount} / ${total} rules passing`;
    elScoreFill.style.width = `${score}%`;
    elScoreTrack.setAttribute("aria-valuenow", String(score));
    elScoreFill.classList.remove("is-mid", "is-low");
    if (score < 50) elScoreFill.classList.add("is-low");
    else if (score < 100) elScoreFill.classList.add("is-mid");

    // Update rule checklist
    elRuleBadge.textContent = passedCount === total ? "ALL PASS" : `${total - passedCount} FLAGGED`;
    elRuleBadge.classList.toggle("is-fail", passedCount < total);

    elRuleList.innerHTML = results
      .map(({ rule, passed }) => {
        const cls = passed ? "is-pass" : "is-fail";
        const label = passed ? "PASS" : "FAIL";
        const msg = passed ? rule.ok : rule.err;
        return `
          <li class="rule-item ${cls}">
            <div class="rule-item-main">
              <strong>${escapeHtml(rule.name)}</strong>
              <span>${escapeHtml(msg)}</span>
            </div>
            <span class="rule-pill ${cls}">${label}</span>
          </li>
        `;
      })
      .join("");

    // Build typed JSON payload
    const typedData = {};
    tpl.fields.forEach((f) => {
      const raw = formState[f.id] ?? "";
      if (f.type === "number") {
        const num = Number(raw);
        typedData[f.id] = raw === "" || !Number.isFinite(num) ? null : num;
      } else {
        typedData[f.id] = raw.trim();
      }
    });

    const payload = {
      schema: tpl.schemaId,
      valid: passedCount === total,
      validation_score: score,
      rules_passed: passedCount,
      rules_total: total,
      record: typedData,
    };

    elJsonOutput.innerHTML = highlightJson(payload);
    elJsonOutput.dataset.rawJson = JSON.stringify(payload, null, 2);

    // Sync Hero Telemetry Preview
    if (elHeroScoreRing) {
      elHeroScoreRing.style.setProperty("--score", String(score));
      elHeroScoreRing.classList.toggle("is-warn", score < 100);
      elHeroScoreValue.textContent = `${score}%`;
      elHeroStatusPill.textContent = score === 100 ? "SCHEMA VALID" : "NEEDS REVIEW";
      elHeroStatusPill.classList.toggle("is-warn", score < 100);
      elHeroTplName.textContent = tpl.title;
      elHeroRulesSummary.textContent = `${passedCount} of ${total} schema rules passing`;
      if (elHeroPillList) {
        elHeroPillList.innerHTML = results
          .slice(0, 4)
          .map(({ rule, passed }) => {
            const cls = passed ? "is-pass" : "is-fail";
            const icon = passed ? "✓" : "!";
            const shortName = rule.name.split(" ").slice(0, 2).join(" ");
            return `<div class="mini-pill ${cls}"><span>${icon}</span> ${escapeHtml(shortName)}</div>`;
          })
          .join("");
      }
    }
  }

  function switchTemplate(key) {
    if (!TEMPLATES[key]) return;
    activeTemplateKey = key;
    formState = Object.assign({}, TEMPLATES[key].validSample);
    document.querySelectorAll(".tpl-tab").forEach((btn) => {
      const active = btn.dataset.template === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    renderFields();
    evaluateAndRender();
  }

  // Bind workbench controls
  document.querySelectorAll(".tpl-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTemplate(btn.dataset.template));
  });

  const btnErrors = document.getElementById("btn-load-errors");
  if (btnErrors) {
    btnErrors.addEventListener("click", () => {
      formState = Object.assign({}, TEMPLATES[activeTemplateKey].errorSample);
      renderFields();
      evaluateAndRender();
      showToast("Loaded sample with deliberate validation errors.");
    });
  }

  const btnFix = document.getElementById("btn-auto-fix");
  if (btnFix) {
    btnFix.addEventListener("click", () => {
      formState = Object.assign({}, TEMPLATES[activeTemplateKey].validSample);
      renderFields();
      evaluateAndRender();
      showToast("Auto-fixed all fields — 100% schema compliant.");
    });
  }

  const btnCopy = document.getElementById("btn-copy-json");
  if (btnCopy) {
    btnCopy.addEventListener("click", () => {
      const raw = elJsonOutput ? elJsonOutput.dataset.rawJson || "" : "";
      if (navigator.clipboard && raw) {
        navigator.clipboard.writeText(raw).then(
          () => showToast("Copied validated JSON payload to clipboard."),
          () => showToast("Payload ready in JSON viewer.")
        );
      } else {
        showToast("Payload ready in JSON viewer.");
      }
    });
  }

  // Mobile nav toggle
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("primary-nav");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Initial render
  if (elFields) {
    renderFields();
    evaluateAndRender();
  }
})();
