import { initializeApp } from
  "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import { getFirestore } from
  "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import { getAuth } from
  "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";


const firebaseConfig = {

  apiKey: "AIzaSyAhAFvv6SdLy_2DEJy6JTca1Sk18xnfODY",

  authDomain: "wadao-b0ccd.firebaseapp.com",

  projectId: "wadao-b0ccd",

  storageBucket: "wadao-b0ccd.firebasestorage.app",

  messagingSenderId: "967372985379",

  appId: "1:967372985379:web:6f02a0e885ff660c870d96",

  measurementId: "G-X1E0S7PKS7"

};


const app =
  initializeApp(firebaseConfig);


export const db =
  getFirestore(app);


export const auth =
  getAuth(app);


// 你的管理員 UID
export const ADMIN_UID =
  "jESH6x8jI2WDE3eCBYd83gHqyrG2";


// Cloudinary 等等再填
export const CLOUDINARY_CLOUD_NAME =
  "等等再填";

export const CLOUDINARY_UPLOAD_PRESET =
  "等等再填";


// 目前只有一個商品
export const PRODUCT_ID =
  "product001";