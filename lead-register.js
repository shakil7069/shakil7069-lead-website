
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  limit,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

// Firebase চালু
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// HTML elements
const $ = (id) => document.getElementById(id);

const loginPanel = $("login-panel");
const appPanel = $("app-panel");
const userArea = $("user-area");
const tbody = $("records-body");

const recordsRef = collection(db, "leadRecords");
const recordsQuery = query(recordsRef, limit(100));

let records = [];
let editingId = null;
let loading = false;

const fields = [
  "trackingNo",
  "entryDate",
  "applicantName",
  "mobile",
  "receivingBranch",
  "officerName"
];

// Message
function message(id, text, type = "") {
  const element = $(id);
  element.textContent = text;
  element.className = ("message " + type).trim();
}

// Form data
function getFormData() {
  const data = {};

  fields.forEach((key) => {
    data[key] = $(key).value.trim();
  });

  return data;
}

// Form clear
function clearForm() {
  $("record-form").reset();

  editingId = null;

  $("form-heading").textContent = "নতুন তথ্য যোগ করুন";
  $("save-btn").textContent = "তথ্য সংরক্ষণ করুন";
  $("cancel-edit-btn").hidden = true;
}

// Table render
function renderTable() {
  const term = $("search-input").value.trim().toLowerCase();

  const filtered = records.filter((r) => {
    return [
      r.trackingNo,
      r.applicantName,
      r.mobile,
      r.receivingBranch,
      r.officerName
    ].some((value) =>
      String(value || "").toLowerCase().includes(term)
    );
  });

  $("record-count").textContent =
    `মোট ${records.length}টি · দেখানো হচ্ছে ${filtered.length}টি`;

  tbody.replaceChildren();

  if (filtered.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");

    td.colSpan = 8;
    td.className = "empty";
    td.textContent = "কোনো তথ্য পাওয়া যায়নি।";

    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  filtered.forEach((r, index) => {
    const tr = document.createElement("tr");

    const values = [
      index + 1,
      r.trackingNo,
      r.entryDate,
      r.applicantName,
      r.mobile,
      r.receivingBranch,
      r.officerName
    ];

    values.forEach((value) => {
      const td = document.createElement("td");
      td.textContent = value || "—";
      tr.appendChild(td);
    });

    const action = document.createElement("td");
    action.className = "actions no-print";

    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "btn btn-small btn-edit";
    edit.textContent = "সম্পাদনা";
    edit.addEventListener("click", () => startEdit(r));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn btn-small btn-delete";
    remove.textContent = "মুছুন";
    remove.addEventListener("click", () => removeRecord(r.id));

    action.append(edit, remove);
    tr.appendChild(action);
    tbody.appendChild(tr);
  });
}

// Firebase থেকে তথ্য লোড
async function loadRecords() {
  if (loading) return;

  loading = true;

  $("record-count").textContent = "তথ্য লোড হচ্ছে...";

  try {
    const snapshot = await getDocs(recordsQuery);

    records = snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data()
    }));

    records.sort((a, b) =>
      String(b.entryDate || "").localeCompare(
        String(a.entryDate || "")
      )
    );

    renderTable();

  } catch (error) {
    console.error("Load error:", error);

    message(
      "form-message",
      "তথ্য লোড হয়নি: " + error.message,
      "error"
    );

    $("record-count").textContent = "তথ্য লোড করা যায়নি।";

  } finally {
    loading = false;
  }
}

// Edit
function startEdit(record) {
  editingId = record.id;

  fields.forEach((key) => {
    $(key).value = record[key] || "";
  });

  $("form-heading").textContent = "তথ্য সম্পাদনা করুন";
  $("save-btn").textContent = "পরিবর্তন সংরক্ষণ করুন";
  $("cancel-edit-btn").hidden = false;

  $("record-form").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

// Save / Update
$("record-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!auth.currentUser) {
    message("form-message", "আগে লগইন করুন।", "error");
    return;
  }

  const data = getFormData();

  if (
    !data.entryDate ||
    !data.applicantName ||
    !data.mobile ||
    !data.receivingBranch
  ) {
    message(
      "form-message",
      "প্রয়োজনীয় সব ঘর পূরণ করুন।",
      "error"
    );
    return;
  }

  const button = $("save-btn");
  button.disabled = true;
  button.textContent = "সংরক্ষণ হচ্ছে...";

  const oldRecords = [...records];
  const currentUser = auth.currentUser;

  try {
    if (editingId) {
      const id = editingId;

      // দ্রুত টেবিল আপডেট
      records = records.map((r) =>
        r.id === id ? { ...r, ...data } : r
      );

      renderTable();

      await updateDoc(doc(db, "leadRecords", id), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: currentUser.uid
      });

    } else {
      const newDoc = doc(recordsRef);

      const newRecord = {
        id: newDoc.id,
        ...data
      };

      records.unshift(newRecord);
      renderTable();

      await setDoc(newDoc, {
        ...data,
        createdAt: serverTimestamp(),
        createdBy: currentUser.uid
      });
    }

    clearForm();

    message(
      "form-message",
      "তথ্য সফলভাবে সংরক্ষিত হয়েছে।",
      "success"
    );

  } catch (error) {
    console.error("Save error:", error);

    // ব্যর্থ হলে আগের তথ্য ফিরিয়ে দিন
    records = oldRecords;
    renderTable();

    message(
      "form-message",
      "তথ্য সংরক্ষণ হয়নি: " + error.message,
      "error"
    );

  } finally {
    button.disabled = false;
    button.textContent = editingId
      ? "পরিবর্তন সংরক্ষণ করুন"
      : "তথ্য সংরক্ষণ করুন";
  }
});

