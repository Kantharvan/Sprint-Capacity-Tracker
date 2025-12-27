import { Team, Sprint, CapacityEntry } from "../types";

// In-memory storage setup (persists to localStorage for better DX)
const STORAGE_KEY = 'sprint_capacity_mock_db';

interface MockDB {
    teams: Team[];
    sprints: Sprint[];
    capacityEntries: CapacityEntry[];
}

const loadDB = (): MockDB => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : { teams: [], sprints: [], capacityEntries: [] };
};

const saveDB = (db: MockDB) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

// Initial Seed Data (if empty)
const seedIfEmpty = () => {
    const db = loadDB();
    if (db.teams.length === 0) {
        db.teams = [{
            id: 'mock-team-1',
            name: 'Mock Team Alpha',
            members: [
                { id: 'm1', name: 'Alice Dev', role: 'Developer', accessLevel: 'member', email: 'alice@sprintcapacity.app' },
                { id: 'm2', name: 'Bob Lead', role: 'Tech Lead', accessLevel: 'admin' },
                { id: 'm3', name: 'Charlie New', role: 'Developer', accessLevel: 'member' } // Unclaimed User
            ]
        }];
        saveDB(db);
    }
}

// Helper to simulate network delay
const delay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));

export const MockDataService = {
    init: () => {
        seedIfEmpty();
        console.log("🛡️ MOCK DB INITIALIZED");
    },

    getTeams: async (): Promise<Team[]> => {
        await delay();
        seedIfEmpty(); // Ensure data exists
        return loadDB().teams;
    },

    saveTeam: async (team: Team) => {
        await delay();
        const db = loadDB();
        const idx = db.teams.findIndex(t => t.id === team.id);
        if (idx >= 0) db.teams[idx] = team;
        else db.teams.push(team);
        saveDB(db);
    },

    deleteTeam: async (id: string) => {
        await delay();
        const db = loadDB();
        db.teams = db.teams.filter(t => t.id !== id);
        saveDB(db);
    },

    getSprints: async (teamId: string): Promise<Sprint[]> => {
        await delay();
        return loadDB().sprints.filter(s => s.teamId === teamId);
    },

    saveSprint: async (s: Sprint) => {
        await delay();
        const db = loadDB();
        const idx = db.sprints.findIndex(x => x.id === s.id);
        if (idx >= 0) db.sprints[idx] = s;
        else db.sprints.push(s);
        saveDB(db);
    },

    deleteSprint: async (id: string) => {
        await delay();
        const db = loadDB();
        db.sprints = db.sprints.filter(s => s.id !== id);
        saveDB(db);
    },

    getCapacityEntries: async (sprintId: string): Promise<CapacityEntry[]> => {
        await delay();
        return loadDB().capacityEntries.filter(e => e.sprintId === sprintId);
    },

    upsertCapacityEntry: async (entry: CapacityEntry) => {
        await delay(); // shorter delay for entry updates
        const db = loadDB();
        const idx = db.capacityEntries.findIndex(e => e.id === entry.id);
        if (idx >= 0) db.capacityEntries[idx] = entry;
        else db.capacityEntries.push(entry);
        saveDB(db);
    },

    // Special helper to trigger restoration from the backup file
    restoreFromBackup: async (backupData: any) => {
        const db: MockDB = {
            teams: backupData.data.teams,
            sprints: backupData.data.sprints,
            capacityEntries: backupData.data.capacityEntries
        };
        saveDB(db);
        console.log("✅ Mock DB Restored from Backup");
    }
};
