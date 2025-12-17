// Import Firebase SDK
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your Firebase config from console
const firebaseConfig = {
  apiKey: "AIzaSyCHWFiWmXSi5PPJai5li7XqCch924al-nI",
  authDomain: "movilidad-cucuta.firebaseapp.com",
  projectId: "movilidad-cucuta",
  storageBucket: "movilidad-cucuta.firebasestorage.app",
  messagingSenderId: "957551707159",
  appId: "1:957551707159:web:34e38325fa07f2c6dd4852"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Services
export const auth = getAuth(app);
export const db = getFirestore(app);
