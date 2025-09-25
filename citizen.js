// citizen.js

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
// Ee line chala mukhyam. Idi 'firebase is not defined' lanti errors rakunda chustundi.
// Alane, porapatuna rendu sarlu initialize avvakunda kapadutundi.
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const auth = firebase.auth();
const db = firebase.firestore();

// 3. USER LOGIN AYARO LEDO CHECK CHEYADAM
auth.onAuthStateChanged(user => {
    if (user) {
        // User login ayi unte:
        console.log("User logged in:", user.email);
        document.getElementById('userEmail').innerText = user.email;
        document.getElementById('userName').innerText = user.email.split('@')[0];
        
        // Login ayyaka, anni functions ni call cheddam
        loadCommunityIssues();
        loadNotifications(); // Dummy notifications
        initMap();

    } else {
        // User login avvakapothe:
        console.log("User not logged in. Redirecting to login page.");
        window.location.href = "citizenlogin.html";
    }
});

// 4. ISSUE NI DATABASE LO SAVE CHEYADAM
async function submitIssue() {
    console.log("Submit button clicked!"); // Button pani chestundo ledo check cheyadaniki
    
    const category = document.getElementById('category').value;
    const description = document.getElementById('description').value;
    const locationText = document.getElementById('locationText').innerText;

    if (!category || !description) {
        alert("Please select a category and provide a description.");
        return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
        alert("You must be logged in to submit an issue.");
        return;
    }

    try {
        await db.collection('issues').add({
            category: category,
            description: description,
            location: locationText,
            status: 'Pending',
            reportedBy_uid: currentUser.uid, // Ee User ID chala mukhyam
            reportedBy_email: currentUser.email,
            reportedAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        alert("✅ Issue submitted successfully!");
        document.getElementById('category').value = '';
        document.getElementById('description').value = '';
        document.getElementById('locationText').innerText = "No location selected";

    } catch (error) {
        console.error("Error submitting issue: ", error);
        alert("❌ Something went wrong. Please try again.");
    }
}

// 5. DATABASE NUNCHI COMMUNITY ISSUES NI LOAD CHEYADAM
function loadCommunityIssues() {
    db.collection("issues").orderBy("reportedAt", "desc").limit(5).onSnapshot((snapshot) => {
        const list = document.getElementById("communityIssues");
        if (!list) return;
        list.innerHTML = "";
        snapshot.forEach(doc => {
            const issue = doc.data();
            let badgeClass = "pending";
            if (issue.status.toLowerCase() === "in progress") badgeClass = "progress";
            if (issue.status.toLowerCase() === "resolved") badgeClass = "resolved";

            list.innerHTML += `
              <li>
                <span><b>${issue.category}</b>: ${issue.description}</span>
                <span class="badge ${badgeClass}">${issue.status}</span>
              </li>`;
        });
    });
}

// 6. MIGILINA FUNCTIONS
function getLocation() {
    document.getElementById('locationText').innerText = "Demo Location, Nellore";
}

function initMap() {
    if (typeof google !== 'undefined') {
        new google.maps.Map(document.getElementById("map"), {
            center: { lat: 14.4426, lng: 79.9865 }, // Nellore Coordinates
            zoom: 14
        });
    } else {
        console.log("Google Maps script not loaded yet.");
    }
}

function loadNotifications() {
    const notif = document.getElementById("notifications");
    if (!notif) return;
    notif.innerHTML = `
      <li>Issue #123 resolved ✅</li>
      <li>New pothole reported near your area 🚧</li>
    `;
}

function logout() {
    auth.signOut().then(() => {
        console.log("User logged out.");
        window.location.href = "index.html";
    });
}