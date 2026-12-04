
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
  getDocsFromCache,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

// Firebase চালু
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const recordsRef = collection(db, "leadRecords");
const recordsQuery = query(recordsRef, limit(100));

const $ = id => document.getElementById(id);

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

function message(id, text, type = "") {
  const el = $(id);
  el.textContent = text;
  el.className = "message " + type;
}

function getFormData() {
  const data = {};
  fields.forEach(key => {
    data[key] = $(key).value.trim();
  });
  return data;
}

function clearForm() {
  $("record-form").reset();
  editingId = null;
  $("form-heading").textContent = "নতুন তথ্য যোগ করুন";
  $("save-btn").textContent = "তথ্য সংরক্ষণ করুন";
  $("cancel-edit-btn").hidden = true;
}

function renderTable() {
  const term = $("search-input").value
    .trim()
    .toLowerCase();

  const filtered = records.filter(r =>
    [
      r.trackingNo,
      r.applicantName,
      r.mobile,
      r.receivingBranch,
      r.officerName
    ].some(v => String(v || "").toLowerCase().includes(term))
  );

  $("record-count").textContent =
    `মোট ${records.length}টি · দেখানো হচ্ছে ${filtered.length}টি`;

  tbody.replaceChildren();

  if (!filtered.length) {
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

    [
      index + 1,
      r.trackingNo,
      r.entryDate,
      r.applicantName,
      r.mobile,
      r.receivingBranch,
      r.officerName
    ].forEach(value => {
      const td = document.createElement("td");
      td.textContent = value || "—";
      tr.appendChild(td);
    });

    const action = document.createElement("td");
    action.className = "actions no-print";

    const edit = document.createElement("button");
    edit.className = "btn btn-small btn-edit";
    edit.textContent = "সম্পাদনা";
    edit.type = "button";
    edit.onclick = () => startEdit(r);

    const remove = document.createElement("button");
    remove.className = "btn btn-small btn-delete";
    remove.textContent = "মুছুন";
    remove.type = "button";
    remove.onclick = () => removeRecord(r.id);

    action.append(edit, remove);
    tr.appendChild(action);
    tbody.appendChild(tr);
  });
}

// দ্রুত লোড: আগে ক্যাশ, পরে সার্ভার
async function loadRecords() {
  if (loading) return;
  loading = true;

  $("record-count").textContent = "তথ্য লোড হচ্ছে...";

  try {
    // আগে পুরোনো সংরক্ষিত ক্যাশ দেখাবে
    try {
      const cached = await getDocsFromCache(recordsQuery);
      records = cached.docs.map(d => ({
        id: d.id,
        ...d.data()
      }));

      records.sort((a, b) =>
        String(b.entryDate || "").localeCompare(
          String(a.entryDate || "")
        )
      );

      renderTable();
    } catch (cacheError) {
      // প্রথমবার ক্যাশ না থাকলে সার্ভার থেকে লোড হবে
    }

    // তারপর Firebase থেকে নতুন তথ্য আনবে
    const snapshot = await getDocs(recordsQuery);

    records = snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    records.sort((a, b) =>
      String(b.entryDate || "").localeCompare(
        String(a.entryDate || "")
      )
    );

    renderTable();

  } catch (error) {
    console.error(error);
    message(
      "form-message",
      "তথ্য লোড হয়নি: " + error.message,
      "error"
    );
  } finally {
    loading = false;
  }
}

// সম্পাদনা
function startEdit(record) {
  editingId = record.id;

  fields.forEach(key => {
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

// তথ্য যোগ ও আপডেট
$("record-form").addEventListener("submit", async event => {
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

  const oldRecords = [...records];
  const isEditing = Boolean(editingId);

  try {
    if (isEditing) {
      const id = editingId;

      // সঙ্গে সঙ্গে টেবিল আপডেট
      records = records.map(r =>
        r.id === id ? { ...r, ...data } : r
      );

      renderTable();
      clearForm();

      message(
        "form-message",
        "পরিবর্তন সংরক্ষণ হচ্ছে...",
        "success"
      );

      await updateDoc(doc(db, "leadRecords", id), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: auth.currentUser.uid
      });

    } else {
      // আগে থেকেই একটি Document ID তৈরি
      const newDoc = doc(recordsRef);
      const newRecord = {
        id: newDoc.id,
        ...data,
        createdAt: new Date().toISOString(),
        createdBy: auth.currentUser.uid
      };

      // সঙ্গে সঙ্গে টেবিলে দেখাবে
      records.unshift(newRecord);
      renderTable();
      clearForm();

      message(
        "form-message",
        "তথ্য Firebase-এ সংরক্ষণ হচ্ছে...",
        "success"
      );

      await setDoc(newDoc, {
        ...data,
        createdAt: serverTimestamp(),
        createdBy: auth.currentUser.uid
      });
    }

    message(
      "form-message",
      "তথ্য সফলভাবে সংরক্ষিত হয়েছে।",
      "success"
    );

  } catch (error) {
    console.error(error);

    // সংরক্ষণ ব্যর্থ হলে আগের তথ্য ফিরিয়ে দেবে
    records = oldRecords;
    renderTable();

    message(
      "form-message",
      "সংরক্ষণ হয়নি: " + error.message,
      "error"
    );

  } finally {
    button.disabled = false;
  }
});

// তথ্য মুছে ফেলা
async function removeRecord(id) {
  if (!confirm("আপনি কি এই তথ্যটি মুছে ফেলতে চান?")) {
    return;
  }

  const oldRecords = [...records];

  records = records.filter(r => r.id !== id);
  renderTable();

  try {
    await deleteDoc(doc(db, "leadRecords", id));
  } catch (error) {
    records = oldRecords;
    renderTable();
    alert("মুছে ফেলা যায়নি: " + error.message);
  }
}

// লগইন
$("login-form").addEventListener("submit", async event => {
  event.preventDefault();

  const button = $("login-form").querySelector(
    'button[type="submit"]'
  );

  button.disabled = true;
  button.textContent = "লগইন হচ্ছে...";

  message("login-error", "Firebase-এর সঙ্গে সংযোগ হচ্ছে...");

  try {
    await signInWithEmailAndPassword(
      auth,
      $("login-email").value.trim(),
      $("login-password").value
    );

    $("login-form").reset();
    message("login-error", "");

  } catch (error) {
    console.error(error);

    message(
      "login-error",
      "লগইন হয়নি। ইমেইল, পাসওয়ার্ড ও ইন্টারনেট পরীক্ষা করুন।",
      "error"
    );

  } finally {
    button.disabled = false;
    button.textContent = "লগইন করুন";
  }
});

// লগআউট
$("logout-btn").addEventListener("click", async () => {
  await signOut(auth);
});

// লগইন অবস্থা
onAuthStateChanged(auth, async user => {
  loginPanel.hidden = Boolean(user);
  appPanel.hidden = !user;
  userArea.hidden = !user;

  if (user) {
    $("user-email").textContent = user.email;
    await loadRecords();
  } else {
    records = [];
    tbody.replaceChildren();
    clearForm();
  }
});

// সার্চ
$("search-input").addEventListener("input", renderTable);

// সম্পাদনা বাতিল
$("cancel-edit-btn").addEventListener("click", () => {
  clearForm();
  message("form-message", "");
});

// প্রিন্ট
$("print-btn").addEventListener("click", () => {
  window.print();
});

// Excel ডাউনলোড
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

const tbody = $("records-body");
