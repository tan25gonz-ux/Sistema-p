// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDGCjpFS1spdyQcFzIjd-8S9GGkOe5fuX8",
  authDomain: "prestamos-18dd8.firebaseapp.com",
  projectId: "prestamos-18dd8",
  storageBucket: "prestamos-18dd8.appspot.com",
  messagingSenderId: "921713515466",
  appId: "1:921713515466:web:76f5719a9f208311570d33",
  measurementId: "G-6WBW0C556Q"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
