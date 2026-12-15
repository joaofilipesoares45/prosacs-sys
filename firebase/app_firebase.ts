// Import the functions you need from the SDKs you need
/// <reference types="vite/client" />
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"
import { getAnalytics } from "firebase/analytics";

export const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "prosacs-sys-db.firebaseapp.com",
  projectId: "prosacs-sys-db",
  storageBucket: "prosacs-sys-db.firebasestorage.app",
  messagingSenderId: "279938170269",
  appId: "1:279938170269:web:5ccc6ddb491570491d0374",
  measurementId: "G-PVZB3GZ8WC"
});

export const firestore = getFirestore(app);
export const storage = getStorage(app)
export const analytics = getAnalytics(app);