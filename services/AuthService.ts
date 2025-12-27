import { signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "./firebase";
import { DataService } from "./dataService";
import { CurrentUser, TeamMember } from "../types";

// Helper to determine mode
const isMockMode = () => location.hostname === "localhost" || location.hostname === "127.0.0.1";

// Super Admin whitelist (full cross-team access)
const SUPER_ADMIN_EMAILS = [
    'shamanthcareers@gmail.com',
    'admin@sprintcapacity.app' // Mock mode super admin
];

export const AuthService = {
    /**
     * Unified Login (Admin & Members)
     */
    login: async (identifier: string, password: string): Promise<{ user: CurrentUser, teamId?: string }> => {
        let firebaseUser = null;

        // Normalize: Case insensitive username
        // If no '@', assume it's a username and append domain
        const normalizedIdentifier = identifier.toLowerCase().trim();
        const email = normalizedIdentifier.includes('@') ? normalizedIdentifier : `${normalizedIdentifier}@sprintcapacity.app`;

        if (isMockMode()) {
            // MOCK AUTH
            await new Promise(r => setTimeout(r, 800));

            // Hardcoded Mock Users
            if (email === "admin@sprintcapacity.app" && password === "admin123") {
                firebaseUser = { uid: "admin-mock-id", email: "admin@sprintcapacity.app", displayName: "Super Admin" };
            } else if (email === "alice@sprintcapacity.app" && password === "member123") {
                firebaseUser = { uid: "alice-mock-id", email: "alice@sprintcapacity.app", displayName: "Alice Dev" };
            } else {
                // Even in mock mode, check if we can match any team member "email" if we decide to mock that deep.
                // For now, simpler to just fail.
                throw new Error("Invalid credentials. Try 'admin' / 'admin123' or 'alice' / 'member123'");
            }
        } else {
            // REAL FIREBASE AUTH
            try {
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                firebaseUser = userCredential.user;
            } catch (error: any) {
                console.error("Auth Error", error);
                throw new Error(error.message || "Login failed");
            }
        }

        if (!firebaseUser || !firebaseUser.email) throw new Error("User not found");

        // --- POST-LOGIN: Resolving Role & Team ---
        // 1. Fetch all teams to see if this email belongs to a member
        const teams = await DataService.getTeams();
        let foundMember: TeamMember | undefined;
        let foundTeamId: string | undefined;

        for (const team of teams) {
            const member = team.members.find(m => m.email?.toLowerCase() === firebaseUser?.email?.toLowerCase());
            if (member) {
                foundMember = member;
                foundTeamId = team.id;
                break;
            }
        }

        // 2. Construct User Object
        if (foundMember) {
            // Check if this user is a super admin
            const isSuperAdmin = SUPER_ADMIN_EMAILS.includes(firebaseUser.email!.toLowerCase());

            return {
                user: {
                    id: foundMember.id,
                    name: foundMember.name,
                    role: isSuperAdmin ? 'superadmin' : (foundMember.accessLevel || 'member'),
                    teamId: isSuperAdmin ? undefined : foundTeamId // Super admins are not locked to a team
                },
                teamId: foundTeamId
            };
        }

        // 3. Fallback: If in Firebase Auth but NOT in any team -> Check if super admin
        const isSuperAdmin = SUPER_ADMIN_EMAILS.includes(firebaseUser.email!.toLowerCase());

        return {
            user: {
                id: firebaseUser.uid,
                name: firebaseUser.displayName || firebaseUser.email || "User",
                role: isSuperAdmin ? 'superadmin' : 'admin', // Super admin or regular admin fallback
                teamId: undefined // No team lock for fallback users
            }
        };
    },

    /**
     * Claim Account (First Time Setup)
     * Links a new Auth Account (Password) to an existing Team Member (Data)
     */
    claimAccount: async (name: string, teamId: string, password: string): Promise<CurrentUser> => {
        // 1. Verify Member Exists & is Unclaimed
        const teams = await DataService.getTeams();
        const team = teams.find(t => t.id === teamId);
        if (!team) throw new Error("Team not found");

        const memberIndex = team.members.findIndex(m => m.name.toLowerCase() === name.toLowerCase().trim());
        if (memberIndex === -1) throw new Error("Name not found in this team. Please contact your admin.");

        const member = team.members[memberIndex];
        if (member.email) throw new Error("This account is already claimed. Please login instead.");

        // 2. Generate Email
        // Use a consistent format: name.team@... or just a guid?
        // Let's use name + timestamp to ensure uniqueness in Auth, but link via ID in data
        const safeName = name.toLowerCase().replace(/[^a-z0-9]/g, '');
        const authEmail = `${safeName}@sprintcapacity.app`; // Virtual email

        let authUid = '';

        if (isMockMode()) {
            // MOCK: Simulate creation
            await new Promise(r => setTimeout(r, 1000));
            // In mock mode, we just pretend.
            authUid = `mock-claimed-${Date.now()}`;
        } else {
            // REAL: Create Firebase User
            try {
                const userCredential = await createUserWithEmailAndPassword(auth, authEmail, password);
                await updateProfile(userCredential.user, { displayName: name });
                authUid = userCredential.user.uid;
            } catch (error: any) {
                console.error("Claim Error", error);
                if (error.code === 'auth/email-already-in-use') {
                    throw new Error("This name/account is already taken. Try a different variation or contact admin.");
                }
                throw new Error(error.message || "Failed to create account");
            }
        }

        // 3. Link Data (Save Email to Member)
        const updatedMember = { ...member, email: authEmail }; // Link via this virtual email
        const updatedMembers = [...team.members];
        updatedMembers[memberIndex] = updatedMember;

        await DataService.saveTeam({ ...team, members: updatedMembers });

        // 4. Return User
        return {
            id: member.id,
            name: member.name,
            role: member.accessLevel || 'member'
        };
    },

    logout: async () => {
        if (!isMockMode()) {
            await signOut(auth);
        }
    }
};
