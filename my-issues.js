// my-issues.js

// Firebase services ni variables lo pettukuntunnam
const auth = firebase.auth();
const db = firebase.firestore();

const table = document.getElementById("myIssuesTable");
let fetchedIssues = []; // Database nunchi vachina issues ni ikkada save cheskuntam

// User login ayyaro ledo check cheddam
auth.onAuthStateChanged(user => {
    if (user) {
        console.log("User found, fetching issues for UID:", user.uid);
        document.querySelector('.profile-menu span').innerText = user.email.split('@')[0] + ' ▾';
        document.querySelector('.profile-menu .dropdown p').innerText = user.email;
        fetchUserIssues(user.uid);
    } else {
        console.log("User not logged in. Redirecting...");
        window.location.href = "citizenlogin.html";
    }
});

// KOTTHA FUNCTION: Login ayina user yokka issues ni matrame theeskochi chupistundi
async function fetchUserIssues(userId) {
    if (!userId) {
        console.log("User ID is missing, cannot fetch issues.");
        return;
    }

    try {
        console.log("Querying Firestore for issues...");
        // IDE KOTTHA CONCEPT: 'issues' collection lo, 'reportedBy_uid' field anedi
        // login ayina user yokka ID (userId) tho samaananga unna documents ni matrame theesko ra.
        const snapshot = await db.collection('issues').where('reportedBy_uid', '==', userId).orderBy('reportedAt', 'desc').get();
        
        console.log(`Found ${snapshot.size} issues for this user.`);

        fetchedIssues = []; // Array ni clear cheddam
        snapshot.forEach(doc => {
            const issue = { id: doc.id, ...doc.data() };
            fetchedIssues.push(issue);
        });

        renderIssues(fetchedIssues); // Vachina issues ni table lo chupiddam

    } catch (error) {
        // EE ERROR MESSAGE CHALA MUKHYAM
        console.error("FIREBASE QUERY ERROR:", error);
        table.innerHTML = `<tr><td colspan="6" style="text-align:center; color: red;">Error loading issues. Check the console for details.</td></tr>`;
    }
}


// PAATHA FUNCTIONS (ee functions em maravu)

function renderIssues(issues) {
    table.innerHTML = "";
    if (issues.length === 0) {
        table.innerHTML = `<tr><td colspan="6" style="text-align:center;">Meeru inka elanti issues report cheyaledu.</td></tr>`;
        return;
    }
    issues.forEach(issue => {
        const row = document.createElement("tr");
        const date = issue.reportedAt ? new Date(issue.reportedAt.seconds * 1000).toLocaleDateString() : 'N/A';
        const statusClass = issue.status ? issue.status.toLowerCase().replace(' ', '-') : 'pending';

        row.innerHTML = `
          <td>#${issue.id.substring(0, 6)}</td>
          <td>${issue.category}</td>
          <td>${issue.description}</td>
          <td><span class="badge ${statusClass}">${issue.status}</span></td>
          <td>${date}</td>
          <td>
            <button class="action-btn btn-view" onclick="openDrawer('${issue.id}')">👁 View</button>
          </td>
        `;
        table.appendChild(row);
    });
}

function filterIssues() {
    const search = document.getElementById("searchInput").value.toLowerCase();
    const status = document.getElementById("filterStatus").value;
    const category = document.getElementById("filterCategory").value;

    const filtered = fetchedIssues.filter(i =>
        (i.description.toLowerCase().includes(search) || i.category.toLowerCase().includes(search)) &&
        (status === "" || i.status.toLowerCase() === status) &&
        (category === "" || i.category === category)
    );
    renderIssues(filtered);
}

document.getElementById("searchInput").addEventListener("input", filterIssues);
document.getElementById("filterStatus").addEventListener("change", filterIssues);
document.getElementById("filterCategory").addEventListener("change", filterIssues);

function openDrawer(docId) {
    const issue = fetchedIssues.find(i => i.id === docId);
    if (!issue) return;

    document.getElementById("detailCategory").innerText = issue.category;
    document.getElementById("detailDescription").innerText = issue.description;
    document.getElementById("detailStatus").innerText = issue.status;
    const date = issue.reportedAt ? new Date(issue.reportedAt.seconds * 1000).toLocaleString() : 'N/A';
    document.getElementById("detailDate").innerText = date;
    document.getElementById("detailPhoto").style.display = 'none';
    document.getElementById("detailsDrawer").classList.add("open");
}
function closeDrawer() {
    document.getElementById("detailsDrawer").classList.remove("open");
}

function logout() {
    auth.signOut().then(() => {
        window.location.href = "index.html";
    });
}
