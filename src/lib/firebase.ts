import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBVODC5_ebIxnQibEbZQ6i2cl-Ylj0mgwo",
  authDomain: "para-daris.firebaseapp.com",
  projectId: "para-daris",
  storageBucket: "para-daris.firebasestorage.app",
  messagingSenderId: "170533921616",
  appId: "1:170533921616:web:b6b45c642e1386e27f4255",
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
