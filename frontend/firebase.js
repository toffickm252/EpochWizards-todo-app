// ========================================
// Firebase start-up (shared by every page)
// ========================================
//
// This file connects the website to your Firebase project and
// exports `db` (Firestore database) and `auth` (user accounts)
// so other files can use them:
//
//     import { auth, db } from "./firebase.js";
//
// We load Firebase straight from Google's CDN, so no Node.js or
// npm install is needed, and GitHub Pages can host it as-is.
//
// IMPORTANT: Keep the version number (13.5.1) the same on all
// Firebase import lines across the project.

// Core Firebase library (always required)
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

// Firebase Authentication (email/password accounts)
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// Cloud Firestore library (our database)
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Our project settings from firebase-config.js
import { firebaseConfig } from "./firebase-config.js";

// Start Firebase using our project settings
const app = initializeApp(firebaseConfig);

// Connect to Firestore and Authentication and share them
export const db = getFirestore(app);
export const auth = getAuth(app);
