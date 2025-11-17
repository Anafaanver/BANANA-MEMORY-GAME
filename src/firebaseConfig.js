// src/firebaseConfig.js
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDLOumRv9rxS1kfel44hYv2uKCCFehrraE",
  authDomain: "banana-memory-game.firebaseapp.com",
  projectId: "banana-memory-game",
  storageBucket: "banana-memory-game.firebasestorage.app",
  messagingSenderId: "999471718183",
  appId: "1:999471718183:web:b25d85547d489eee351302"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Provider for Google Sign-In
export const googleProvider = new GoogleAuthProvider();

// Ensure local persistence (keeps session across reloads)
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn("Failed to set persistence:", err);
});
