# 🔖 Realtime Bookmark Manager

A Realtime Bookmark Management App built using:

-  Next.js (App Router)
-  Supabase Auth (Google OAuth)
-  Supabase Postgres Database
-  Supabase Realtime
-  Tailwind CSS
-  Vercel Deployment

Live Demo:  
-> https://bookmark-app-bice.vercel.app

---

## 📌 Project Overview

This application allows users to:

- Sign in with Google
- Add bookmarks
- Delete bookmarks
- View real-time updates across multiple tabs
- Pagination for large bookmark lists
- Dark / Light theme toggle
- Loading and Empty states

All data is user-specific and securely stored in Supabase.

---

#  Features

## 🔐 Authentication
- Google OAuth Login
- Session persistence
- Auto redirect if already logged in

## 🔄 Realtime Updates
- Instant updates when:
  - Adding bookmarks
  - Deleting bookmarks
- Works across multiple tabs without refresh

## 🎨 UI Enhancements
- Dark / Light mode toggle
- Loading states
- Empty state UI
- Confirm before clear all
- Pagination support

## 🚀 Deployment
- Deployed on Vercel
- Supabase configured for production environment

---

# 🧠 Problems Faced & How They Were Solved

---

##  1. Realtime not updating until refresh

### Problem:
When adding or deleting a bookmark, UI updated only after refreshing or switching tabs.

### Root Cause:
- Realtime subscription was not properly initialized.
- Initial session was not fully restored before subscribing.
- Duplicate optimistic updates were conflicting with realtime events.

### Solution:
- Removed optimistic updates.
- Ensured subscription runs only after user is loaded.
- Used proper `supabase.channel()` with `postgres_changes`.
- Cleaned up subscription on unmount.

---

##  2. Bookmark was getting added twice

### Problem:
Each insert created two entries.

### Root Cause:
- We were doing:
  - Optimistic state update
  - Realtime insert update
- Both updated state → duplicate entries.

### Solution:
- Removed manual state update.
- Allowed Realtime to handle UI updates fully.

---
##  3. ERR_CONNECTION_REFUSED after deployment

### Problem:
After deploying to Vercel, login redirected to:
```
http://localhost:3000
```

Which caused:
```
ERR_CONNECTION_REFUSED
```

### Root Cause:
Supabase redirect URL still pointed to localhost.

### Solution:
Updated Supabase → Authentication → URL Configuration:

Site URL:
```
https://bookmark-app-bice.vercel.app
```

Redirect URLs:
```
https://bookmark-app-bice.vercel.app
https://bookmark-app-bice.vercel.app/dashboard
```

Then redeployed on Vercel.

---

# 🏗 Database Structure

### Table: `bookmarks`

| Column      | Type      |
|-------------|----------|
| id          | uuid     |
| title       | text     |
| url         | text     |
| user_id     | uuid     |
| created_at  | timestamp |

Row Level Security (RLS) enabled:
- Users can only access their own bookmarks.

---

# 🛠 Tech Stack

Frontend:
- Next.js 14 (App Router)
- React
- Tailwind CSS

Backend:
- Supabase Postgres
- Supabase Realtime
- Supabase Auth

Deployment:
- Vercel

---

# 🔐 Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Must be added in:
- `.env.local` (for development)
- Vercel → Environment Variables (for production)

---

#  How to Run Locally

```bash
git clone <repo>
cd project
npm install
npm run dev
```

Visit:
```
http://localhost:3000
```

---

# 📈 Future Improvements

- Bookmark search
- Bookmark categories/tags
- Drag and drop ordering
- Share bookmarks
- PWA support
- Bookmark analytics

---

# 🧑‍💻 Author

Tamminaina Manikiran  
Computer Science Engineering Student  
Full Stack Developer  

GitHub: https://github.com/manikiran231

---

# 🎯 Final Outcome

The final application is:

✔ Fully Realtime  
✔ Multi-tab synchronized  
✔ Production-ready  
✔ Deployed successfully  
✔ Clean UI/UX  
✔ Secure with RLS  