// Delete
async function removeRecord(id) {
  const record = records.find((r) => r.id === id);

  if (!record) return;

  if (!confirm("আপনি কি এই তথ্যটি মুছে ফেলতে চান?")) {
    return;
  }

  const oldRecords = [...records];

  records = records.filter((r) => r.id !== id);
  renderTable();

  try {
    await deleteDoc(doc(db, "leadRecords", id));

    message(
      "form-message",
      "তথ্য মুছে ফেলা হয়েছে।",
      "success"
    );

  } catch (error) {
    records = oldRecords;
    renderTable();

    alert("মুছে ফেলা যায়নি: " + error.message);
  }
}

// Login
$("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = $("login-form").querySelector(
    'button[type="submit"]'
  );

  button.disabled = true;
  button.textContent = "লগইন হচ্ছে...";

  message(
    "login-error",
    "অপেক্ষা করুন, লগইন হচ্ছে..."
  );

  try {
    await signInWithEmailAndPassword(
      auth,
      $("login-email").value.trim(),
      $("login-password").value
    );

    $("login-form").reset();

    message("login-error", "");

  } catch (error) {
    console.error("Login error:", error);

    let errorMessage = "লগইন করা যায়নি। ";

    if (
      error.code === "auth/invalid-credential" ||
      error.code === "auth/wrong-password" ||
      error.code === "auth/user-not-found"
    ) {
      errorMessage += "ইমেইল অথবা পাসওয়ার্ড ভুল।";
    } else if (error.code === "auth/too-many-requests") {
      errorMessage += "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ অপেক্ষা করুন।";
    } else if (error.code === "auth/network-request-failed") {
      errorMessage += "ইন্টারনেট সংযোগ পরীক্ষা করুন।";
    } else {
      errorMessage += error.message;
    }

    message("login-error", errorMessage, "error");

  } finally {
    button.disabled = false;
    button.textContent = "লগইন করুন";
  }
});

// Logout
$("logout-btn").addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    alert("লগআউট করা যায়নি: " + error.message);
  }
});

// Authentication state
onAuthStateChanged(auth, async (user) => {
  const loggedIn = Boolean(user);

  loginPanel.hidden = loggedIn;
  appPanel.hidden = !loggedIn;
  userArea.hidden = !loggedIn;

  if (user) {
    $("user-email").textContent = user.email || "";
    await loadRecords();
  } else {
    records = [];
    tbody.replaceChildren();
    $("record-count").textContent = "";
    clearForm();
  }
});

// Search
$("search-input").addEventListener("input", renderTable);

// Cancel edit
$("cancel-edit-btn").addEventListener("click", () => {
  clearForm();
  message("form-message", "");
});

// Print
$("print-btn").addEventListener("click", () => {
  window.print();
});

// Excel export
$("excel-btn").addEventListener("click", () => {
  if (!window.XLSX) {
    alert("Excel লাইব্রেরি লোড হয়নি।");
    return;
  }

  const rows = [
    [
      "ক্রমিক",
      "ট্র্যাকিং নম্বর",
      "তারিখ",
      "আবেদনকারীর নাম",
      "মোবাইল",
      "আবেদন গ্রহণকারী ব্যাংক ও শাখা",
      "লিড ব্যাংক কর্মকর্তা"
    ],

    ...records.map((r, i) => [
      i + 1,
      r.trackingNo || "",
      r.entryDate || "",
      r.applicantName || "",
      r.mobile || "",
      r.receivingBranch || "",
      r.officerName || ""
    ])
  ];

  const sheet = XLSX.utils.aoa_to_sheet(rows);

  const book = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    book,
    sheet,
    "লিড রেজিস্টার"
  );

  XLSX.writeFile(
    book,
    "UDYOG-Lead-Register.xlsx"
  );
});
