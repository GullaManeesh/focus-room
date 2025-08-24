// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAPZUFmUBSZvemRJpgz_TWZfojEJHb2B_4",
  authDomain: "focus-room-1e3a8.firebaseapp.com",
  projectId: "focus-room-1e3a8",
  storageBucket: "focus-room-1e3a8.firebasestorage.app",
  messagingSenderId: "931291699684",
  appId: "1:931291699684:web:6338f9e297daf0c85c4ff1",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
