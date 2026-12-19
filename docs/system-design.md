# System Design

## Frontend
HTML, CSS, and JavaScript (ES modules) hosted on GitHub Pages.

Displays the interface and handles user interactions.

## Authentication
Firebase Authentication (Email/Password).

Manages user sign-up, login, sessions, and logout.

## Database
Cloud Firestore.

Stores per-user `lists` and `tasks` collections, protected by Firestore Security Rules.

## Communication
JavaScript loads the Firebase CDN SDK (`firebase.js`, `auth.js`, `app.js`) to authenticate users and read/write Firestore documents directly.
