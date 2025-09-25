document.addEventListener("DOMContentLoaded", () => {
  // --- Mock Issues ---
  let issues = [
    { id: "#210", category: "Road", status: "Pending", location: "Main Street" },
    { id: "#215", category: "Water", status: "In Progress", location: "Lake View" },
    { id: "#218", category: "Sanitation", status: "Resolved", location: "Market Square" }
  ];

  // --- Populate Assigned Issues ---
  const tableBody = document.querySelector("#issuesTable tbody");
  function renderIssues() {
    tableBody.innerHTML = "";
    issues.forEach(issue => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${issue.id}</td>
        <td>${issue.category}</td>
        <td><span class="badge ${issue.status.toLowerCase().replace(" ", "")}">${issue.status}</span></td>
        <td>${issue.location}</td>
        <td>
          ${issue.status === "Pending" ? `<button class="btn small" onclick="startWork('${issue.id}')">Start</button>` : ""}
          ${issue.status === "In Progress" ? `<button class="btn small" onclick="markResolved('${issue.id}')">Resolve</button>` : ""}
        </td>
      `;
      tableBody.appendChild(row);
    });
    updateKPIs();
  }

  // --- KPI Update ---
  function updateKPIs() {
    document.querySelector("#kpi-assigned h3").innerText = issues.length;
    document.querySelector("#kpi-progress h3").innerText = issues.filter(i => i.status === "In Progress").length;
    document.querySelector("#kpi-resolved h3").innerText = issues.filter(i => i.status === "Resolved").length;
  }

  // --- Issue Actions ---
  window.startWork = function(id) {
    const issue = issues.find(i => i.id === id);
    if (issue) issue.status = "In Progress";
    renderIssues();
    addNotification(`🚧 Issue ${id} moved to In Progress`);
  };

  window.markResolved = function(id) {
    const issue = issues.find(i => i.id === id);
    if (issue) issue.status = "Resolved";
    renderIssues();
    addNotification(`✅ Issue ${id} marked as Resolved`);
  };

  // --- Sidebar Navigation ---
  document.querySelectorAll(".sidebar .menu li").forEach(li => {
    li.addEventListener("click", (e) => {
      if (li.id === "logoutBtn") {
        alert("Logging out...");
        window.location.href = "staff-login.html";
        return;
      }
      document.querySelectorAll(".content-section").forEach(sec => sec.classList.remove("active"));
      document.getElementById(li.dataset.section).classList.add("active");
      document.querySelectorAll(".sidebar .menu li").forEach(item => item.classList.remove("active"));
      li.classList.add("active");
    });
  });

  // --- Performance Chart ---
  new Chart(document.getElementById("performanceChart"), {
    type: "bar",
    data: {
      labels: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],
      datasets: [{
        label: "Issues Resolved",
        data: [1,2,1,3,2,1,4],
        backgroundColor: "#2ecc71"
      },{
        label: "Issues Assigned",
        data: [2,3,2,4,3,2,5],
        backgroundColor: "#3498db"
      }]
    }
  });

  // --- Notifications ---
  const notifList = document.getElementById("notifList");
  function addNotification(text) {
    const li = document.createElement("li");
    li.innerHTML = `${text} <button onclick="this.parentElement.remove()">Dismiss</button>`;
    notifList.prepend(li);
  }
  addNotification("⚠️ New issue assigned (#220)");
  addNotification("⏳ Deadline reminder for issue #215");

  // --- Google Map ---
  const map = new google.maps.Map(document.getElementById("mapContainer"), {
    center: { lat: 28.6139, lng: 77.2090 },
    zoom: 12,
  });
  issues.forEach(issue => {
    new google.maps.Marker({
      position: { lat: 28.61 + Math.random() * 0.02, lng: 77.21 + Math.random() * 0.02 },
      map,
      title: `${issue.id} - ${issue.category}`
    });
  });

  // Init
  renderIssues();
});
