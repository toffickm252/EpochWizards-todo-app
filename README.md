# EpochWizards Tasks

A responsive to-do web app for managing personal lists and tasks, built incrementally across six phases with plain HTML, CSS, JavaScript, and Firebase.

## Live Demo

https://toffickm252.github.io/EpochWizards-todo-app/

## Features

- Email/Password sign-up, login, and logout
- Create task lists
- Add, edit, and check off tasks
- Private per-user data protected by Firestore Security Rules
- Responsive desktop and mobile layout

## Tech Stack

- HTML, CSS, JavaScript (ES modules)
- Firebase Authentication
- Cloud Firestore (CDN SDK)
- GitHub Pages

## Development Phases

1. Planning — requirements, system design, and database design
2. UI Design — welcome, login, sign-up, and dashboard screens
3. Backend Setup — Firebase project, Authentication, Cloud Firestore, and Security Rules
4. Frontend Integration — live Firestore reads/writes, auth flows, and per-user data
5. Testing — desktop, mobile, persistence, and account checks
6. Deployment — publish and document on GitHub Pages

## Run Locally

```bash
cd frontend
python -m http.server 8000
```

Then open `http://localhost:8000/welcome.html` in your browser.
