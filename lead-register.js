
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

// Firebase initialize
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// HTML elements
const loginPanel = document.getElementById("login-panel");
const appPanel = document.getElementById("app-panel");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");

const userArea = document.getElementById("user-area");
const userEmail = document.getElementById("user-email");
const logoutBtn = document.getElementById("logout-btn");

const recordForm = document.getElementById("record-form");
const trackingNo = document.getElementById("trackingNo");
const entryDate = document.getElementById("entryDate");
const applicantName = document.getElementById("applicantName");
const mobile = document.getElementById("mobile");
const receivingBranch = document.getElementById("receivingBranch");
const officerName = document.getElementById("officerName");

const saveBtn = document.getElementById("save-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const formMessage = document.getElementById("form-message");
const recordsBody = document.getElementById("records-body");
const recordCount = document.getElementById("record-count");
const searchInput = document.getElementById("search-input");

const excelBtn = document.getElementById("excel-btn");
const printBtn = document.getElementById("print-btn");
const formHeading = document.getElementById("form-heading");

let records = [];
let editingId = null;

// Error messages
function showLoginError(error) {
  const messages = {
    "auth/invalid-credential": "ইমেইল অথবা পাসওয়ার্ড ভুল হয়েছে।",
    "auth/user-not-found": "এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।",
    "auth/wrong-password": "পাসওয়ার্ড সঠিক নয়।",
    "auth/invalid-email": "সঠিক ইমেইল লিখুন।",
    "auth/too-many-requests": "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।",
    "auth/unauthorized-domain": "Firebase Authorized domains-এ ওয়েবসাইটের ডোমেইন যোগ করুন।",
    "auth/network-request-failed": "ইন্টারনেট সংযোগ পরীক্ষা করুন।",
    "auth/operation-not-allowed": "Firebase Authentication-এ Email/Password চালু করুন।"
  };

  return messages[error.code] || `লগইন ব্যর্থ: ${error.message}`;
}

// Login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  loginError.textContent = "";
  const button = loginForm.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = "লগইন হচ্ছে...";

  try {
    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    await signInWithEmailAndPassword(auth, email, password);

    loginForm.reset();
  } catch (error) {
    console.error("Login error:", error);
    loginError.textContent = showLoginError(error);
  } finally {
    button.disabled = false;
    button.textContent = "লগইন করুন";
  }
});

// Logout
logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    alert("লগআউট করা যায়নি: " + error.message);
  }
});

// Authentication status
onAuthStateChanged(auth, async (user) => {
  if (user) {
    loginPanel.hidden = true;
    appPanel.hidden = false;
    userArea.hidden = false;
    userEmail.textContent = user.email || "";

    await loadRecords();
  } else {
    loginPanel.hidden = false;
    appPanel.hidden = true;
    userArea.hidden = true;
    records = [];
  }
});

// Load records from Firestore
async function loadRecords() {
  recordsBody.innerHTML =
    '<tr><td colspan="8">তথ্য লোড হচ্ছে...</td></tr>';

  try {
    const snapshot = await getDocs(collection(db, "leadRecords"));

    records = snapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    records.sort((a, b) => {
      const dateA = a.createdAt?.toMillis?.() || 0;
      const dateB = b.createdAt?.toMillis?.() || 0;
      return dateB - dateA;
    });

    renderRecords();
  } catch (error) {
    console.error("Load error:", error);
    recordsBody.innerHTML =
      `<tr><td colspan="8">তথ্য লোড করা যায়নি: ${escapeHTML(error.message)}</td></tr>`;
  }
}

