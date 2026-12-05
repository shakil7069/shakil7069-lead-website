import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  getFirestore, collection, addDoc, getDocs, updateDoc, deleteDoc,
  doc, serverTimestamp, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const $ = (id) => document.getElementById(id);

const el = {
  loginPanel:$("login-panel"), appPanel:$("app-panel"), loginForm:$("login-form"),
  email:$("login-email"), password:$("login-password"), loginError:$("login-error"),
  loginBtn:$("login-btn"), forgot:$("forgot-password-btn"), userArea:$("user-area"),
  userEmail:$("user-email"), logout:$("logout-btn"), form:$("record-form"),
  tracking:$("trackingNo"), date:$("entryDate"), name:$("applicantName"),
  mobile:$("mobile"), branch:$("receivingBranch"), officer:$("officerName"),
  save:$("save-btn"), cancel:$("cancel-edit-btn"), formMessage:$("form-message"),
  body:$("records-body"), count:$("record-count"), search:$("search-input"),
  excel:$("excel-btn"), print:$("print-btn"), heading:$("form-heading")
};

let records = [];
let editingId = null;
let loadingRecords = false;

function message(node, text="", type="error") {
  node.textContent = text;
  node.className = text ? `message ${type}` : "message";
}
function errorText(error) {
  const map = {
    "auth/invalid-credential":"ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।",
    "auth/user-not-found":"এই ইমেইলে অ্যাকাউন্ট পাওয়া যায়নি।",
    "auth/wrong-password":"পাসওয়ার্ড সঠিক নয়।",
    "auth/invalid-email":"সঠিক ইমেইল লিখুন।",
    "auth/too-many-requests":"অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।",
    "auth/unauthorized-domain":"Firebase Authentication-এর Authorized domains-এ ওয়েবসাইটের ডোমেইন যোগ করুন।",
    "auth/network-request-failed":"ইন্টারনেট সংযোগ পরীক্ষা করুন।",
    "auth/operation-not-allowed":"Firebase Console-এ Email/Password sign-in চালু করুন।",
    "auth/invalid-api-key":"firebase-config.js-এ API key সঠিক নয়।"
  };
  return map[error.code] || `${error.code || "ত্রুটি"}: ${error.message || "অজানা সমস্যা"}`;
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);
}

el.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  message(el.loginError);
  el.loginBtn.disabled = true;
  el.loginBtn.textContent = "লগইন হচ্ছে...";
  try {
    await signInWithEmailAndPassword(auth, el.email.value.trim(), el.password.value);
    el.loginForm.reset();
  } catch (error) {
    console.error("Login error:", error);
    message(el.loginError, errorText(error));
  } finally {
    el.loginBtn.disabled = false;
    el.loginBtn.textContent = "লগইন করুন";
  }
});

el.forgot.addEventListener("click", async () => {
  const email = el.email.value.trim();
  if (!email) {
    message(el.loginError, "আগে ইমেইল লিখুন।");
    el.email.focus();
    return;
  }
  el.forgot.disabled = true;
  try {
    await sendPasswordResetEmail(auth, email);
    message(el.loginError, "পাসওয়ার্ড রিসেটের ইমেইল পাঠানো হয়েছে। Inbox ও Spam দেখুন।", "success");
  } catch (error) {
    console.error("Password reset error:", error);
    message(el.loginError, errorText(error));
  } finally {
    el.forgot.disabled = false;
  }
});

el.logout.addEventListener("click", async () => {
  try { await signOut(auth); }
  catch (error) { alert("লগআউট করা যায়নি: " + errorText(error)); }
});

onAuthStateChanged(auth, async (user) => {
  el.loginPanel.hidden = !!user;
  el.appPanel.hidden = !user;
  el.userArea.hidden = !user;
  if (user) {
    el.userEmail.textContent = user.email || "";
    await loadRecords();
  } else {
    records = [];
    el.body.innerHTML = '<tr><td colspan="8">লগইন করলে তথ্য দেখা যাবে।</td></tr>';
    el.count.textContent = "মোট ০টি তথ্য";
  }
});

