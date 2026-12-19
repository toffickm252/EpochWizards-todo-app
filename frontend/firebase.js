// ========================================
// Firebase start-up (shared by every page)
// ========================================
//
// This file connects the website to your Firebase project and
// exports `db` (the Firestore database) so other files can use it:
//
//     import { db } from "./firebase.js";
//
// We load Firebase straight from Google's CDN, so no Node.js or
// npm install is needed, and GitHub Pages can host it as-is.
//
// IMPORTANT: If the Firebase console's "CDN" snippet shows a
// different version number than 13.5.1, change it in BOTH
// import lines below so they match each other.

// Core Firebase library (always required)
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

// Cloud Firestore library (our database)
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Our project settings from firebase-config.js
import { firebaseConfig } from "./firebase-config.js";

// Start Firebase using our project settings
const app = initializeApp(firebaseConfig);

// Connect to the default Firestore database and share it
export const db = getFirestore(app);
