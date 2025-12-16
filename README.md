# Sprint Capacity Tracker

A lightweight **Sprint Capacity Tracker** used by Scrum teams to capture individual availability per sprint and plan capacity effectively.

---

## Architecture Overview

### Stack Used (Free Tier Only)

- Frontend: Static Web App
- Database: Firebase Firestore (Free plan)
- Hosting: Firebase Hosting (Free plan)
- Authentication: None (can be added later if needed)

<img width="1220" height="360" alt="image" src="https://github.com/user-attachments/assets/a973340c-48c4-4d77-b020-bbc4bfbfaba1" />

---

## Live Application

App URL:  
https://sprint-capacity-23802.web.app

---

## Firebase Project Details

- Firebase Project ID: **sprint-capacity-23802**
- Project Name: **Sprint Capacity**
- Current Owner: **shamanthcareers@gmail.com** (personal Gmail account)

Services used:
- Firestore (database)
- Firebase Hosting

The project is currently associated with a personal Gmail account to avoid enterprise restrictions and enable quick setup.  
Ownership and access can be transferred via **Firebase Console → Project Settings → Users & Permissions**.

---

## Prerequisites

- Node.js (LTS recommended)
- npm (comes with Node.js)
- Access to Firebase Console

---

## Firebase CLI Setup (Local Only)

Install Firebase CLI locally in the project:

npm install firebase-tools

All Firebase commands must be executed using:

./node_modules/.bin/firebase <command>

---

## Firebase Login

Authenticate using the Firebase CLI:

./node_modules/.bin/firebase login

Login using a Google account that has access to the Firebase project.

---

## Firebase Hosting Initialization (One-Time Setup)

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

## Build and Deploy

Build the frontend:

npm run build

Ensure that `dist/index.html` exists after the build.

Deploy to Firebase Hosting:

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

## Ownership and Handover

### Option A — Add a New Owner (Recommended)

1. Open Firebase Console
2. Go to Project Settings → Users & Permissions
3. Add a new user
4. Assign role: **Owner**
5. Original owner can be removed later

### Option B — Re-deploy Under a New Account

1. Clone the repository
2. Login with a new Google account:

   ./node_modules/.bin/firebase login

3. Deploy:

   ./node_modules/.bin/firebase deploy

4. Existing data can be ignored if needed

---

## Redeploying the Application

For future fixes or enhancements:

npm run build  
./node_modules/.bin/firebase deploy  

The same central URL will continue to be used.

---

## Useful Commands Summary

npm install firebase-tools  
./node_modules/.bin/firebase login  
./node_modules/.bin/firebase init  
npm run build  
./node_modules/.bin/firebase deploy  

---
