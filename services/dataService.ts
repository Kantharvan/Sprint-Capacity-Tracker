import { Sprint, Team, CapacityEntry } from "../types";
import { db } from "./firebase";
import { MockDataService } from "./MockDataService";
import {
  collection,
  getDocs,
  setDoc,
  doc,
  deleteDoc,
  query,
  where,
} from "firebase/firestore";

// Helper to determine mode
const isMockMode = () => location.hostname === "localhost" || location.hostname === "127.0.0.1";

// Log mode once
if (isMockMode()) {
  console.log("🛡️ USING IN-MEMORY MOCK DATABASE (Safe Mode protection active)");
}

export const DataService = {
  getTeams: async (): Promise<Team[]> => {
    if (isMockMode()) return MockDataService.getTeams();
    try {
      const snap = await getDocs(collection(db, "teams"));
      // CRITICAL FIX: Explicitly map d.id to the object to ensure it exists
      return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Team);
    } catch (error) {
      console.error("Error getting teams:", error);
      return [];
    }
  },

  saveTeam: async (team: Team) => {
    if (isMockMode()) return MockDataService.saveTeam(team);
    try {
      await setDoc(doc(db, "teams", team.id), team);
    } catch (error) {
      console.error("Error saving team:", error);
      throw error;
    }
  },

  deleteTeam: async (id: string) => {
    if (isMockMode()) return MockDataService.deleteTeam(id);
    try {
      await deleteDoc(doc(db, "teams", id));
    } catch (error) {
      console.error("Error deleting team:", error);
      throw error;
    }
  },

  getSprints: async (teamId: string): Promise<Sprint[]> => {
    if (isMockMode()) return MockDataService.getSprints(teamId);
    try {
      const q = query(collection(db, "sprints"), where("teamId", "==", teamId));
      const snap = await getDocs(q);
      // CRITICAL FIX: Explicitly map d.id
      return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Sprint);
    } catch (error) {
      console.error("Error getting sprints:", error);
      return [];
    }
  },

  saveSprint: async (s: Sprint) => {
    if (isMockMode()) return MockDataService.saveSprint(s);
    try {
      // Ensure no undefined values are passed
      const cleanSprint = JSON.parse(JSON.stringify(s));
      await setDoc(doc(db, "sprints", s.id), cleanSprint);
    } catch (error) {
      console.error("Error saving sprint:", error);
      throw error;
    }
  },

  deleteSprint: async (id: string) => {
    if (isMockMode()) return MockDataService.deleteSprint(id);
    try {
      await deleteDoc(doc(db, "sprints", id));
    } catch (error) {
      console.error("Error deleting sprint:", error);
      throw error;
    }
  },

  getCapacityEntries: async (sprintId: string): Promise<CapacityEntry[]> => {
    if (isMockMode()) return MockDataService.getCapacityEntries(sprintId);
    try {
      const q = query(
        collection(db, "capacityEntries"),
        where("sprintId", "==", sprintId)
      );
      const snap = await getDocs(q);
      // CRITICAL FIX: Explicitly map d.id
      return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as CapacityEntry);
    } catch (error) {
      console.error("Error getting capacity entries:", error);
      return [];
    }
  },

  upsertCapacityEntry: async (entry: CapacityEntry) => {
    if (isMockMode()) return MockDataService.upsertCapacityEntry(entry);
    try {
      await setDoc(doc(db, "capacityEntries", entry.id), entry);
    } catch (error) {
      console.error("Error upserting capacity entry:", error);
      throw error;
    }
  },
};