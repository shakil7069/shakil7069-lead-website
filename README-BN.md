# UDYOG Lead Register — GitHub Pages + Firebase

এই প্যাকেজে `lead-register.html` নামে একটি নতুন পেজ, Firebase Authentication লগইন, Firestore অনলাইন ডাটাবেজ, সার্চ, সম্পাদনা, মুছে ফেলা, প্রিন্ট এবং Excel ডাউনলোড যুক্ত করা হয়েছে।

## ১. GitHub-এ ফাইল যোগ করুন

আপনার `shakil7069/school-website` রিপোজিটরির `main` branch-এর root folder-এ এই ফাইলগুলো আপলোড করুন:

- `lead-register.html`
- `lead-register.js`
- `lead-register.css`
- `firebase-config.js`
- `firestore.rules`

পুরোনো `index.html`, `style.css` বা `script.j` ফাইল মুছবেন/পরিবর্তন করবেন না।

## ২. Firebase Project তৈরি

1. https://console.firebase.google.com/ খুলুন।
2. **Add project** চাপুন এবং একটি project তৈরি করুন।
3. Project-এর **Build → Authentication → Get started** খুলুন।
4. **Sign-in method** থেকে **Email/Password** চালু করুন।
5. **Authentication → Users → Add user** থেকে অনুমোদিত কর্মীদের ইমেইল ও পাসওয়ার্ড তৈরি করুন। এই ওয়েবপেজে পাবলিক সাইন-আপ নেই।
6. **Build → Firestore Database → Create database** খুলে database তৈরি করুন।
7. Firebase Project settings → General → Your apps → Web app থেকে Firebase config কপি করুন।

## ৩. Firebase config বসান

GitHub-এর `firebase-config.js` খুলে `PASTE_YOUR_API_KEY`, `YOUR_PROJECT_ID` ইত্যাদি জায়গায় Firebase Console থেকে পাওয়া আসল মান বসিয়ে Commit changes করুন।

## ৪. Firestore Rules প্রকাশ করুন

Firebase Console → Firestore Database → Rules-এ `firestore.rules` ফাইলের সম্পূর্ণ কোড পেস্ট করে **Publish** করুন।

এই নিয়মে লগইন করা যেকোনো ব্যবহারকারী রেকর্ড পড়তে, যোগ করতে, সম্পাদনা করতে ও মুছতে পারবেন। শুধু নির্দিষ্ট কর্মীদের অ্যাকাউন্ট তৈরি করে দিন; অচেনা কাউকে অ্যাকাউন্ট দেবেন না।

## ৫. GitHub Pages চালু করুন

1. GitHub repository → Settings → Pages খুলুন।
2. Build and deployment-এ **Deploy from a branch** নির্বাচন করুন।
3. Branch: `main`, Folder: `/ (root)` নির্বাচন করে Save করুন।
4. প্রকাশ হওয়ার পর এই ঠিকানায় পেজ খুলুন:

`https://shakil7069.github.io/school-website/lead-register.html`

## ৬. পরিচিতির তথ্য

পেজে উপজেলা ও জেলা, উপজেলা কোড, ব্যাংকের নাম ও শাখার নাম ইনপুট দেওয়া আছে। প্রিন্ট/Excel করার আগে সঠিক তথ্য লিখুন।

## গুরুত্বপূর্ণ নিরাপত্তা নোট

- Firebase Web config ব্রাউজারে ব্যবহারের জন্য তৈরি; এটি সার্ভার secret নয়। তবে Firebase Authentication এবং Firestore Security Rules অবশ্যই সঠিকভাবে চালু রাখুন।
- Firestore Rules ছাড়া ডাটাবেজ Public করে রাখবেন না।
- এই প্রাথমিক সংস্করণে সব লগইন করা ব্যবহারকারী সব রেকর্ড দেখতে, সম্পাদনা করতে ও মুছতে পারবেন।
- কোনো ব্যবহারকারী লগইন না করলে অ্যাপের ডাটা অংশ দেখা যাবে না; Firestore Rules-ও অননুমোদিত অনুরোধ আটকে দেবে।
- বাস্তব ব্যক্তির নাম ও মোবাইল নম্বর সংরক্ষণের আগে প্রতিষ্ঠানের তথ্য-নিরাপত্তা নীতিমালা অনুসরণ করুন।
