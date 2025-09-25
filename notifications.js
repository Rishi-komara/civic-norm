// Dummy notification data
let notifications = [
  { id: 1, type: "issue", title: "New Issue Reported", msg: "Pothole reported in Ward 5", time: "2 mins ago", read: false },
  { id: 2, type: "resolved", title: "Issue Resolved", msg: "Drainage issue resolved in Sector 3", time: "15 mins ago", read: false },
  { id: 3, type: "escalation", title: "Escalation Alert", msg: "Pending issue in Zone A over 7 days", time: "1 hr ago", read: true },
  { id: 4, type: "staff", title: "Staff Update", msg: "Ravi Kumar assigned to Issue #102", time: "2 hrs ago", read: false },
];

// Render notifications
function renderNotifications(list = notifications) {
  const container = document.getElementById("notificationList");
  container.innerHTML = "";
  list.forEach(n => {
    const li = document.createElement("li");
    li.className = `notification ${n.read ? "" : "unread"}`;
    li.innerHTML = `
      <div class="title">${n.title}</div>
      <div class="msg">${n.msg}</div>
      <div class="time">${n.time}</div>
    `;
    li.onclick = () => openDrawer(n);
    container.appendChild(li);
  });
}

// Filters
function filterNotifications() {
  const type = document.getElementById("filterType").value;
  if (!type) return renderNotifications(notifications);
  renderNotifications(notifications.filter(n => n.type === type));
}

// Mark all read
function markAllRead() {
  notifications.forEach(n => n.read = true);
  renderNotifications();
}

// Clear all
function clearAll() {
  notifications = [];
  renderNotifications();
}

// Drawer
function openDrawer(n) {
  document.getElementById("notifDetails").innerText = `
${n.title}\n\n${n.msg}\n\nTime: ${n.time}
`;
  document.getElementById("notifDrawer").classList.add("open");
}
function closeDrawer() {
  document.getElementById("notifDrawer").classList.remove("open");
}

// Init
window.onload = () => renderNotifications();
