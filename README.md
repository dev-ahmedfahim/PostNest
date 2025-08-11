# 🗨️ PostNest – Forum Web App (Client)

PostNest is a full-featured community forum web application built with the MERN stack. It allows users to share posts, comment, upvote/downvote, gain badges, and interact in a friendly environment. Admins can manage users, announcements, and reported comments.

## 🚀 Live Website

🔗 [https://postnest-19449.web.app/](https://postnest-19449.web.app/)

---

## 📸 Key Features

- 🔐 Firebase authentication with email/password + Google login
- 🛡️ Role-based access (Admin, User)
- 🏅 Badge system (Bronze, Gold via membership)
- 🧾 Create, read, vote, and comment on posts
- 🔍 Search posts by tags (backend search)
- 📤 Social sharing (via `react-share`)
- 📅 Announcement section with dynamic notification counter
- 📊 Admin dashboard with charts and reporting
- 💳 Membership system (Gold badge unlocks unlimited posts)
- 🌐 Fully responsive on all devices

---

## 🔧 Technologies Used

- **React**
- **React Router DOM**
- **Tailwind CSS**
- **Firebase Auth**
- **React Hook Form**
- **TanStack React Query**
- **React Select**
- **React Share**
- **Recharts** (for admin chart)

---

## 🧩 Folder Structure

src/
├── assets/
├── components/
├── context/
├── hooks/
├── layouts/
├── pages/
│ ├── Home/
│ ├── Auth/
│ ├── Dashboard/
│ └── Membership/
├── routes/
├── services/
├── App.jsx
├── main.jsx



---

## 🔐 Firebase Configuration

Environment variables are stored in `.env.local`:

VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...

yaml
Copy
Edit

(These are secured and not exposed in the code.)

---

## 📝 Author

**Mejbah Ahmed Fahim**  
A junior MERN stack developer eager to build clean, scalable apps.

---

## ✅ Status

✅ Fully functional and deployed.  
🛠️ Assignment: Completed with all required features.