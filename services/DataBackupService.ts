import { collection, getDocs, doc, setDoc, writeBatch } from "firebase/firestore";
import { db } from "./firebase";
import { Team, Sprint, CapacityEntry } from "../types";

export interface FullBackup {
  metadata: {
    timestamp: string;
    version: string;
    source: string;
  };
  data: {
    teams: Team[];
    sprints: Sprint[];
    capacityEntries: CapacityEntry[];
  };
}

export const DataBackupService = {
  /**
   * Fetches all data from Firestore and bundles it into a backup object
   */
  exportAllData: async (): Promise<FullBackup> => {
    try {
      // 1. Fetch Teams
      const teamsSnap = await getDocs(collection(db, "teams"));
      const teams = teamsSnap.docs.map(
        (d) => ({ ...d.data(), id: d.id } as Team)
      );

      // 2. Fetch Sprints
      const sprintsSnap = await getDocs(collection(db, "sprints"));
      const sprints = sprintsSnap.docs.map(
        (d) => ({ ...d.data(), id: d.id } as Sprint)
      );

      // 3. Fetch Capacity Entries
      const entriesSnap = await getDocs(collection(db, "capacityEntries"));
      const capacityEntries = entriesSnap.docs.map(
        (d) => ({ ...d.data(), id: d.id } as CapacityEntry)
      );

      return {
        metadata: {
          timestamp: new Date().toISOString(),
          version: "1.0",
          source: "sprint-capacity-tracker",
        },
        data: {
          teams,
          sprints,
          capacityEntries,
        },
      };
    } catch (error) {
      console.error("Backup failed:", error);
      throw new Error("Failed to export data");
    }
  },

  /**
   * Restores data from a backup object.
   * CAUTION: This will overwrite existing IDs if they match.
   */
  importData: async (backup: FullBackup) => {
    const batch = writeBatch(db);
    let operationCount = 0;
    const MAX_BATCH_SIZE = 450; // Firestore limit is 500

    const commitBatchIfFull = async () => {
      if (operationCount >= MAX_BATCH_SIZE) {
        await batch.commit();
        operationCount = 0;
      }
    };

    try {
      // Restore Teams
      for (const team of backup.data.teams) {
        const ref = doc(db, "teams", team.id);
        batch.set(ref, team);
        operationCount++;
        await commitBatchIfFull();
      }

      // Restore Sprints
      for (const sprint of backup.data.sprints) {
        const ref = doc(db, "sprints", sprint.id);
        batch.set(ref, sprint);
        operationCount++;
        await commitBatchIfFull();
      }

      // Restore Capacity Entries
      for (const entry of backup.data.capacityEntries) {
        const ref = doc(db, "capacityEntries", entry.id);
        batch.set(ref, entry);
        operationCount++;
        await commitBatchIfFull();
      }

      // Commit remaining
      if (operationCount > 0) {
        await batch.commit();
      }
    } catch (error) {
      console.error("Restore failed:", error);
      throw new Error("Failed to import data");
    }
  },
};
