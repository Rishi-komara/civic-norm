// staff.js

document.addEventListener("DOMContentLoaded", () => {
    
    // 1. MEE FIREBASE CONFIG (NIJAMAINAVI IVVALI)
    // Ee kinda section lo, mee Firebase project nunchi copy chesina nijamaina keys ni paste cheyandi.
    const firebaseConfig = {
  apiKey: "AIzaSyDt1tqUBGbDkVpCesMuESq8qnNJn8LgM-Y",
  authDomain: "civic-issues-aa629.firebaseapp.com",
  projectId: "civic-issues-aa629",
  storageBucket: "civic-issues-aa629.firebasestorage.app",
  messagingSenderId: "191849749598",
  appId: "1:191849749598:web:c1b4a228ed5c06fcd9e8cf"
};

    // 2. FIREBASE INITIALIZE CHEYADAM
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const auth = firebase.auth();
    const db = firebase.firestore();

    // 3. HTML ELEMENTS NI GRAB CHEYADAM
    const staffTableBody = document.getElementById("staffTableBody");
    const addStaffBtn = document.getElementById("addStaffBtn");
    const staffNameInput = document.getElementById("staffNameInput");
    const staffRoleInput = document.getElementById("staffRoleInput");
    const profileNameSpan = document.querySelector('.main-content .profile span');


    // Admin login ayyaro ledo check cheddam
    auth.onAuthStateChanged(user => {
        if (user) {
            // User login ayi unte, profile peru chupinchi, staff list ni load cheddam
            if(profileNameSpan) profileNameSpan.innerText = user.email.split('@')[0];
            loadStaffMembers();
        } else {
            // Login avvakapothe, login page ki pampincheddam
            window.location.href = "adminlogin.html";
        }
    });

    // Kottha staff ni 'staff' collection lo add chestundi
    async function addStaff() {
        const name = staffNameInput.value.trim();
        const role = staffRoleInput.value;

        if (!name || !role) {
            alert("Please enter both name and role.");
            return;
        }

        try {
            await db.collection('staff').add({
                name: name,
                role: role,
                status: 'Active',
                issuesAssigned: 0
            });
            alert(`Staff member '${name}' added successfully!`);
            staffNameInput.value = '';
            staffRoleInput.value = '';
        } catch (error) {
            console.error("Error adding staff: ", error);
            if (error.code === 'permission-denied') {
                alert("Failed to add staff member. Check Firestore rules.");
            } else {
                alert("Failed to add staff member.");
            }
        }
    }

    // 'staff' collection nunchi andari staff ni theeskostundi
    function loadStaffMembers() {
        db.collection('staff').onSnapshot(snapshot => {
            if(!staffTableBody) return;
            staffTableBody.innerHTML = "";
            if (snapshot.empty) {
                staffTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No staff members found. Add one above.</td></tr>`;
                return;
            }
            snapshot.forEach(doc => {
                const staff = { id: doc.id, ...doc.data() };
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${staff.name}</td>
                    <td>${staff.role}</td>
                    <td><span class="badge ${staff.status === 'Active' ? 'resolved' : 'pending'}">${staff.status}</span></td>
                    <td>${staff.issuesAssigned}</td>
                    <td>
                        <button class="action-btn remove-btn" data-id="${staff.id}" data-name="${staff.name}">🗑️ Remove</button>
                    </td>
                `;
                staffTableBody.appendChild(row);
            });
        });
    }

    // Staff member ni theeseyadaniki
    async function removeStaff(staffId, staffName) {
        if (!confirm(`Are you sure you want to remove ${staffName}?`)) {
            return;
        }
        try {
            await db.collection('staff').doc(staffId).delete();
            alert(`${staffName} has been removed.`);
        } catch (error) {
            console.error("Error removing staff: ", error);
            alert("Failed to remove staff member.");
        }
    }

    // --- EVENT LISTENERS ---
    if(addStaffBtn) {
        addStaffBtn.addEventListener('click', addStaff);
    }

    if(staffTableBody) {
        staffTableBody.addEventListener('click', (event) => {
            if (event.target.classList.contains('remove-btn')) {
                const staffId = event.target.dataset.id;
                const staffName = event.target.dataset.name;
                removeStaff(staffId, staffName);
            }
        });
    }
});

