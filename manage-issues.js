// manage-issues.js

// Firebase services ni variables lo pettukuntunnam
const auth = firebase.auth();
const db = firebase.firestore();

let allIssues = []; // Database nunchi vachina anni issues ni ikkada save cheskuntam

const tableBody = document.querySelector("#issuesTable tbody");
const overlay = document.getElementById("overlay");
const drawer = document.getElementById("issueDrawer");

// KOTTHA GA: Assign Modal elements
const assignOverlay = document.getElementById("assignOverlay");
const assignDrawer = document.getElementById("assignDrawer");
const staffDropdown = document.getElementById("staffDropdown");
const confirmAssignmentBtn = document.getElementById("confirmAssignmentBtn");
const closeAssignDrawerBtn = document.getElementById("closeAssignDrawer");


// Admin login ayyaro ledo check cheddam
auth.onAuthStateChanged(user => {
    if (user) {
        document.querySelector('.profile span').innerText = user.email.split('@')[0];
        fetchAllIssues();
    } else {
        window.location.href = "adminlogin.html";
    }
});

// Firestore nunchi andari issues ni theeskochi chupistundi
function fetchAllIssues() {
    db.collection('issues').orderBy('reportedAt', 'desc').onSnapshot(snapshot => {
        allIssues = [];
        snapshot.forEach(doc => {
            allIssues.push({ id: doc.id, ...doc.data() });
        });
        populateTable(allIssues);
    }, error => {
        console.error("Error fetching issues: ", error);
    });
}

// Table ni populate cheyadam
function populateTable(issues) {
    tableBody.innerHTML = '';
    if (issues.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No issues found.</td></tr>`;
        return;
    }
    issues.forEach(issue => {
        const row = document.createElement('tr');
        row.dataset.issueId = issue.id;
        
        const statusClass = issue.status ? issue.status.toLowerCase().replace(' ', '-') : 'pending';
        const assignedTo = issue.assignedTo_name || '-'; // assignedTo_name ani maruddam

        row.innerHTML = `
          <td>#${issue.id.substring(0, 6)}</td>
          <td>${issue.category}</td>
          <td>${issue.location}</td>
          <td><span class="badge ${statusClass}">${issue.status}</span></td>
          <td>${issue.reportedBy_email}</td>
          <td>${assignedTo}</td>
          <td>${generateActionButtons(issue)}</td>
        `;
        tableBody.appendChild(row);
    });
}

// Action buttons ni generate chese function
function generateActionButtons(issue) {
    const isResolved = issue.status === 'Resolved';
    const isAssigned = issue.assignedTo_name && issue.assignedTo_name !== '-';

    // Status ni update cheyadaniki kottha "In Progress" button
    let progressButton = '';
    if (issue.status === 'Pending' && isAssigned) {
        progressButton = `<button class="action-btn btn-progress" title="Mark as In Progress">▶️ Start Work</button>`;
    }

    return `
      <div class="action-buttons">
        <button class="action-btn btn-view" title="View Details">👁️ View</button>
        <button class="action-btn btn-assign" title="Assign Staff" ${isResolved ? 'disabled' : ''}>🧑‍🔧 Assign</button>
        ${progressButton}
        <button class="action-btn btn-resolve" title="Mark as Resolved" ${isResolved || !isAssigned ? 'disabled' : ''}>✅ Resolve</button>
      </div>
    `;
}

// --- KOTTHA FUNCTIONS (ASSIGNMENT KOSAM) ---

// Assign modal ni open chestundi
async function openAssignModal(issueId) {
    // Dropdown ni clear cheddam
    staffDropdown.innerHTML = '<option value="">Loading staff...</option>';
    
    // 'staff' collection nunchi andari "Active" staff ni theeskundam
    const staffSnapshot = await db.collection('staff').where('status', '==', 'Active').get();
    
    staffDropdown.innerHTML = '<option value="">Select a staff member</option>';
    staffSnapshot.forEach(doc => {
        const staff = { id: doc.id, ...doc.data() };
        const option = document.createElement('option');
        option.value = staff.id;
        option.textContent = `${staff.name} (${staff.role})`;
        // Issue category ki staff role match ayithe, daanini suggest cheddam
        const issue = allIssues.find(i => i.id === issueId);
        if (issue && issue.category === staff.role) {
            option.textContent += " ✨";
        }
        staffDropdown.appendChild(option);
    });

    document.getElementById('assignIssueId').innerText = `#${issueId.substring(0, 6)}`;
    // Ippudu ee button ki issueId ni pass cheyadaniki oka temporary event listener pedadam
    confirmAssignmentBtn.onclick = () => assignStaffToIssue(issueId);

    assignDrawer.classList.add("open");
    assignOverlay.classList.add("active");
}

function closeAssignModal() {
    assignDrawer.classList.remove("open");
    assignOverlay.classList.remove("active");
}

// Asalu assignment chese function
async function assignStaffToIssue(issueId) {
    const selectedStaffId = staffDropdown.value;
    if (!selectedStaffId) {
        alert("Please select a staff member.");
        return;
    }
    const selectedStaffName = staffDropdown.options[staffDropdown.selectedIndex].text.split(' (')[0];

    try {
        // Issue ni update cheddam
        await db.collection('issues').doc(issueId).update({
            assignedTo_uid: selectedStaffId,
            assignedTo_name: selectedStaffName,
            status: 'Pending' // Assign chesina ventane Pending (inka start cheyaledu)
        });

        // Staff member yokka 'issuesAssigned' count ni penchudam
        await db.collection('staff').doc(selectedStaffId).update({
            issuesAssigned: firebase.firestore.FieldValue.increment(1)
        });

        alert(`Issue assigned to ${selectedStaffName} successfully!`);
        closeAssignModal();
    } catch (error) {
        console.error("Error assigning issue: ", error);
        alert("Failed to assign issue.");
    }
}


// --- PAATHA FUNCTIONS (KONNI MARPULATHO) ---

// Drawer Logic
function openDrawer(id) {
    // ... (ee code em maraledu) ...
}

function closeDrawer() {
    // ... (ee code em maraledu) ...
}

// Event Listeners Setup
tableBody.addEventListener('click', (event) => {
    const button = event.target.closest('.action-btn');
    if (!button) return;

    const issueId = button.closest('tr').dataset.issueId;

    if (button.classList.contains('btn-view')) openDrawer(issueId);
    if (button.classList.contains('btn-assign')) openAssignModal(issueId);
    if (button.classList.contains('btn-progress')) updateIssueStatus(issueId, 'In Progress');
    if (button.classList.contains('btn-resolve')) updateIssueStatus(issueId, 'Resolved');
});

overlay.addEventListener('click', closeDrawer);
document.querySelector('.close-btn').addEventListener('click', closeDrawer);
closeAssignDrawerBtn.addEventListener('click', closeAssignModal);
assignOverlay.addEventListener('click', closeAssignModal);


// Issue status ni update chese function
async function updateIssueStatus(issueId, newStatus) {
    const confirmMsg = `Are you sure you want to mark this issue as "${newStatus}"?`;
    if (!confirm(confirmMsg)) return;

    try {
        await db.collection('issues').doc(issueId).update({
            status: newStatus
        });
        alert(`Issue status updated to "${newStatus}"!`);
    } catch (error) {
        console.error(`Error updating status: `, error);
        alert("Failed to update status.");
    }
}

// Filtering Logic
// ... (ee code em maraledu) ...
