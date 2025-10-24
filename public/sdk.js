// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-analytics.js";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
  apiKey: "AIzaSyCDdtBJnt1FlydIlcAuR6q8XAvYaNBN7J0",
  authDomain: "speed-servic.firebaseapp.com",
  projectId: "speed-servic",
  storageBucket: "speed-servic.firebasestorage.app",
  messagingSenderId: "799399870299",
  appId: "1:799399870299:web:3b095b5fbe696ef2f1a47e",
  measurementId: "G-4SGWSNNDHC"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);