import { collection, doc, setDoc } from "firebase/firestore";
import { db } from "./firebase";

export async function saveSprint(sprint: {
  id: string;
  name: string;
  teamId: string;
  startDate: string;
  endDate: string;
  hoursPerDay: number;
  ceremonyDays: number;
}) {
  if (!db) {
    throw new Error("Firestore not initialized");
  }

  const sprintRef = doc(collection(db, "sprints"), sprint.id);
  await setDoc(sprintRef, sprint, { merge: true });
}
