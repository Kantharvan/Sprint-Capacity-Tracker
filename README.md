# Sprint Capacity Tracker

A lightweight **Sprint Capacity Tracker** used by scrum teams to capture individual availability per sprint and plan capacity effectively.

This tool is intentionally kept **simple, fast, and free**, without enterprise dependencies.

---

## 1. Purpose

The application helps teams to:
- Capture individual availability per sprint
- Persist data for the **current and previous sprint**
- Access the tool via a shared URL
- Avoid complex security and infrastructure overhead

**Data loss of older sprints is acceptable by design.**

---

## 2. Architecture Overview

### Stack Used (Free Tier Only)

Frontend: Static Web App (Google AI Studio output)  
Database: Firebase Firestore  
Hosting: Firebase Hosting (Spark / Free plan)  
Authentication: None (can be added later if needed)

### Why this approach
- Fastest path to production
- No SAP BTP or Dataverse dependency
- Zero infrastructure maintenance
- Easy handover and redeploy
- Acceptable data reset strategy

---

## 3. Repository Structure

sprint-capacity-tracker  
├── dist/                  # Build output served by Firebase Hosting  
│   └── index.html  
├── src/                   # Frontend source (if applicable)  
├── firebase.json          # Firebase Hosting configuration  
├── .firebaserc            # Firebase project mapping  
├── node_modules/  
├── package.json  
└── README.md  

**Important:** Firebase Hosting serves content only from the `dist/` folder.

---

## 4. Firebase Project Details

Firebase Project ID: sprint-capacity-23802  
Project Name: Sprint Capacity  
Current Owner: shamanthcareers@gmail.com  

Services used:
- Firestore (database)
- Firebase Hosting

The app will continue to work even after the original owner leaves.  
Ownership can be transferred via Firebase Console.

---

## 5. Local Environment Constraints

This project was set up on a corporate-managed laptop where:
- sudo is not allowed
- Global npm installs are blocked
- Local installs are allowed

Because of this, Firebase CLI is installed **locally**, not globally.

---

## 6. Firebase CLI Setup (Local Only)

Install Firebase CLI locally in the project:

npm install firebase-tools

All Firebase commands must be executed using:

./node_modules/.bin/firebase <command>

---

## 7. Firebase Login

Authenticate using the Firebase CLI:

./node_modules/.bin/firebase login

Login using the Google account that owns the Firebase project.

---

## 8. Firebase Hosting Initialization

Initialize Firebase in the project directory:

./node_modules/.bin/firebase init

Selections made during setup:

Features:
- Hosting: Set up deployments for static web apps

Project:
- Use an existing project
- sprint-capacity-23802

Public directory:
- dist

Single Page App:
- Yes

GitHub auto deploy:
- No

Overwrite index.html:
- No

Generated files:
- firebase.json
- .firebaserc

---

## 9. Build & Deploy

Build the frontend:

npm run build

Deploy to Firebase Hosting:

./node_modules/.bin/firebase deploy

Live URL:

https://sprint-capacity-23802.web.app

This URL is shared with the team.

---

## 10. Firestore Usage

- Firestore database was created before hosting setup
- App reads and writes directly to Firestore
- No strict security rules enforced
- Intended usage:
  - Current sprint
  - One previous sprint

Old sprint data can be deleted without impact.

---

## 11. Ownership & Handover

### Option A — Add New Owner (Recommended)

1. Open Firebase Console
2. Go to Project Settings → Users & Permissions
3. Add a new user
4. Assign role: Owner
5. Original owner can be removed later

### Option B — Re-deploy Fresh

1. Clone the repository
2. Login with a new Google account:
   ./node_modules/.bin/firebase login
3. Deploy:
   ./node_modules/.bin/firebase deploy
4. Old data can be ignored if needed

---

## 12. Known Trade-offs

- No enterprise SSO
- No role-based access control
- Firestore rules are permissive
- Static hosting only (no backend services)

These are intentional decisions to keep the solution fast and free.

---

## 13. Useful Commands Summary

npm install firebase-tools  
./node_modules/.bin/firebase login  
./node_modules/.bin/firebase init  
npm run build  
./node_modules/.bin/firebase deploy  

---

Understood. This time, **exactly one single copy block**, nothing else before or after, no extra formatting, no additional code sections.

You can **select all → copy → paste into README.md**.

---

```md
# Sprint Capacity Tracker

A lightweight **Sprint Capacity Tracker** used by Scrum teams to capture individual availability per sprint and plan capacity effectively.

This tool is intentionally kept **simple, fast, and free**, without enterprise dependencies.

---

## Architecture Overview

### Stack Used (Free Tier Only)

- Frontend: Static Web App (Google AI Studio output)
- Database: Firebase Firestore
- Hosting: Firebase Hosting (Spark / Free plan)
- Authentication: None (can be added later if needed)

---

## Live Application

Production URL:  
https://sprint-capacity-23802.web.app

---

## Repository Structure

sprint-capacity-tracker  
├── dist/                  # Build output served by Firebase Hosting  
│   └── index.html  
├── src/                   # Frontend source  
├── firebase.json          # Firebase Hosting configuration  
├── .firebaserc            # Firebase project mapping  
├── package.json  
└── README.md  

Note: Firebase Hosting serves content **only from the dist folder**.

---

## Prerequisites

- Node.js (LTS recommended)
- npm (comes with Node.js)
- Access to Firebase Console

No sudo or global installs are required.

---

## Firebase Account Details

- The Firebase project is currently associated with a **personal Gmail account**
- This was done intentionally to avoid enterprise restrictions and enable quick setup
- Access and ownership can be transferred via Firebase Console → Project Settings → Users & Permissions if needed

---

## Build and Deploy Instructions

Follow the steps below to build and deploy the application to the central URL.

### Step 1: Clone the repository

git clone <repository-url>  
cd sprint-capacity-tracker  

---

### Step 2: Install dependencies

npm install  
npm install firebase-tools  

Firebase CLI is installed locally.

All Firebase commands must be executed using:

./node_modules/.bin/firebase <command>

---

### Step 3: Login to Firebase

./node_modules/.bin/firebase login  

Login using a Google account that has access to the Firebase project.

---

### Step 4: Select the Firebase project

./node_modules/.bin/firebase use sprint-capacity-23802  

(Optional verification)

./node_modules/.bin/firebase projects:list  

---

### Step 5: Build the application

npm run build  

After build, ensure that dist/index.html exists.

---

### Step 6: Deploy to Firebase Hosting

./node_modules/.bin/firebase deploy  

This deploys the latest build to the central production URL.

---

## Verify Deployment

Open the application in an incognito browser:

https://sprint-capacity-23802.web.app  

Confirm that:
- The app loads successfully
- Existing data is visible
- New data can be saved

---

## Data Persistence

- All sprint capacity data is stored in Firebase Firestore
- Data persists as long as it fits within Firestore free-tier limits
- No automatic cleanup or expiry is enforced by the application

---

## Redeploying the Application

For future fixes or enhancements, repeat the following:

npm run build  
./node_modules/.bin/firebase deploy  

The same central URL will continue to be used.

---

Live App:  
https://sprint-capacity-23802.web.app
```
