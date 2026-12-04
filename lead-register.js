```javascript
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
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  limit,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";


// ===============================
// Firebase
// ===============================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


// ===============================
// Helper
// ===============================

const $ = id => document.getElementById(id);

const loginPanel = $("login-panel");
const appPanel = $("app-panel");
const userArea = $("user-area");
const tbody = $("records-body");

const recordsRef = collection(db, "leadRecords");
const recordsQuery = query(recordsRef, limit(100));

let records = [];
let editingId = null;
let loading = false;
let savingRecord = false;


// ===============================
// Form fields
// ===============================

const fields = [
  "trackingNo",
  "entryDate",
  "applicantName",
  "mobile",
  "receivingBranch",
  "officerName"
];


// ===============================
// Message
// ===============================

function message(id, text, type = "") {
  const el = $(id);

  if (!el) return;

  el.textContent = text;
  el.className = ("message " + type).trim();
}


// ===============================
// Get form data
// ===============================

function getFormData() {
  const data = {};

  fields.forEach(key => {
    const input = $(key);

    data[key] = input ? input.value.trim() : "";
  });

  return data;
}


// ===============================
// Clear form
// ===============================

function clearForm() {

  const form = $("record-form");

  if (form) {
    form.reset();
  }

  editingId = null;

  if ($("form-heading")) {
    $("form-heading").textContent = "নতুন তথ্য যোগ করুন";
  }

  if ($("save-btn")) {
    $("save-btn").textContent = "তথ্য সংরক্ষণ করুন";
  }

  if ($("cancel-edit-btn")) {
    $("cancel-edit-btn").hidden = true;
  }
}


// ===============================
// Sort records
// ===============================

function sortRecords() {

  records.sort((a, b) => {

    const dateCompare =
      String(b.entryDate || "")
        .localeCompare(String(a.entryDate || ""));

    if (dateCompare !== 0) {
      return dateCompare;
    }

    return String(a.id || "")
      .localeCompare(String(b.id || ""));
  });
}


// ===============================
// Render table
// ===============================

function renderTable() {

  const searchInput = $("search-input");

  const term = searchInput
    ? searchInput.value.trim().toLowerCase()
    : "";

  const filtered = records.filter(r => {

    return [
      r.trackingNo,
      r.applicantName,
      r.mobile,
      r.receivingBranch,
      r.officerName
    ].some(value =>
      String(value || "")
        .toLowerCase()
        .includes(term)
    );
  });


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


    const values = [
      index + 1,
      r.trackingNo,
      r.entryDate,
      r.applicantName,
      r.mobile,
      r.receivingBranch,
      r.officerName
    ];


    values.forEach(value => {

      const td = document.createElement("td");

      td.textContent = value || "—";

      tr.appendChild(td);
    });


    const action = document.createElement("td");

    action.className = "actions no-print";


    // Edit button
    const edit = document.createElement("button");

    edit.type = "button";
    edit.className = "btn btn-small btn-edit";
    edit.textContent = "সম্পাদনা";

    edit.addEventListener("click", () => {
      startEdit(r);
    });


    // Delete button
    const remove = document.createElement("button");

    remove.type = "button";
    remove.className = "btn btn-small btn-delete";
    remove.textContent = "মুছুন";

    remove.addEventListener("click", () => {
      removeRecord(r.id);
    });


    action.append(edit, remove);

    tr.appendChild(action);

    tbody.appendChild(tr);
  });
}


// ===============================
// Load records
// ===============================

async function loadRecords() {

  if (loading) return;

  loading = true;

  $("record-count").textContent =
    "তথ্য লোড হচ্ছে...";


  try {

    const snapshot = await getDocs(recordsQuery);


    records = snapshot.docs.map(item => ({

      id: item.id,

      ...item.data()

    }));


    sortRecords();

    renderTable();


  } catch (error) {

    console.error("Load error:", error);


    message(
      "form-message",
      "তথ্য লোড হয়নি: " + error.message,
      "error"
    );


    $("record-count").textContent =
      "তথ্য লোড করা যায়নি।";


  } finally {

    loading = false;

  }
}


// ===============================
// Edit record
// ===============================

function startEdit(record) {

  editingId = record.id;


  fields.forEach(key => {

    const input = $(key);

    if (input) {
      input.value = record[key] || "";
    }

  });


  $("form-heading").textContent =
    "তথ্য সম্পাদনা করুন";


  $("save-btn").textContent =
    "পরিবর্তন সংরক্ষণ করুন";


  $("cancel-edit-btn").hidden = false;


  $("record-form").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}


// ===============================
// SAVE RECORD
// ===============================

$("record-form").addEventListener(
  "submit",
  async event => {

    event.preventDefault();


    // Prevent double click
    if (savingRecord) {
      return;
    }


    const user = auth.currentUser;


    if (!user) {

      message(
        "form-message",
        "আগে লগইন করুন।",
        "error"
      );

      return;
    }


    const data = getFormData();


    // Required fields
    if (
      !data.trackingNo ||
      !data.entryDate ||
      !data.applicantName ||
      !data.mobile ||
      !data.receivingBranch
    ) {

      message(
        "form-message",
        "সব প্রয়োজনীয় তথ্য পূরণ করুন।",
        "error"
      );

      return;
    }


    const button = $("save-btn");

    const wasEditing = Boolean(editingId);

    const editId = editingId;


    savingRecord = true;

    button.disabled = true;

    button.textContent =
      "সংরক্ষণ হচ্ছে...";


    message(
      "form-message",
      "তথ্য সংরক্ষণ করা হচ্ছে..."
    );


    try {

      // ==================================
      // EDIT EXISTING RECORD
      // ==================================

      if (wasEditing) {

        await updateDoc(
          doc(db, "leadRecords", editId),
          {
            ...data,

            updatedAt: serverTimestamp(),

            updatedBy: user.uid
          }
        );


        // Update local record
        const index = records.findIndex(
          r => r.id === editId
        );


        if (index !== -1) {

          records[index] = {
            ...records[index],
            ...data
          };

        }


        sortRecords();

        renderTable();


        clearForm();


        message(
          "form-message",
          "তথ্য সফলভাবে পরিবর্তন হয়েছে।",
          "success"
        );


      }

      // ==================================
      // NEW RECORD
      // ==================================

      else {

        const newRecord = {

          ...data,

          createdAt: serverTimestamp(),

          createdBy: user.uid

        };


        // Firebase-এ নতুন document তৈরি
        const docRef = await addDoc(
          recordsRef,
          newRecord
        );


        // নতুন ID সহ local list-এ যোগ
        records.push({

          id: docRef.id,

          ...data

        });


        sortRecords();

        renderTable();


        clearForm();


        message(
          "form-message",
          "নতুন তথ্য সফলভাবে সংরক্ষণ হয়েছে।",
          "success"
        );

      }


    } catch (error) {

      console.error(
        "SAVE ERROR:",
        error
      );


      let errorMessage =
        "সংরক্ষণ করা যায়নি।";


      if (
        error.code ===
        "permission-denied"
      ) {

        errorMessage =
          "Firebase অনুমতি দেয়নি। Firestore Rules পরীক্ষা করুন।";

      }

      else if (
        error.code ===
        "failed-precondition"
      ) {

        errorMessage =
          "Firebase সেটআপ বা Firestore configuration সমস্যা হয়েছে।";

      }

      else if (
        error.code ===
        "unavailable"
      ) {

        errorMessage =
          "Firebase বর্তমানে পাওয়া যাচ্ছে না। ইন্টারনেট পরীক্ষা করুন।";

      }

      else if (error.message) {

        errorMessage +=
          " " + error.message;

      }


      message(
        "form-message",
        errorMessage,
        "error"
      );


    } finally {

      savingRecord = false;

      button.disabled = false;


      if (editingId) {

        button.textContent =
          "পরিবর্তন সংরক্ষণ করুন";

      } else {

        button.textContent =
          "তথ্য সংরক্ষণ করুন";

      }

    }

  }
);


// ===============================
// Delete
// ===============================

async function removeRecord(id) {

  if (!auth.currentUser) {

    alert("আগে লগইন করুন।");

    return;
  }


  if (
    !confirm(
      "আপনি কি এই তথ্যটি মুছে ফেলতে চান?"
    )
  ) {

    return;
  }


  try {

    await deleteDoc(
      doc(db, "leadRecords", id)
    );


    records =
      records.filter(
        r => r.id !== id
      );


    renderTable();


    message(
      "form-message",
      "তথ্য সফলভাবে মুছে ফেলা হয়েছে।",
      "success"
    );


  } catch (error) {

    console.error(
      "Delete error:",
      error
    );


    alert(
      "মুছে ফেলা যায়নি: " +
      error.message
    );

  }
}


// ===============================
// Login
// ===============================

$("login-form").addEventListener(
  "submit",
  async event => {

    event.preventDefault();


    const button =
      $("login-form").querySelector(
        'button[type="submit"]'
      );


    button.disabled = true;

    button.textContent =
      "লগইন হচ্ছে...";


    message(
      "login-error",
      "লগইন হচ্ছে..."
    );


    try {

      await signInWithEmailAndPassword(
        auth,
        $("login-email").value.trim(),
        $("login-password").value
      );


      $("login-form").reset();


      message(
        "login-error",
        ""
      );


    } catch (error) {

      console.error(
        "Login error:",
        error
      );


      let errorMessage =
        "লগইন করা যায়নি: ";


      if (
        error.code ===
        "auth/invalid-credential"
      ) {

        errorMessage +=
          "ইমেইল অথবা পাসওয়ার্ড ভুল।";

      }

      else if (
        error.code ===
        "auth/network-request-failed"
      ) {

        errorMessage +=
          "ইন্টারনেট সংযোগ পরীক্ষা করুন।";

      }

      else if (
        error.code ===
        "auth/too-many-requests"
      ) {

        errorMessage +=
          "কিছুক্ষণ পরে আবার চেষ্টা করুন।";

      }

      else {

        errorMessage +=
          error.message;

      }


      message(
        "login-error",
        errorMessage,
        "error"
      );


    } finally {

      button.disabled = false;

      button.textContent =
        "লগইন করুন";

    }

  }
);


// ===============================
// Logout
// ===============================

$("logout-btn").addEventListener(
  "click",
  async () => {

    try {

      await signOut(auth);

    } catch (error) {

      alert(
        "লগআউট করা যায়নি: " +
        error.message
      );

    }

  }
);


// ===============================
// Authentication
// ===============================

onAuthStateChanged(
  auth,
  async user => {

    const loggedIn =
      Boolean(user);


    loginPanel.hidden =
      loggedIn;


    appPanel.hidden =
      !loggedIn;


    userArea.hidden =
      !loggedIn;


    if (user) {

      $("user-email").textContent =
        user.email || "";


      await loadRecords();

    }

    else {

      records = [];


      tbody.replaceChildren();


      $("record-count").textContent =
        "";


      clearForm();

    }

  }
);


// ===============================
// Search
// ===============================

$("search-input").addEventListener(
  "input",
  renderTable
);


// ===============================
// Cancel edit
// ===============================

$("cancel-edit-btn").addEventListener(
  "click",
  () => {

    clearForm();

    message(
      "form-message",
      ""
    );

  }
);


// ===============================
// Print
// ===============================

$("print-btn").addEventListener(
  "click",
  () => {

    window.print();

  }
);


// ===============================
// Excel
// ===============================

$("excel-btn").addEventListener(
  "click",
  () => {

    if (!window.XLSX) {

      alert(
        "Excel লাইব্রেরি লোড হয়নি।"
      );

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


    const sheet =
      XLSX.utils.aoa_to_sheet(rows);


    const book =
      XLSX.utils.book_new();


    XLSX.utils.book_append_sheet(
      book,
      sheet,
      "লিড রেজিস্টার"
    );


    XLSX.writeFile(
      book,
      "UDYOG-Lead-Register.xlsx"
    );

  }
);
```
