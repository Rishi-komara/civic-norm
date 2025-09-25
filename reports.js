// Dummy issue dataset
const issues = [
  { id: 1, category: "Road", status: "Resolved", created: "2025-09-01", time: 12, satisfaction: 80 },
  { id: 2, category: "Water", status: "Pending", created: "2025-09-02", time: 0, satisfaction: 0 },
  { id: 3, category: "Sanitation", status: "Resolved", created: "2025-09-03", time: 8, satisfaction: 90 },
  { id: 4, category: "Electricity", status: "In Progress", created: "2025-09-05", time: 0, satisfaction: 0 },
  { id: 5, category: "Road", status: "Resolved", created: "2025-09-06", time: 15, satisfaction: 85 },
];

// Update KPIs
function updateKPIs(data) {
  document.getElementById("kpiTotal").innerText = data.length;
  document.getElementById("kpiResolved").innerText = data.filter(i => i.status === "Resolved").length;
  const resolved = data.filter(i => i.status === "Resolved" && i.time > 0);
  const avgTime = resolved.length ? (resolved.reduce((s, i) => s + i.time, 0) / resolved.length).toFixed(1) : 0;
  document.getElementById("kpiAvgTime").innerText = avgTime + " hrs";
  const satisfaction = resolved.length ? (resolved.reduce((s, i) => s + i.satisfaction, 0) / resolved.length).toFixed(0) : 0;
  document.getElementById("kpiSatisfaction").innerText = satisfaction + "%";
}

// Charts
let categoryChart, timeChart, statusChart;
function loadCharts(data) {
  const ctx1 = document.getElementById("categoryChart").getContext("2d");
  const ctx2 = document.getElementById("timeChart").getContext("2d");
  const ctx3 = document.getElementById("statusChart").getContext("2d");

  const categories = [...new Set(data.map(i => i.category))];
  const catCounts = categories.map(c => data.filter(i => i.category === c).length);

  if (categoryChart) categoryChart.destroy();
  categoryChart = new Chart(ctx1, {
    type: "pie",
    data: { labels: categories, datasets: [{ data: catCounts, backgroundColor: ["#3b82f6","#10b981","#f59e0b","#ef4444","#6366f1"] }] }
  });

  const dates = [...new Set(data.map(i => i.created))].sort();
  const dateCounts = dates.map(d => data.filter(i => i.created === d).length);

  if (timeChart) timeChart.destroy();
  timeChart = new Chart(ctx2, {
    type: "line",
    data: { labels: dates, datasets: [{ label: "Issues", data: dateCounts, borderColor: "#3b82f6", fill: false }] }
  });

  const statuses = ["Pending","In Progress","Resolved"];
  const statusCounts = statuses.map(s => data.filter(i => i.status === s).length);

  if (statusChart) statusChart.destroy();
  statusChart = new Chart(ctx3, {
    type: "bar",
    data: { labels: statuses, datasets: [{ data: statusCounts, backgroundColor: ["#f59e0b","#3b82f6","#10b981"] }] }
  });
}

// Export (demo)
function exportPDF() { alert("📄 PDF Report Generated (Demo)"); }
function exportExcel() { alert("📊 Excel Report Generated (Demo)"); }

// Filters
function applyFilters() {
  const from = document.getElementById("fromDate").value;
  const to = document.getElementById("toDate").value;
  const category = document.getElementById("filterCategory").value;

  let filtered = issues;
  if (from) filtered = filtered.filter(i => i.created >= from);
  if (to) filtered = filtered.filter(i => i.created <= to);
  if (category) filtered = filtered.filter(i => i.category === category);

  updateKPIs(filtered);
  loadCharts(filtered);
}

// Init
window.onload = () => {
  updateKPIs(issues);
  loadCharts(issues);
};
