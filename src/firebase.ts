import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Substitua com os dados reais que o Firebase te der ao criar o Web App
const firebaseConfig = {
  apiKey: "AIzaSyA_TVgS0v64H8YAC1ag5vZvKwNodlvaQmg",
  authDomain: "sorteio-bc7eb.firebaseapp.com",
  projectId: "sorteio-bc7eb",
  storageBucket: "sorteio-bc7eb.firebasestorage.app",
  messagingSenderId: "1019296161309",
  appId: "1:1019296161309:web:08efacd72cb22e9d6a70f4",
  measurementId: "G-HYHY6CZ9SR"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);