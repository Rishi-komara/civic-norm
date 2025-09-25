// Firebase Config
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_FIREBASE_PROJECT.firebaseapp.com",
  projectId: "YOUR_FIREBASE_PROJECT",
  storageBucket: "YOUR_FIREBASE_PROJECT.appspot.com",
  messagingSenderId: "XXXXXXX",
  appId: "XXXXXXX"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

let userLat = null, userLng = null;

// Authentication
function signup() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  auth.createUserWithEmailAndPassword(email, password)
    .then(() => alert("Signup successful"))
    .catch(err => alert(err.message));
}

function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  auth.signInWithEmailAndPassword(email, password)
    .then(() => {
      document.querySelector(".auth-box").style.display = "none";
      document.querySelector(".report-box").style.display = "block";
      initMap(); // ✅ Initialize map immediately after login
    })
    .catch(err => alert(err.message));
}


function getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        userLat = lat;
        userLng = lng;

        document.getElementById("locationText").innerText =
          `My Location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        initMap(lat, lng);
      },
      () => {
        alert("Unable to fetch location. Using default.");
        initMap();
      }
    );
  } else {
    alert("Geolocation not supported.");
    initMap();
  }
}


// Submit issue
function submitIssue() {
  const category = document.getElementById("category").value;
  const description = document.getElementById("description").value;
  if (!category || !description || !userLat || !userLng) {
    alert("Fill all fields and select location");
    return;
  }

  db.collection("issues").add({
    category,
    description,
    lat: userLat,
    lng: userLng,
    status: "Pending",
    createdAt: new Date()
  })
  .then(() => alert("Issue reported successfully!"))
  .catch(err => alert(err.message));
}


let map, marker;

function initMap(lat = 23.6102, lng = 85.2799) { // default Ranchi, Jharkhand
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat, lng },
    zoom: 14
  });

  marker = new google.maps.Marker({
    position: { lat, lng },
    map: map,
    draggable: true
  });

  // Update coordinates when marker is moved
  marker.addListener("dragend", () => {
    const pos = marker.getPosition();
    document.getElementById("locationText").innerText =
      `Selected Location: ${pos.lat().toFixed(4)}, ${pos.lng().toFixed(4)}`;
  });
}

function getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        document.getElementById("locationText").innerText =
          `My Location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        initMap(lat, lng);
      },
      () => {
        alert("Unable to fetch location. Using default.");
        initMap();
      }
    );
  } else {
    alert("Geolocation not supported.");
    initMap();
  }
}

// Initialize map on page load
window.onload = () => initMap();
