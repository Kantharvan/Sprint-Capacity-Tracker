import { Sprint, Team, CapacityEntry } from "../types";
import { db } from "./firebase";
import {
  collection,
  getDocs,
  setDoc,
  doc,
  deleteDoc,
  query,
  where,
} from "firebase/firestore";

export const DataService = {
  getTeams: async (): Promise<Team[]> => {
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
    try {
      await setDoc(doc(db, "teams", team.id), team);
    } catch (error) {
      console.error("Error saving team:", error);
      throw error;
    }
  },

  deleteTeam: async (id: string) => {
    try {
      await deleteDoc(doc(db, "teams", id));
    } catch (error) {
      console.error("Error deleting team:", error);
      throw error;
    }
  },

  getSprints: async (teamId: string): Promise<Sprint[]> => {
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
    try {
      await deleteDoc(doc(db, "sprints", id));
    } catch (error) {
      console.error("Error deleting sprint:", error);
      throw error;
    }
  },

  getCapacityEntries: async (sprintId: string): Promise<CapacityEntry[]> => {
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
    try {
      await setDoc(doc(db, "capacityEntries", entry.id), entry);
    } catch (error) {
      console.error("Error upserting capacity entry:", error);
      throw error;
    }
  },
};