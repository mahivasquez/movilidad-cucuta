// Firebase Core
import { initializeApp } from "firebase/app";

// Firestore
import { getFirestore } from "firebase/firestore";

// Auth con persistencia en React Native
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

// Firebase Storage
import { getStorage } from "firebase/storage";

// 🚨 credenciales de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCHWFiWmXSi5PPJai5li7XqCch924al-nI",
  authDomain: "movilidad-cucuta.firebaseapp.com",
  projectId: "movilidad-cucuta",
  storageBucket: "movilidad-cucuta.firebasestorage.app",
  messagingSenderId: "957551707159",
  appId: "1:957551707159:web:34e38325fa07f2c6dd4852"
};

// ✅ Inicializar Firebase
const app = initializeApp(firebaseConfig);

// 🔐 Inicializar Auth con persistencia nativa
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

// 🔥 Inicializar Firestore
const db = getFirestore(app);

// 📦 Inicializar Storage
const storage = getStorage(app);

// 📤 Exportar todo lo necesario
export { app, auth, db, storage };

