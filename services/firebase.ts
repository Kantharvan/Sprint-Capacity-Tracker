import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getAuth, connectAuthEmulator } from "firebase/auth";

/**
 * Firebase configuration
 * (Copied from Firebase Console → Project Settings → Web App)
 */
const firebaseConfig = {
  apiKey: "AIzaSyAWV6pRZi5JMd4ZQjCuxilKZp9nmNz9gF4",
  authDomain: "sprint-capacity-23802.firebaseapp.com",
  projectId: "sprint-capacity-23802",
  storageBucket: "sprint-capacity-23802.firebasestorage.app",
  messagingSenderId: "469176707346",
  appId: "1:469176707346:web:81e27513d862947fa52bcb",
  measurementId: "G-39GE4D4RXG"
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
