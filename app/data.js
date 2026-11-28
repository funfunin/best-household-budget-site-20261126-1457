// Hearth & Ledger — seed data for the example household.
// Clearly labelled example figures; the app recomputes every total live
// from these records, and the user can edit, add or delete any of them.
window.HL_SEED = {
  household: "The Kim household — example family of four",
  month: "November 2026",
  currency: "USD",
  monthlyIncome: 5200,
  incomeSources: [
    { label: "Salary — Min-jun", amount: 3400 },
    { label: "Salary — Seo-yeon", amount: 1500 },
    { label: "Freelance design", amount: 300 }
  ],
  categories: [
    { id: "housing", name: "Housing", color: "#2f6f4f", limit: 1500 },
    { id: "food", name: "Food & groceries", color: "#d97706", limit: 700 },
    { id: "transport", name: "Transport", color: "#2563eb", limit: 320 },
    { id: "utilities", name: "Utilities", color: "#7c3aed", limit: 260 },
    { id: "entertainment", name: "Entertainment", color: "#db2777", limit: 200 },
    { id: "health", name: "Health", color: "#0891b2", limit: 180 },
    { id: "savings", name: "Savings", color: "#65a30d", limit: 800 }
  ],
  // 50/30/20 mapping: which categories count as needs / wants.
  rule503020: {
    needs: ["housing", "food", "transport", "utilities", "health"],
    wants: ["entertainment"],
    savings: ["savings"]
  },
  expenses: [
    { id: "e01", date: "2026-11-01", label: "Monthly rent", category: "housing", amount: 1450 },
    { id: "e02", date: "2026-11-02", label: "Weekly groceries — market", category: "food", amount: 132.40 },
    { id: "e03", date: "2026-11-03", label: "Bus & subway pass", category: "transport", amount: 86.00 },
    { id: "e04", date: "2026-11-04", label: "Electricity bill", category: "utilities", amount: 94.20 },
    { id: "e05", date: "2026-11-05", label: "Cinema night — family", category: "entertainment", amount: 48.00 },
    { id: "e06", date: "2026-11-06", label: "Groceries — supermarket", category: "food", amount: 118.75 },
    { id: "e07", date: "2026-11-08", label: "Petrol", category: "transport", amount: 52.30 },
    { id: "e08", date: "2026-11-09", label: "Internet & phone", category: "utilities", amount: 89.00 },
    { id: "e09", date: "2026-11-10", label: "Pharmacy — vitamins", category: "health", amount: 34.50 },
    { id: "e10", date: "2026-11-11", label: "Takeaway dinner", category: "food", amount: 42.90 },
    { id: "e11", date: "2026-11-12", label: "Streaming subscription", category: "entertainment", amount: 15.99 },
    { id: "e12", date: "2026-11-13", label: "Groceries — market", category: "food", amount: 96.10 },
    { id: "e13", date: "2026-11-15", label: "Dentist check-up", category: "health", amount: 120.00 },
    { id: "e14", date: "2026-11-16", label: "Car insurance (monthly)", category: "transport", amount: 110.00 },
    { id: "e15", date: "2026-11-18", label: "Water bill", category: "utilities", amount: 41.60 },
    { id: "e16", date: "2026-11-19", label: "Groceries — supermarket", category: "food", amount: 141.20 },
    { id: "e17", date: "2026-11-20", label: "Board game night", category: "entertainment", amount: 36.50 },
    { id: "e18", date: "2026-11-21", label: "Transfer to savings", category: "savings", amount: 800.00 },
    { id: "e19", date: "2026-11-23", label: "Groceries — market", category: "food", amount: 88.45 },
    { id: "e20", date: "2026-11-25", label: "Petrol", category: "transport", amount: 47.80 },
    { id: "e21", date: "2026-11-26", label: "School supplies", category: "food", amount: 0, note: "placeholder removed" }
  ].filter(function (e) { return e.amount > 0; }),
  // Past months, for the dashboard trend chart (spent, saved).
  history: [
    { month: "Jun", spent: 3980, saved: 720 },
    { month: "Jul", spent: 4210, saved: 690 },
    { month: "Aug", spent: 4050, saved: 750 },
    { month: "Sep", spent: 4320, saved: 680 },
    { month: "Oct", spent: 4150, saved: 800 },
    { month: "Nov", spent: 0, saved: 0 } // filled in live from expenses
  ],
  goals: [
    { id: "g01", name: "Emergency fund", target: 10000, saved: 6400, monthly: 400 },
    { id: "g02", name: "Summer holiday — Jeju", target: 2400, saved: 1350, monthly: 250 },
    { id: "g03", name: "New family car", target: 18000, saved: 4200, monthly: 500 }
  ]
};
