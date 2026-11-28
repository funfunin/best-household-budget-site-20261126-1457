// Hearth & Ledger — all logic runs in the browser, offline.
// State lives in localStorage; the seed in data.js is used on first load.
(function () {
  "use strict";
  var KEY = "hearth-ledger-v1";

  function money(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function money0(n) {
    return "$" + Math.round(n).toLocaleString("en-US");
  }
  function pct(n) { return Math.round(n) + "%"; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function uid() { return "x" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
  function $(id) { return document.getElementById(id); }
  function catById(id) {
    var c = state.categories.filter(function (x) { return x.id === id; })[0];
    return c || { id: id, name: id, color: "#999999", limit: 0 };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.expenses && s.categories) return s;
      }
    } catch (e) { /* fall through to seed */ }
    return JSON.parse(JSON.stringify(window.HL_SEED));
  }
  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
  }
  var state = loadState();

  function spentByCategory() {
    var out = {};
    state.categories.forEach(function (c) { out[c.id] = 0; });
    state.expenses.forEach(function (e) {
      if (out[e.category] === undefined) out[e.category] = 0;
      out[e.category] += e.amount;
    });
    return out;
  }
  function totalSpent() {
    return state.expenses.reduce(function (a, e) { return a + e.amount; }, 0);
  }
  function totalLimits() {
    return state.categories.reduce(function (a, c) { return a + c.limit; }, 0);
  }

  // ---------- Routing ----------
  var VIEWS = ["dashboard", "expenses", "budget", "goals", "rule"];
  function route() {
    var hash = location.hash.replace(/^#\/?/, "") || "dashboard";
    if (VIEWS.indexOf(hash) === -1) hash = "dashboard";
    VIEWS.forEach(function (v) {
      $("view-" + v).classList.toggle("hidden", v !== hash);
    });
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === hash);
    });
    if (hash === "dashboard") renderDashboard();
    if (hash === "expenses") renderExpenses();
    if (hash === "budget") renderBudget();
    if (hash === "goals") renderGoals();
    if (hash === "rule") renderRule();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  // ---------- Dashboard ----------
  function drawDonut(canvas, data) {
    var ctx = canvas.getContext("2d");
    var w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2, r = 105, inner = 62;
    ctx.clearRect(0, 0, w, h);
    var total = data.reduce(function (a, d) { return a + d.value; }, 0);
    if (total <= 0) {
      ctx.fillStyle = "#6b7280"; ctx.font = "16px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("No spending yet", cx, cy);
      return;
    }
    var a0 = -Math.PI / 2;
    data.forEach(function (d) {
      var a1 = a0 + (d.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = d.color;
      ctx.fill();
      a0 = a1;
    });
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#24312a"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(money0(total), cx, cy - 2);
    ctx.fillStyle = "#6b7280"; ctx.font = "13px sans-serif";
    ctx.fillText("spent in Nov", cx, cy + 20);
  }

  function drawBars(canvas, history) {
    var ctx = canvas.getContext("2d");
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    var max = 0;
    history.forEach(function (m) { max = Math.max(max, m.spent, m.saved); });
    max = Math.ceil(max / 1000) * 1000;
    var padL = 44, padB = 28, padT = 32, cw = (w - padL - 12) / history.length;
    ctx.font = "11px sans-serif"; ctx.fillStyle = "#6b7280"; ctx.textAlign = "right";
    for (var g = 0; g <= 4; g++) {
      var y = padT + (h - padB - padT) * (1 - g / 4);
      ctx.strokeStyle = "#eee9db"; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - 8, y); ctx.stroke();
      ctx.fillText("$" + Math.round(max * g / 4 / 1000) + "k", padL - 6, y + 4);
    }
    history.forEach(function (m, i) {
      var x = padL + i * cw + cw * 0.18;
      var bw = cw * 0.26;
      var base = h - padB;
      var hs = (m.spent / max) * (h - padB - padT);
      var hv = (m.saved / max) * (h - padB - padT);
      ctx.fillStyle = "#2f6f4f"; ctx.fillRect(x, base - hs, bw, hs);
      ctx.fillStyle = "#d97706"; ctx.fillRect(x + bw + 3, base - hv, bw, hv);
      ctx.fillStyle = "#24312a"; ctx.textAlign = "center"; ctx.font = "12px sans-serif";
      ctx.fillText(m.month, padL + i * cw + cw / 2, h - 8);
    });
    ctx.textAlign = "left"; ctx.font = "12px sans-serif";
    ctx.fillStyle = "#2f6f4f"; ctx.fillRect(w - 150, 4, 10, 10); ctx.fillText("Spent", w - 136, 13);
    ctx.fillStyle = "#d97706"; ctx.fillRect(w - 84, 4, 10, 10); ctx.fillText("Saved", w - 70, 13);
  }

  function renderDashboard() {
    var spent = totalSpent();
    var income = state.monthlyIncome;
    var left = income - spent;
    var saved = 0;
    state.expenses.forEach(function (e) { if (e.category === "savings") saved += e.amount; });
    var rate = income > 0 ? (saved / income) * 100 : 0;
    $("stat-income").textContent = money0(income);
    $("stat-income-sub").textContent = state.incomeSources.length + " income sources";
    $("stat-spent").textContent = money0(spent);
    $("stat-spent-sub").textContent = state.expenses.length + " expenses recorded";
    var leftEl = $("stat-left");
    leftEl.textContent = money0(left);
    leftEl.parentElement.classList.toggle("over", left < 0);
    $("stat-left-sub").textContent = left < 0 ? "Over income this month" : "Available for the rest of November";
    $("stat-rate").textContent = pct(rate);
    $("stat-rate-sub").textContent = money0(saved) + " set aside as savings";

    var byCat = spentByCategory();
    var donutData = state.categories
      .filter(function (c) { return byCat[c.id] > 0 && c.id !== "savings"; })
      .map(function (c) { return { color: c.color, value: byCat[c.id], name: c.name }; })
      .sort(function (a, b) { return b.value - a.value; });
    drawDonut($("donut"), donutData);
    $("donut-legend").innerHTML = donutData.map(function (d) {
      return "<li><span class=\"swatch\" style=\"background:" + d.color + "\"></span>" +
        esc(d.name) + "<span class=\"amt\">" + money(d.value) + "</span></li>";
    }).join("");

    var hist = state.history.map(function (m) {
      if (m.month === "Nov") return { month: "Nov", spent: spent, saved: saved };
      return m;
    });
    drawBars($("bars"), hist);

    var alerts = [];
    state.categories.forEach(function (c) {
      if (c.id === "savings") return;
      var s = byCat[c.id] || 0;
      if (c.limit > 0 && s > c.limit) {
        alerts.push({ cls: "warn", text: c.name + " is over budget by " + money(s - c.limit) + " (" + money(s) + " of " + money0(c.limit) + ")." });
      } else if (c.limit > 0 && s > c.limit * 0.85) {
        alerts.push({ cls: "warn", text: c.name + " is at " + pct(s / c.limit * 100) + " of its budget — " + money(c.limit - s) + " left." });
      }
    });
    if (alerts.length === 0) alerts.push({ cls: "ok", text: "All categories are within budget. Nice work." });
    $("alerts").innerHTML = alerts.map(function (a) {
      return "<li class=\"" + a.cls + "\">" + esc(a.text) + "</li>";
    }).join("");

    var recent = state.expenses.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 6);
    $("recent-list").innerHTML = recent.map(function (e) {
      return "<li><span>" + esc(e.label) + " · " + esc(catById(e.category).name) + "</span><strong>" + money(e.amount) + "</strong></li>";
    }).join("");
  }

  // ---------- Expenses ----------
  var editingId = null;
  function fillCategorySelects() {
    var opts = state.categories.map(function (c) {
      return "<option value=\"" + c.id + "\">" + esc(c.name) + "</option>";
    }).join("");
    $("f-category").innerHTML = opts;
    $("l-category").innerHTML = opts;
    var filterOpts = "<option value=\"\">All categories</option>" + opts;
    if ($("expense-filter").options.length <= 1) $("expense-filter").innerHTML = filterOpts;
  }
  function renderExpenses() {
    fillCategorySelects();
    var q = ($("expense-search").value || "").toLowerCase();
    var f = $("expense-filter").value;
    var sort = $("expense-sort").value;
    var rows = state.expenses.filter(function (e) {
      if (f && e.category !== f) return false;
      if (q && e.label.toLowerCase().indexOf(q) === -1 && catById(e.category).name.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    rows.sort(function (a, b) {
      if (sort === "date-asc") return a.date.localeCompare(b.date);
      if (sort === "amount-desc") return b.amount - a.amount;
      if (sort === "amount-asc") return a.amount - b.amount;
      return b.date.localeCompare(a.date);
    });
    $("expense-count").textContent = rows.length + " of " + state.expenses.length;
    $("expense-empty").hidden = rows.length > 0;
    $("expense-rows").innerHTML = rows.map(function (e) {
      var c = catById(e.category);
      return "<tr><td>" + esc(e.date) + "</td><td>" + esc(e.label) + "</td>" +
        "<td><span class=\"cat-dot\" style=\"background:" + c.color + "\"></span>" + esc(c.name) + "</td>" +
        "<td class=\"num\">" + money(e.amount) + "</td>" +
        "<td class=\"row-actions\"><button type=\"button\" data-edit=\"" + e.id + "\">Edit</button>" +
        "<button type=\"button\" class=\"del\" data-del=\"" + e.id + "\">Delete</button></td></tr>";
    }).join("");
  }
  function resetExpenseForm() {
    editingId = null;
    $("expense-form").reset();
    $("f-date").value = "2026-11-28";
    $("f-submit").textContent = "Add expense";
    $("f-cancel").classList.add("hidden");
  }
  $("expense-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var label = $("f-label").value.trim();
    var amount = parseFloat($("f-amount").value);
    var date = $("f-date").value;
    var cat = $("f-category").value;
    if (!label || !date || !(amount > 0)) return;
    if (editingId) {
      var e = state.expenses.filter(function (x) { return x.id === editingId; })[0];
      if (e) { e.label = label; e.amount = amount; e.date = date; e.category = cat; }
    } else {
      state.expenses.push({ id: uid(), date: date, label: label, category: cat, amount: amount });
    }
    saveState();
    resetExpenseForm();
    renderExpenses();
  });
  $("f-cancel").addEventListener("click", resetExpenseForm);
  $("expense-rows").addEventListener("click", function (ev) {
    var t = ev.target;
    var del = t.getAttribute("data-del");
    var edit = t.getAttribute("data-edit");
    if (del) {
      state.expenses = state.expenses.filter(function (e) { return e.id !== del; });
      saveState(); renderExpenses();
    } else if (edit) {
      var e = state.expenses.filter(function (x) { return x.id === edit; })[0];
      if (!e) return;
      editingId = edit;
      $("f-date").value = e.date; $("f-label").value = e.label;
      $("f-category").value = e.category; $("f-amount").value = e.amount;
      $("f-submit").textContent = "Save changes";
      $("f-cancel").classList.remove("hidden");
      $("f-label").focus();
      window.scrollTo(0, 0);
    }
  });
  ["expense-search", "expense-filter", "expense-sort"].forEach(function (id) {
    $(id).addEventListener("input", renderExpenses);
  });

  // ---------- Budget ----------
  function renderBudget() {
    fillCategorySelects();
    var byCat = spentByCategory();
    $("budget-list").innerHTML = state.categories.map(function (c) {
      var s = byCat[c.id] || 0;
      var ratio = c.limit > 0 ? s / c.limit : 0;
      var cls = ratio > 1 ? "over" : (ratio > 0.85 ? "warn" : "");
      var note = "";
      if (c.limit > 0 && s > c.limit) note = "<div class=\"b-note over\">Over budget by " + money(s - c.limit) + "</div>";
      else if (c.limit > 0) note = "<div class=\"b-note\">" + money(c.limit - s) + " remaining of " + money0(c.limit) + "</div>";
      else note = "<div class=\"b-note\">No limit set</div>";
      return "<div class=\"budget-row\"><div class=\"b-head\"><span><span class=\"cat-dot\" style=\"background:" + c.color + "\"></span>" +
        esc(c.name) + "</span><strong>" + money(s) + " / " + money0(c.limit) + "</strong></div>" +
        "<div class=\"bar " + cls + "\"><span style=\"width:" + Math.min(100, ratio * 100) + "%\"></span></div>" + note + "</div>";
    }).join("");
    $("budget-totals").textContent = "Total limits " + money0(totalLimits()) + " · total spent " + money0(totalSpent()) +
      " · income " + money0(state.monthlyIncome);
    $("l-amount").value = state.categories[0].limit;
    $("i-amount").value = state.monthlyIncome;
  }
  $("limit-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var c = state.categories.filter(function (x) { return x.id === $("l-category").value; })[0];
    var v = parseFloat($("l-amount").value);
    if (c && v >= 0) { c.limit = Math.round(v); saveState(); renderBudget(); }
  });
  $("l-category").addEventListener("change", function () {
    var c = state.categories.filter(function (x) { return x.id === $("l-category").value; })[0];
    if (c) $("l-amount").value = c.limit;
  });
  $("income-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var v = parseFloat($("i-amount").value);
    if (v >= 0) { state.monthlyIncome = Math.round(v); saveState(); renderBudget(); }
  });
  $("reset-data").addEventListener("click", function () {
    if (window.confirm("Reset all data back to the example household?")) {
      localStorage.removeItem(KEY);
      state = JSON.parse(JSON.stringify(window.HL_SEED));
      saveState();
      renderBudget(); renderExpenses(); renderDashboard();
    }
  });

  // ---------- Goals ----------
  function goalMonths(g) {
    var remaining = g.target - g.saved;
    if (remaining <= 0) return 0;
    if (!(g.monthly > 0)) return Infinity;
    return Math.ceil(remaining / g.monthly);
  }
  function goalDate(g) {
    var m = goalMonths(g);
    if (!isFinite(m)) return "—";
    if (m === 0) return "Reached!";
    var d = new Date(2026, 10, 28);
    d.setMonth(d.getMonth() + m);
    return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }
  function renderGoals() {
    $("goal-cards").innerHTML = state.goals.map(function (g) {
      var ratio = Math.min(1, g.saved / g.target);
      var m = goalMonths(g);
      var eta = m === 0 ? "Goal reached — well done!" : "About " + m + " month" + (m === 1 ? "" : "s") + " to go · " + goalDate(g);
      return "<article class=\"card goal-card\"><button type=\"button\" class=\"del\" data-goal-del=\"" + g.id + "\">Remove</button>" +
        "<h3>" + esc(g.name) + "</h3>" +
        "<p class=\"goal-amounts\">" + money(g.saved) + " saved of " + money0(g.target) + " · " + money0(g.monthly) + " / month</p>" +
        "<div class=\"bar\"><span style=\"width:" + (ratio * 100) + "%\"></span></div>" +
        "<p class=\"goal-eta" + (m === 0 ? " done" : "") + "\">" + esc(eta) + "</p></article>";
    }).join("");
  }
  $("goal-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = $("g-name").value.trim();
    var target = parseFloat($("g-target").value);
    var saved = parseFloat($("g-saved").value) || 0;
    var monthly = parseFloat($("g-monthly").value);
    if (!name || !(target > 0) || !(monthly > 0)) return;
    var g = { id: uid(), name: name, target: Math.round(target), saved: Math.round(saved), monthly: Math.round(monthly) };
    state.goals.push(g);
    saveState(); renderGoals();
    var m = goalMonths(g);
    $("goal-result").textContent = m === 0
      ? "“" + name + "” is already fully funded."
      : "“" + name + "”: saving " + money0(monthly) + " a month reaches " + money0(target) + " in about " + m + " months (" + goalDate(g) + ").";
    $("goal-form").reset();
    $("g-saved").value = "0";
  });
  $("goal-cards").addEventListener("click", function (ev) {
    var del = ev.target.getAttribute("data-goal-del");
    if (del) {
      state.goals = state.goals.filter(function (g) { return g.id !== del; });
      saveState(); renderGoals();
    }
  });

  // ---------- 50/30/20 ----------
  function renderRule() {
    var income = state.monthlyIncome;
    $("r-income").value = income;
    var needs = income * 0.5, wants = income * 0.3, savings = income * 0.2;
    $("split-bars").innerHTML =
      "<div class=\"bar\" style=\"background:#e7e0d2\"><span style=\"width:50%;background:#2f6f4f\">Needs 50%</span></div>" +
      "<div class=\"bar\" style=\"background:#e7e0d2\"><span style=\"width:30%;background:#d97706\">Wants 30%</span></div>" +
      "<div class=\"bar\" style=\"background:#e7e0d2\"><span style=\"width:20%;background:#65a30d\">Savings 20%</span></div>";
    $("split-numbers").innerHTML =
      "<div><strong>" + money0(needs) + "</strong><span>Needs — 50% of income</span></div>" +
      "<div><strong>" + money0(wants) + "</strong><span>Wants — 30% of income</span></div>" +
      "<div><strong>" + money0(savings) + "</strong><span>Savings — 20% of income</span></div>";
    var byCat = spentByCategory();
    var r = state.rule503020;
    function groupSum(ids) {
      return ids.reduce(function (a, id) { return a + (byCat[id] || 0); }, 0);
    }
    var actual = { needs: groupSum(r.needs), wants: groupSum(r.wants), savings: groupSum(r.savings) };
    function row(label, target, actualV) {
      var diff = actualV - target;
      var note = diff > 0 ? "+" + money0(diff) + " over" : money0(-diff) + " under";
      return "<div class=\"compare-row\"><span>" + label + "</span><div class=\"bar\"><span style=\"width:" +
        Math.min(100, income > 0 ? (actualV / income) * 100 * 2 : 0) + "%\"></span></div>" +
        "<span class=\"num\">" + money0(actualV) + " (" + note + ")</span></div>";
    }
    $("rule-compare").innerHTML =
      row("Needs", needs, actual.needs) + row("Wants", wants, actual.wants) + row("Savings", savings, actual.savings) +
      "<p class=\"muted small\">Bars are scaled so the 50% target fills half the bar. The household saves " +
      money0(actual.savings) + " a month — " + (actual.savings >= savings ? "at or above" : "below") +
      " the 20% target of " + money0(savings) + ".</p>";
  }
  $("r-income").addEventListener("input", function () {
    var v = parseFloat($("r-income").value);
    if (v >= 0) { state.monthlyIncome = Math.round(v); saveState(); renderRule(); }
  });

  // ---------- Init ----------
  fillCategorySelects();
  resetExpenseForm();
  renderDashboard();
  route();
})();
