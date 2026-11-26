// src/db.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAq0Pv8rhcv7fJY7fTqSQj2CaGTv1NKBfs',
  authDomain: 'book-management-system-e7acc.firebaseapp.com',
  projectId: 'book-management-system-e7acc',
  storageBucket: 'book-management-system-e7acc.firebasestorage.app',
  messagingSenderId: '1685386589',
  appId: '1:1685386589:web:3ad94742240c3f6774e4b4',
  measurementId: 'G-8W52QBW5MZ',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