async function loadRecords() {
  if (loadingRecords) return;
  loadingRecords = true;
  el.body.innerHTML = '<tr><td colspan="8">তথ্য লোড হচ্ছে...</td></tr>';
  try {
    const q = query(collection(db, "leadRecords"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    records = snap.docs.map(d => ({id:d.id, ...d.data()}));
    renderRecords();
  } catch (error) {
    console.error("Load records error:", error);
    el.body.innerHTML = `<tr><td colspan="8">তথ্য লোড করা যায়নি: ${escapeHTML(error.message)}</td></tr>`;
  } finally {
    loadingRecords = false;
  }
}

function renderRecords() {
  const keyword = el.search.value.trim().toLowerCase();
  const filtered = records.filter(r => [
    r.trackingNo,r.entryDate,r.applicantName,r.mobile,r.receivingBranch,r.officerName
  ].join(" ").toLowerCase().includes(keyword));
  el.count.textContent = `মোট ${filtered.length}টি তথ্য`;
  if (!filtered.length) {
    el.body.innerHTML = '<tr><td colspan="8">কোনো তথ্য পাওয়া যায়নি।</td></tr>';
    return;
  }
  el.body.innerHTML = filtered.map((r,i) => `
    <tr>
      <td>${i+1}</td><td>${escapeHTML(r.trackingNo)}</td>
      <td>${escapeHTML(r.entryDate)}</td><td>${escapeHTML(r.applicantName)}</td>
      <td>${escapeHTML(r.mobile)}</td><td>${escapeHTML(r.receivingBranch)}</td>
      <td>${escapeHTML(r.officerName)}</td>
      <td class="no-print">
        <button class="btn btn-small edit" data-action="edit" data-id="${escapeHTML(r.id)}">সম্পাদনা</button>
        <button class="btn btn-small delete" data-action="delete" data-id="${escapeHTML(r.id)}">মুছুন</button>
      </td>
    </tr>`).join("");
}

el.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!auth.currentUser) return message(el.formMessage, "আগে লগইন করুন।");
  const data = {
    trackingNo:el.tracking.value.trim(), entryDate:el.date.value,
    applicantName:el.name.value.trim(), mobile:el.mobile.value.trim(),
    receivingBranch:el.branch.value.trim(), officerName:el.officer.value.trim(),
    updatedAt:serverTimestamp()
  };
  if (Object.values(data).some(v => typeof v === "string" && !v)) {
    return message(el.formMessage, "সব ঘর পূরণ করুন।");
  }
  el.save.disabled = true;
  el.save.textContent = "সংরক্ষণ হচ্ছে...";
  message(el.formMessage);
  try {
    if (editingId) {
      await updateDoc(doc(db, "leadRecords", editingId), data);
      message(el.formMessage, "তথ্য আপডেট হয়েছে।", "success");
    } else {
      await addDoc(collection(db, "leadRecords"), {
        ...data, createdAt:serverTimestamp(), createdBy:auth.currentUser.uid
      });
      message(el.formMessage, "নতুন তথ্য সফলভাবে সংরক্ষণ হয়েছে।", "success");
    }
    resetForm();
    await loadRecords();
    message(el.formMessage, editingId ? "তথ্য আপডেট হয়েছে।" : "তথ্য সংরক্ষণ হয়েছে।", "success");
  } catch (error) {
    console.error("Save error:", error);
    message(el.formMessage, "সংরক্ষণ ব্যর্থ: " + errorText(error));
  } finally {
    el.save.disabled = false;
    el.save.textContent = editingId ? "আপডেট করুন" : "তথ্য সংরক্ষণ করুন";
  }
});

el.body.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const record = records.find(r => r.id === button.dataset.id);
  if (!record) return;
  if (button.dataset.action === "edit") {
    editingId = record.id;
    el.tracking.value = record.trackingNo || "";
    el.date.value = record.entryDate || "";
    el.name.value = record.applicantName || "";
    el.mobile.value = record.mobile || "";
    el.branch.value = record.receivingBranch || "";
    el.officer.value = record.officerName || "";
    el.heading.textContent = "তথ্য সম্পাদনা করুন";
    el.save.textContent = "আপডেট করুন";
    el.cancel.hidden = false;
    el.form.scrollIntoView({behavior:"smooth"});
  } else if (button.dataset.action === "delete") {
    if (!confirm("আপনি কি এই তথ্যটি মুছে ফেলতে চান?")) return;
    button.disabled = true;
    try {
      await deleteDoc(doc(db, "leadRecords", record.id));
      await loadRecords();
    } catch (error) {
      console.error("Delete error:", error);
      alert("মুছে ফেলা যায়নি: " + errorText(error));
      button.disabled = false;
    }
  }
});

function resetForm() {
  el.form.reset();
  editingId = null;
  el.heading.textContent = "নতুন তথ্য যোগ করুন";
  el.save.textContent = "তথ্য সংরক্ষণ করুন";
  el.cancel.hidden = true;
  el.date.value = new Date().toISOString().slice(0,10);
}
el.cancel.addEventListener("click", () => { resetForm(); message(el.formMessage); });
el.search.addEventListener("input", renderRecords);

el.excel.addEventListener("click", () => {
  if (!window.XLSX) return alert("Excel লাইব্রেরি লোড হয়নি।");
  const rows = records.map((r,i) => ({
    "ক্রমিক":i+1,"ট্র্যাকিং নম্বর":r.trackingNo || "",
    "তারিখ":r.entryDate || "","আবেদনকারীর নাম":r.applicantName || "",
    "মোবাইল":r.mobile || "","আবেদন গ্রহণকারী ব্যাংক ও শাখা":r.receivingBranch || "",
    "লিড ব্যাংক কর্মকর্তা":r.officerName || ""
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "UDYOG Register");
  XLSX.writeFile(wb, "UDYOG-Lead-Register.xlsx");
});
el.print.addEventListener("click", () => window.print());
resetForm();
