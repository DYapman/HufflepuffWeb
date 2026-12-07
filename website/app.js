const firebaseConfig = {
  apiKey: "AIzaSyB_fVjNMshaaT3O-CmlSIKFYhoD-5vSh08",
  authDomain: "hufflepuff-42779.firebaseapp.com",
  databaseURL: "https://hufflepuff-42779-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "hufflepuff-42779",
  storageBucket: "hufflepuff-42779.firebasestorage.app",
  messagingSenderId: "242305165022",
  appId: "1:242305165022:web:7d2d2123ba289b5be2044f"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

const countEl = document.getElementById('count');
const levelEl = document.getElementById('level');
const boostToggleBtn = document.getElementById('boostToggle');
const boostTextEl = document.getElementById('boost');
const resetBtn = document.getElementById('resetBtn');
const pledgeListEl = document.getElementById('pledgeList');
const connStatusEl = document.getElementById('connStatus');
const actionMsgEl = document.getElementById('actionMsg');

let boostState = false;

function updateBoostUI(isOn) {
  boostTextEl.innerText = isOn ? "ON" : "OFF";
  boostToggleBtn.classList.toggle('is-on', isOn);
  boostToggleBtn.setAttribute('aria-checked', String(isOn));
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

function toggleBoost() {
  const nextState = !boostState;
  db.ref('dogs/hufflepuff/doubleXP').set(nextState)
    .then(() => {
      actionMsgEl.innerText = nextState
        ? "2X XP Boost pushed to Unity!"
        : "2X XP Boost turned off.";
    })
    .catch((e) => {
      actionMsgEl.innerText = "Error: " + e.message;
    });
}

function resetLevel() {
  db.ref('dogs/hufflepuff/globalLevel').set(1)
    .then(() => {
      actionMsgEl.innerText = "Global level reset to 1.";
    })
    .catch((e) => {
      actionMsgEl.innerText = "Error: " + e.message;
    });
}

// Button listeners
boostToggleBtn.addEventListener('click', toggleBoost);
resetBtn.addEventListener('click', resetLevel);

// Anonymous Auth so staff dashboard satisfies Firebase Rules (auth != null)
auth.signInAnonymously()
  .then(() => {
    connStatusEl.innerText = "Live Connected • Staff Admin";
  })
  .catch((err) => {
    connStatusEl.innerText = "Read-Only (Enable Anonymous Auth)";
    console.error(err);
  });

// Realtime listener for Hufflepuff stats
db.ref('dogs/hufflepuff').on('value', (snap) => {
  const d = snap.val() || {};
  countEl.innerText = d.selectedCount || 0;
  levelEl.innerText = d.globalLevel || 1;
  boostState = !!d.doubleXP;
  updateBoostUI(boostState);
});

// Realtime listener for pledges
db.ref('pledges').orderByChild('timestamp').on('value', (snap) => {
  pledgeListEl.innerHTML = "";
  const items = [];
  snap.forEach((child) => {
    items.push(child.val());
  });
  items.reverse();

  if (items.length === 0) {
    pledgeListEl.innerHTML = `
      <li class="pledge-item">
        <div class="pledge-box">No pledges yet — finish Level 3 in Unity to post one!</div>
      </li>`;
    return;
  }

  items.forEach((p) => {
    const li = document.createElement('li');
    li.className = 'pledge-item';
    li.innerHTML = `
      <div class="pledge-user">${escapeHtml(p.user || 'Guest Adopter')}</div>
      <div class="pledge-box">&ldquo;${escapeHtml(p.message || '')}&rdquo;</div>
    `;
    pledgeListEl.appendChild(li);
  });
});