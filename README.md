# PickNest — Affiliate E-Commerce Storefront

Amazon, JVZoo, WarriorPlus এবং অন্যান্য এফিলিয়েট প্রোডাক্ট প্রদর্শনের জন্য তৈরি আধুনিক ই-কমার্স ওয়েবসাইট। এটি **Firebase Firestore**, **Google Sign-In**, **GitHub**, এবং **Vercel** ডিপ্লয়মেন্টের জন্য সম্পূর্ণ প্রস্তুত।

## ১. Firebase Console সেটআপ (গুরুত্বপূর্ণ)
আপনার প্রজেক্ট: `abdul-hannan-seoo`

1. [Firebase Console](https://console.firebase.google.com/project/abdul-hannan-seoo) এ যান।
2. **Authentication → Sign-in method** থেকে **Google** এনাবল করুন।
3. **Authentication → Settings → Authorized domains** এ আপনার Vercel ডোমেইন (`your-project.vercel.app` এবং কাস্টম ডোমেইন) যুক্ত করুন।
4. **Firestore Database** তৈরি করুন (Production mode)।
5. **Firestore Database → Rules** ট্যাবে গিয়ে এই রিপোজিটরির `firestore.rules` ফাইলের পুরো কোড পেস্ট করে **Publish** করুন।

> **নিরাপত্তা নোট:** `firestore.rules` অনুযায়ী শুধুমাত্র যাচাইকৃত (`email_verified == true`) `abdulhannanseoo@gmail.com` অ্যাকাউন্ট প্রোডাক্ট অ্যাড, এডিট বা ডিলিট করতে পারবে। সাধারণ ভিজিটররা শুধু `active: true` প্রোডাক্ট দেখতে এবং এফিলিয়েট লিংকে ক্লিক করতে পারবে।

## ২. GitHub এ আপলোড
```bash
git init
git add .
git commit -m "Initial PickNest affiliate storefront"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

## ৩. Vercel এ হোস্ট ও ডোমেইন অ্যাড
1. [Vercel](https://vercel.com/new) এ গিয়ে আপনার GitHub রিপোজিটরি ইমপোর্ট করুন।
2. Framework Preset: **Vite** (`npm run build`, output directory: `dist`).
3. Deploy করুন। (`vercel.json` আগে থেকেই কনফিগার করা আছে।)
4. **Project Settings → Domains** এ আপনার কাস্টম ডোমেইন যোগ করুন এবং DNS রেকর্ড সেট করুন।
5. Firebase Console এর **Authorized domains** এ নতুন কাস্টম ডোমেইনটি যোগ করতে ভুলবেন না!

## ৪. প্রাইভেট অ্যাডমিন প্যানেল ব্যবহার
- সাধারণ ভিজিটরদের জন্য ওয়েবসাইটের কোথাও কোনো **Admin** বাটন বা লিংক দেখানো হবে না।
- শুধুমাত্র আপনি ব্রাউজারে **`https://your-domain.com/admin`** (অথবা **`/#admin`**) লিংকে গিয়ে **`abdulhannanseoo@gmail.com`** দিয়ে Google Sign-In করবেন।
- অন্য কোনো Google অ্যাকাউন্ট দিয়ে চেষ্টা করলে সিস্টেম সাথে সাথে তাকে সাইন আউট করে দেবে এবং কোনো অ্যাডমিন তথ্য দেখাবে না।
- অ্যাডমিন প্যানেল থেকে Amazon, JVZoo, WarriorPlus প্রোডাক্ট যোগ, এডিট, হাইড/শো, ডিলিট এবং **৬টি স্টার্টার প্রোডাক্ট এক ক্লিকে Firestore-এ ইমপোর্ট** করতে পারবেন।
