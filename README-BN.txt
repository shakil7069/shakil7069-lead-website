
UDYOG Lead Bank Tracking Register — সেটআপ নির্দেশিকা

ফাইলসমূহ:
- index.html: ওয়েবসাইট
- template.xlsx: আপনার দেওয়া মূল Excel টেমপ্লেট
- firestore.rules: Firestore নিরাপত্তা নিয়ম

১) Firebase Console:
https://console.firebase.google.com/

প্রজেক্ট: udyog-lead-bank

২) Firebase Authentication চালু করুন।

Build > Authentication > Get started
Sign-in method > Email/Password চালু করুন।

Authentication > Users থেকে Add user দিয়ে
আপনার ইমেইল ও পাসওয়ার্ড তৈরি করুন।

ওয়েবসাইটে public sign-up নেই।

৩) Firestore Database তৈরি করুন।

Build > Firestore Database > Create database

Rules ট্যাবে firestore.rules ফাইলের নিয়মগুলো বসিয়ে Publish করুন।

সতর্কতা:
এই নিয়মে যেকোনো authenticated account সব রেকর্ড পড়তে ও পরিবর্তন করতে পারে।

তাই শুধু বিশ্বস্ত ব্যবহারকারীদের অ্যাকাউন্ট তৈরি করুন।
বহু-স্তরের কর্মকর্তা/অ্যাডমিন অনুমতি পরে আলাদা করে যোগ করতে হবে।

৪) GitHub:

নতুন repository তৈরি করুন।

এই ZIP-এর তিনটি ফাইল repository-র root-এ আপলোড করুন।

Settings > Pages > Deploy from a branch
main / root নির্বাচন করে Save করুন।

৫) ওয়েবসাইট URL খুলে Firebase Authentication-এ
তৈরি করা ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।

ব্যবহার:
- ফরম পূরণ করে তথ্য সংরক্ষণ করুন।
- তালিকা থেকে এডিট/মুছুন।
- Excel ডাউনলোড মূল workbook-এর কাঠামো ধরে তথ্য বসায়।
  প্রথম 87টি রেকর্ড টেমপ্লেটের সারিতে বসবে।
- PDF / প্রিন্ট বাটনে চাপ দিয়ে ব্রাউজারের Print dialog
  থেকে Save as PDF বেছে নিন।

গুরুত্বপূর্ণ:
- Firestore-এ তথ্য সংরক্ষণ করতে Firebase Authentication
  এবং Firestore setup শেষ করা আবশ্যক।
- Excel export-এর জন্য template.xlsx অবশ্যই index.html-এর
  পাশে থাকতে হবে।
- এই প্রাথমিক সংস্করণে একটিমাত্র শিট/টেমপ্লেট ব্যবহার হয়।

