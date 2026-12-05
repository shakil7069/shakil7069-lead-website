UDYOG Lead Register সেটআপ

ফাইল:
1. index.html
2. style.css
3. lead-register.js
4. firebase-config.js
5. firestore.rules

গুরুত্বপূর্ণ সেটআপ:
১) Firebase Console → Project settings → General → Your apps থেকে Web App config কপি করুন।
২) firebase-config.js-এ PASTE_... লেখা জায়গাগুলো আসল config দিয়ে বদলান।
৩) Firebase Console → Authentication → Sign-in method → Email/Password চালু করুন।
৪) Authentication → Users থেকে Add user দিয়ে সঠিক ইমেইল ও পাসওয়ার্ডসহ অ্যাডমিন অ্যাকাউন্ট তৈরি করুন।
   এই কোডে নতুন অ্যাকাউন্ট খোলার ব্যবস্থা নেই; এটি আগে থেকে তৈরি অ্যাকাউন্টে লগইন করে।
৫) Authentication → Settings → Authorized domains-এ আপনার GitHub Pages domain যোগ করুন:
   shakil7069.github.io
৬) Firestore Database তৈরি করে Rules অংশে firestore.rules-এর কোড Publish করুন।
৭) পাঁচটি ফাইল GitHub repository-এর একই root folder-এ আপলোড করুন।
৮) GitHub Pages চালু থাকলে সাইট খুলে Ctrl+F5 দিয়ে refresh করুন।

নোট:
- Firebase config-এর apiKey ওয়েব অ্যাপে ব্যবহারের জন্য public config; কিন্তু পাসওয়ার্ড কখনো কোডে লিখবেন না।
- Firestore rules শুধু লগইন করা ব্যবহারকারীকে অনুমতি দেয়। একাধিক user থাকলে সবাই একই lead data দেখতে/পরিবর্তন করতে পারবে।
- পুরোনো Firestore ডেটা মুছে ফেলবেন না।
- পুরোনো ফাইলের নাম lead-register.html হলে index.html-এর বদলে সেটি ব্যবহার করতে পারেন, তবে GitHub Pages-এ যে URL খুলবেন তার নাম মিলিয়ে নেবেন।
