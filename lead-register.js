import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const recordsRef = collection(db, "leadRecords");

const $ = (id) => document.getElementById(id);
const loginPanel = $("login-panel");
const appPanel = $("app-panel");
const userArea = $("user-area");
const tbody = $("records-body");
let records = [];
let editingId = null;

const fields = ["trackingNo", "entryDate", "applicantName", "mobile", "receivingBranch", "officerName"];

function showMessage(element, message, type = "") {
  element.textContent = message;
  element.className = `message ${type}`.trim();
}

function fieldValue(id) {
  return $(id).value.trim();
}

function clearForm() {
  $("record-form").reset();
  editingId = null;
  $("form-heading").textContent = "নতুন তথ্য যোগ করুন";
  $("save-btn").textContent = "তথ্য সংরক্ষণ করুন";
  $("cancel-edit-btn").hidden = true;
}

function readForm() {
  const data = {};
  fields.forEach((key) => data[key] = fieldValue(key));
  return data;
}

function makeCell(row, value) {
  const td = document.createElement("td");
  td.textContent = value || "—";
  row.appendChild(td);
  return td;
}

function renderTable() {
  const term = $("search-input").value.trim().toLocaleLowerCase();
  const filtered = records.filter((record) =>
    [record.trackingNo, record.applicantName, record.mobile, record.receivingBranch, record.officerName]
      .some((value) => String(value || "").toLocaleLowerCase().includes(term))
  );

  $("record-count").textContent = `মোট ${records.length}টি · দেখানো হচ্ছে ${filtered.length}টি`;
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

  filtered.forEach((record, index) => {
    const tr = document.createElement("tr");
    makeCell(tr, String(index + 1));
    makeCell(tr, record.trackingNo);
    makeCell(tr, record.entryDate);
    makeCell(tr, record.applicantName);
    makeCell(tr, record.mobile);
    makeCell(tr, record.receivingBranch);
    makeCell(tr, record.officerName);

    const actionCell = document.createElement("td");
    actionCell.className = "actions no-print";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "btn btn-small btn-edit";
    edit.textContent = "সম্পাদনা";
    edit.addEventListener("click", () => startEdit(record));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn btn-small btn-delete";
    remove.textContent = "মুছুন";
    remove.addEventListener("click", () => removeRecord(record.id));
    actionCell.append(edit, remove);
    tr.appendChild(actionCell);
    tbody.appendChild(tr);
  });
}

async function loadRecords() {
  tbody.innerHTML = '<tr><td colspan="8" class="empty">তথ্য লোড হচ্ছে...</td></tr>';
  try {
    const snapshot = await getDocs(recordsRef);
    records = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    records.sort((a, b) => String(b.entryDate || "").localeCompare(String(a.entryDate || "")));
    renderTable();
  } catch (error) {
    console.error(error);
    tbody.innerHTML = '<tr><td colspan="8" class="empty">তথ্য লোড করা যায়নি। Firebase সেটআপ ও Firestore Rules পরীক্ষা করুন।</td></tr>';
    showMessage($("form-message"), error.message, "error");
  }
}

function startEdit(record) {
  editingId = record.id;
  fields.forEach((key) => $(key).value = record[key] || "");
  $("form-heading").textContent = "তথ্য সম্পাদনা করুন";
  $("save-btn").textContent = "পরিবর্তন সংরক্ষণ করুন";
  $("cancel-edit-btn").hidden = false;
  $("record-form").scrollIntoView({ behavior: "smooth", block: "center" });
}

async function removeRecord(id) {
  const record = records.find((item) => item.id === id);
  if (!record || !confirm(`“${record.applicantName || "এই আবেদন"}” মুছে ফেলবেন?`)) return;
  try {
    await deleteDoc(doc(db, "leadRecords", id));
    await loadRecords();
  } catch (error) {
    alert("মুছে ফেলা যায়নি: " + error.message);
  }
}

$("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage($("login-error"), "লগইন হচ্ছে...");
  try {
    await signInWithEmailAndPassword(auth, fieldValue("login-email"), $("login-password").value);
    $("login-form").reset();
    showMessage($("login-error"), "");
  } catch (error) {
    showMessage($("login-error"), "লগইন হয়নি। ইমেইল ও পাসওয়ার্ড পরীক্ষা করুন।", "error");
  }
});

$("logout-btn").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, async (user) => {
  const loggedIn = Boolean(user);
  loginPanel.hidden = loggedIn;
  appPanel.hidden = !loggedIn;
  userArea.hidden = !loggedIn;
  if (user) {
    $("user-email").textContent = user.email || "লগইন করা ব্যবহারকারী";
    await loadRecords();
  } else {
    records = [];
    tbody.replaceChildren();
    clearForm();
  }
});

$("record-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!auth.currentUser) return;
  const data = readForm();
  if (!data.entryDate || !data.applicantName || !data.mobile || !data.receivingBranch) {
    showMessage($("form-message"), "তারকাচিহ্ন দেওয়া ঘরগুলো পূরণ করুন।", "error");
    return;
  }

  $("save-btn").disabled = true;
  showMessage($("form-message"), "সংরক্ষণ হচ্ছে...");
  try {
    if (editingId) {
      await updateDoc(doc(db, "leadRecords", editingId), {
        ...data, updatedAt: serverTimestamp(), updatedBy: auth.currentUser.uid
      });
      showMessage($("form-message"), "তথ্য সফলভাবে আপডেট হয়েছে।", "success");
    } else {
      await addDoc(recordsRef, {
        ...data, createdAt: serverTimestamp(), createdBy: auth.currentUser.uid
      });
      showMessage($("form-message"), "তথ্য সফলভাবে সংরক্ষণ হয়েছে।", "success");
    }
    clearForm();
    await loadRecords();
  } catch (error) {
    console.error(error);
    showMessage($("form-message"), "সংরক্ষণ করা যায়নি: " + error.message, "error");
  } finally {
    $("save-btn").disabled = false;
  }
});

$("cancel-edit-btn").addEventListener("click", () => {
  clearForm();
  showMessage($("form-message"), "");
});

$("search-input").addEventListener("input", renderTable);

$("print-btn").addEventListener("click", () => window.print());

$("excel-btn").addEventListener("click", () => {
  if (!window.XLSX) {
    alert("Excel লাইব্রেরি লোড হয়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।");
    return;
  }
  const meta = [
    ["উপজেলা লিড ব্যাংক ট্র্যাকিং রেজিস্টার - UDYOG"],
    ["উপজেলা ও জেলা", fieldValue("meta-area")],
    ["উপজেলা কোড", fieldValue("meta-code")],
    ["ব্যাংকের নাম", fieldValue("meta-bank")],
    ["শাখা", fieldValue("meta-branch")],
    [],
    ["ক্রমিক", "ট্র্যাকিং নম্বর", "তারিখ", "আবেদনকারীর নাম", "মোবাইল", "আবেদন গ্রহণকারী ব্যাংক ও শাখা", "লিড ব্যাংক কর্মকর্তা"]
  ];
  const rows = records.map((r, i) => [
    i + 1, r.trackingNo || "", r.entryDate || "", r.applicantName || "",
    r.mobile || "", r.receivingBranch || "", r.officerName || ""
  ]);
  const sheet = XLSX.utils.aoa_to_sheet([...meta, ...rows]);
  sheet["!cols"] = [{wch:9},{wch:18},{wch:15},{wch:28},{wch:18},{wch:32},{wch:30}];
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "লিড রেজিস্টার");
  XLSX.writeFile(book, "UDYOG-Lead-Register.xlsx");
});
