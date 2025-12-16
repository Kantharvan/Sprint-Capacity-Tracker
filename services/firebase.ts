import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

/**
 * Firebase configuration
 * (Copied from Firebase Console → Project Settings → Web App)
 */
const firebaseConfig = {
  apiKey: "AIzaSyAWQ6RZ5JMd4ZQjCuxiKZp9mnNzgF4",
  authDomain: "sprint-capacity-23802.firebaseapp.com",
  projectId: "sprint-capacity-23802",
  storageBucket: "sprint-capacity-23802.appspot.com",
  messagingSenderId: "469176707346",
  appId: "1:469176707346:web:81e27513d862947fa52bcb",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);