// Safe HTML text
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// Render records
function renderRecords() {
  const keyword = searchInput.value.trim().toLowerCase();

  const filtered = records.filter(record => {
    const text = [
      record.trackingNo,
      record.entryDate,
      record.applicantName,
      record.mobile,
      record.receivingBranch,
      record.officerName
    ].join(" ").toLowerCase();

    return text.includes(keyword);
  });

  recordCount.textContent = `মোট ${filtered.length}টি তথ্য`;

  if (filtered.length === 0) {
    recordsBody.innerHTML =
      '<tr><td colspan="8" class="empty">কোনো তথ্য পাওয়া যায়নি।</td></tr>';
    return;
  }

  recordsBody.innerHTML = filtered.map((record, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHTML(record.trackingNo)}</td>
      <td>${escapeHTML(record.entryDate)}</td>
      <td>${escapeHTML(record.applicantName)}</td>
      <td>${escapeHTML(record.mobile)}</td>
      <td>${escapeHTML(record.receivingBranch)}</td>
      <td>${escapeHTML(record.officerName)}</td>
      <td class="no-print actions">
        <button class="btn btn-edit btn-small" data-action="edit" data-id="${escapeHTML(record.id)}">সম্পাদনা</button>
        <button class="btn btn-delete btn-small" data-action="delete" data-id="${escapeHTML(record.id)}">মুছুন</button>
      </td>
    </tr>
  `).join("");
}

// Save or update record
recordForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!auth.currentUser) {
    formMessage.textContent = "আগে লগইন করুন।";
    formMessage.className = "message error";
    return;
  }

  const data = {
    trackingNo: trackingNo.value.trim(),
    entryDate: entryDate.value,
    applicantName: applicantName.value.trim(),
    mobile: mobile.value.trim(),
    receivingBranch: receivingBranch.value.trim(),
    officerName: officerName.value.trim(),
    updatedAt: serverTimestamp()
  };

  saveBtn.disabled = true;
  saveBtn.textContent = "সংরক্ষণ হচ্ছে...";
  formMessage.textContent = "";

  try {
    if (editingId) {
      await updateDoc(doc(db, "leadRecords", editingId), data);
      formMessage.textContent = "তথ্য সফলভাবে আপডেট হয়েছে।";
    } else {
      await addDoc(collection(db, "leadRecords"), {
        ...data,
        createdAt: serverTimestamp(),
        createdBy: auth.currentUser.uid
      });
      formMessage.textContent = "নতুন তথ্য সফলভাবে সংরক্ষণ হয়েছে।";
    }

    formMessage.className = "message success";
    resetForm();
    await loadRecords();

  } catch (error) {
    console.error("Save error:", error);
    formMessage.textContent = "সংরক্ষণ ব্যর্থ: " + error.message;
    formMessage.className = "message error";
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "তথ্য সংরক্ষণ করুন";
  }
});

// Edit and delete buttons
recordsBody.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  const record = records.find(item => item.id === id);
  if (!record) return;

  if (action === "edit") {
    editingId = id;

    trackingNo.value = record.trackingNo || "";
    entryDate.value = record.entryDate || "";
    applicantName.value = record.applicantName || "";
    mobile.value = record.mobile || "";
    receivingBranch.value = record.receivingBranch || "";
    officerName.value = record.officerName || "";

    formHeading.textContent = "তথ্য সম্পাদনা করুন";
    saveBtn.textContent = "আপডেট করুন";
    cancelEditBtn.hidden = false;

    recordForm.scrollIntoView({ behavior: "smooth" });
  }

  if (action === "delete") {
    if (!confirm("আপনি কি এই তথ্যটি মুছে ফেলতে চান?")) return;

    button.disabled = true;

    try {
      await deleteDoc(doc(db, "leadRecords", id));
      await loadRecords();
      alert("তথ্য মুছে ফেলা হয়েছে।");
    } catch (error) {
      console.error("Delete error:", error);
      alert("মুছে ফেলা যায়নি: " + error.message);
      button.disabled = false;
    }
  }
});

// Cancel edit
cancelEditBtn.addEventListener("click", resetForm);

function resetForm() {
  recordForm.reset();
  editingId = null;
  formHeading.textContent = "নতুন তথ্য যোগ করুন";
  saveBtn.textContent = "তথ্য সংরক্ষণ করুন";
  cancelEditBtn.hidden = true;
}

// Search
searchInput.addEventListener("input", renderRecords);

// Excel export
excelBtn.addEventListener("click", () => {
  if (typeof XLSX === "undefined") {
    alert("Excel লাইব্রেরি লোড হয়নি।");
    return;
  }

  const data = records.map((record, index) => ({
    "ক্রমিক": index + 1,
    "ট্র্যাকিং নম্বর": record.trackingNo || "",
    "তারিখ": record.entryDate || "",
    "আবেদনকারীর নাম": record.applicantName || "",
    "মোবাইল": record.mobile || "",
    "আবেদন গ্রহণকারী ব্যাংক ও শাখা": record.receivingBranch || "",
    "লিড ব্যাংক কর্মকর্তা": record.officerName || ""
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "UDYOG Register");
  XLSX.writeFile(workbook, "UDYOG-Lead-Register.xlsx");
});

// Print
printBtn.addEventListener("click", () => {
  window.print();
});

// Default date
if (entryDate && !entryDate.value) {
  entryDate.value = new Date().toISOString().slice(0, 10);
}
