// ========================================
// Shared login and sign-up logic
// ========================================

import { auth } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// If the user is already signed in, send them straight to the dashboard
onAuthStateChanged(auth, user => {
    if (user) {
        window.location.href = "index.html";
    }
});

// Find the form elements on the page
const form = document.querySelector(".account-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const message = document.getElementById("auth-message");
const submitButton = form.querySelector('button[type="submit"]');

// Read whether this page is "signup" or "login"
const mode = form.dataset.authMode;

// Turn Firebase error codes into plain messages
function getAuthErrorMessage(code) {
    switch (code) {
        case "auth/invalid-email":
            return "Please enter a valid email address.";
        case "auth/email-already-in-use":
            return "An account with this email already exists.";
        case "auth/weak-password":
            return "Password must be at least 6 characters.";
        case "auth/invalid-credential":
        case "auth/user-not-found":
        case "auth/wrong-password":
            return "Incorrect email or password.";
        case "auth/too-many-requests":
            return "Too many attempts. Please wait a moment and try again.";
        default:
            return "Something went wrong. Please try again.";
    }
}

// Handle sign-up or login when the form is submitted
form.addEventListener("submit", async event => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password.trim()) {
        message.textContent = "Please enter both your email and password.";
        return;
    }

    message.textContent = "";
    submitButton.disabled = true;

    try {
        if (mode === "signup") {
            await createUserWithEmailAndPassword(auth, email, password);
        } else {
            await signInWithEmailAndPassword(auth, email, password);
        }

        window.location.href = "index.html";
    } catch (error) {
        message.textContent = getAuthErrorMessage(error.code);
        submitButton.disabled = false;
        console.error("Auth failed:", error);
    }
});
