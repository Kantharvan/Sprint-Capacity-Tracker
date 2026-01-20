import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getAuth, connectAuthEmulator } from "firebase/auth";

/**
 * Firebase configuration
 * (Copied from Firebase Console → Project Settings → Web App)
 */

// Contact Firebase Console Admin (I532880)to get your app's configuration
const firebaseConfig = {
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Auth
export const auth = getAuth(app);

// SAFE MODE: Connect to emulator if running on localhost
if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
  console.log("🛡️ SAFE MODE: Connecting to Firestore Emulator");
  connectFirestoreEmulator(db, 'localhost', 8080);
}
