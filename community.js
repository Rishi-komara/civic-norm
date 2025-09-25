// community.js

const auth = firebase.auth();
const db = firebase.firestore();

const feed = document.getElementById("communityFeed");

// User login ayyaro ledo check cheddam
auth.onAuthStateChanged(user => {
    if (user) {
        // User login ayi unte, community feed ni load cheddam
        document.querySelector('.profile-menu span').innerText = user.email.split('@')[0] + ' ▾';
        document.querySelector('.profile-menu .dropdown p').innerText = user.email;
        loadCommunityFeed();
    } else {
        // Login avvakapothe, login page ki pampincheddam
        window.location.href = "citizenlogin.html";
    }
});

// KOTTHA FUNCTION: Andari issues ni theeskochi chupistundi
function loadCommunityFeed() {
    // onSnapshot anedi real-time listener. Database lo em change ayina, ikkada update avuthundi.
    db.collection('issues').orderBy('reportedAt', 'desc').onSnapshot(snapshot => {
        if (feed) feed.innerHTML = ""; // Feed ni clear cheddam
        snapshot.forEach(doc => {
            const issue = { id: doc.id, ...doc.data() };
            createIssueCard(issue); // Prathi issue ki oka card create cheddam
        });
    });
}

// Prathi issue ki oka card create chese function
function createIssueCard(issue) {
    const div = document.createElement("div");
    div.className = "issue-card";
    const date = issue.reportedAt ? new Date(issue.reportedAt.seconds * 1000).toLocaleDateString() : 'N/A';
    const statusClass = issue.status ? issue.status.toLowerCase().replace(' ', '-') : 'pending';
    const upvotes = issue.upvotes || 0; // Upvotes lekapothe 0 chupiddam
    const comments = issue.comments || []; // Comments lekapothe khali ga chupiddam

    div.innerHTML = `
      <h3>${issue.category}</h3>
      <p class="issue-meta">${date} | Status: <span class="badge ${statusClass}">${issue.status}</span></p>
      <p>${issue.description}</p>
      
      <div class="issue-actions">
        <button class="upvote-btn" onclick="upvote('${issue.id}')">👍 Upvote (${upvotes})</button>
        <button class="upvote-btn" onclick="toggleComments('${issue.id}')">💬 Comments (${comments.length})</button>
      </div>
      
      <div class="comment-box" id="commentBox-${issue.id}" style="display:none;">
        <textarea id="commentInput-${issue.id}" placeholder="Write a comment..."></textarea>
        <button onclick="addComment('${issue.id}')">Post</button>
        <div class="comment-list" id="commentList-${issue.id}">
          ${comments.map(c => `<p>🗨️ ${c.text} <small>- ${c.author}</small></p>`).join("")}
        </div>
      </div>
    `;
    if (feed) feed.appendChild(div);
}

// KOTTHA UPVOTE FUNCTION
async function upvote(issueId) {
    const issueRef = db.collection('issues').doc(issueId);
    // 'increment' anedi special function, adi number ni 1 penchutundi
    await issueRef.update({
        upvotes: firebase.firestore.FieldValue.increment(1)
    });
}

// KOTTHA ADD COMMENT FUNCTION
async function addComment(issueId) {
    const input = document.getElementById(`commentInput-${issueId}`);
    const commentText = input.value.trim();
    if (commentText === "") return;

    const currentUser = auth.currentUser;
    if (!currentUser) return alert("Please login to comment.");

    const newComment = {
        text: commentText,
        author: currentUser.email.split('@')[0],
        createdAt: new Date()
    };

    const issueRef = db.collection('issues').doc(issueId);
    // 'arrayUnion' anedi special function, adi array loki kottha item ni add chestundi
    await issueRef.update({
        comments: firebase.firestore.FieldValue.arrayUnion(newComment)
    });
    
    input.value = ""; // Input box ni clear cheddam
}

function toggleComments(id) {
    const box = document.getElementById(`commentBox-${id}`);
    box.style.display = (box.style.display === "block") ? "none" : "block";
}

function logout() {
    auth.signOut().then(() => {
        window.location.href = "index.html";
    });
}