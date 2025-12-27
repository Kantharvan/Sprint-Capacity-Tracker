# Sprint Capacity Tracker

A **Sprint Capacity Tracker** used by Scrum teams to capture individual availability per sprint and plan capacity effectively.

**Live Application:** [https://sprint-capacity-23802.web.app](https://sprint-capacity-23802.web.app)

---

## Features

| Feature | Description |
|---------|-------------|
| 📊 **Capacity Planning** | Track daily availability (0, 0.5, 1.0) for each team member |
| 🔐 **Authentication** | Firebase Auth with email/password login |
| 👥 **Team-Scoped Access** | Team admins can only manage their own team |
| 👑 **Super Admin** | Cross-team access for organization-wide management |
| 🆕 **Self-Service Onboarding** | "Claim Account" flow for new users |
| 📅 **Sprint Management** | Create, edit, and delete sprints with holidays |
| 🏖️ **Holiday Support** | Mark public holidays affecting capacity |
| 💾 **Auto-Save** | Changes persist to Firestore automatically |

---

## Architecture

### Tech Stack (Free Tier)

| Component | Technology |
|-----------|------------|
| Frontend | React + Vite + TypeScript |
| Styling | Tailwind CSS |
| Database | Firebase Firestore |
| Auth | Firebase Authentication |
| Hosting | Firebase Hosting |
| Icons | Lucide React |

### System Architecture

```mermaid
flowchart TB
    subgraph Client["🖥️ Browser"]
        UI["React App<br/>(Vite + TypeScript)"]
        Auth["AuthService"]
        Data["DataService"]
    end
    
    subgraph Firebase["☁️ Firebase (Free Tier)"]
        FAuth["🔐 Firebase Auth"]
        FStore["🗄️ Firestore DB"]
        FHost["🌐 Firebase Hosting"]
    end
    
    subgraph Access["👥 Role-Based Access"]
        SA["👑 Super Admin<br/>All Teams"]
        TA["👤 Team Admin<br/>Own Team Only"]
        M["👤 Member<br/>Own Data"]
    end
    
    UI --> Auth
    UI --> Data
    Auth <--> FAuth
    Data <--> FStore
    FHost --> UI
    
    FAuth --> Access
```

---

## Role-Based Access Control

| Role | Capabilities |
|------|--------------|
| **Super Admin** | Full access to ALL teams, can switch between teams |
| **Team Admin** | Can manage sprints/members for their OWN team only |
| **Member** | Can update their own capacity entries |

**Super Admin Email:** Configured in `services/AuthService.ts`

---

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Firebase CLI access

### Installation

```bash
# Clone the repository
git clone https://github.com/shamanthmps/sprint_capacity.git
cd sprint_capacity

# Install dependencies
npm install

# Start development server (uses Mock Mode)
npm run dev
```

### Development Mode

When running on `localhost`, the app uses **Mock Mode**:
- In-memory database (no writes to production)
- Mock credentials: `admin` / `admin123`
- Safe for testing without affecting live data

---

## Deployment

### Build and Deploy

```bash
# Build for production
npm run build

# Deploy to Firebase Hosting
npx firebase deploy --project sprint-capacity-23802
```

### Firebase Project

| Property | Value |
|----------|-------|
| Project ID | `sprint-capacity-23802` |
| Owner | `shamanthcareers@gmail.com` |
| Console | [Firebase Console](https://console.firebase.google.com/project/sprint-capacity-23802) |

---

## User Onboarding

### For New Users (Team Members)

1. Go to the app and click **"First time here? Setup your account"**
2. Select your team
3. Enter your name (must match exactly as entered by admin)
4. Create a password (min 6 characters)
5. Click **Create Account**

### For Admins

1. Add team members in the Firestore database or via the app
2. Members can then self-register using the claim flow
3. Super admin can access all teams

---

## Project Structure

```
sprint_capacity/
├── App.tsx                 # Main application component
├── types.ts                # TypeScript type definitions
├── services/
│   ├── firebase.ts         # Firebase configuration
│   ├── AuthService.ts      # Authentication logic
│   ├── dataService.ts      # Data access layer
│   └── MockDataService.ts  # Mock data for development
├── components/
│   ├── ClaimAccountModal.tsx   # User onboarding modal
│   └── BackupRestorePanel.tsx  # Data backup utilities
├── firebase.json           # Firebase configuration
└── dist/                   # Production build output
```

---

## Security

- Firebase Authentication for user identity
- Firestore security rules for data protection
- API key restricted to authorized domains
- Super admin whitelist for elevated access
- Team-scoped access prevents cross-team data access

---

## Ownership Transfer

### Add a New Owner

1. Open [Firebase Console](https://console.firebase.google.com/project/sprint-capacity-23802/settings/iam)
2. Go to **Project Settings → Users & Permissions**
3. Add new user with **Owner** role

### Re-deploy Under New Account

```bash
npx firebase login
npx firebase deploy
```

---

## Useful Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npx firebase deploy` | Deploy to Firebase Hosting |
| `npx firebase login` | Authenticate with Firebase |

---
