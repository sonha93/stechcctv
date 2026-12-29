
// ==========================
// FIREBASE AUTH - STECH
// ==========================

import {
  initializeApp,
  getApps,
  getApp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getDatabase
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  linkWithPhoneNumber
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// ==========================
// FIREBASE CONFIG
// ==========================

const firebaseConfig = {
  apiKey: "AIzaSyDYVcBEYJN1HUCta3XdJAUBe4TGLnmy7y",
  authDomain: "stech-73b89.firebaseapp.com",
  projectId: "stech-73b89",
  storageBucket: "stech-73b89.firebasestorage.app",
  messagingSenderId: "873739162979",
  appId: "1:873739162979:web:978f1a4043f025b1cdaf56"
};

// ==========================
// INIT FIREBASE DUY NHẤT
// ==========================

export const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const rtdb = getDatabase(
  app,
  "https://stech-73b89-default-rtdb.asia-southeast1.firebasedatabase.app"
);

// ==========================
// EMAIL AUTH CŨ
// GIỮ LẠI ĐỂ KHÔNG MẤT TÀI KHOẢN
// ==========================

export const registerUser = async (email, password) => {
  const result = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  return result.user;
};

export const loginUser = async (email, password) => {
  const result = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  return result.user;
};

export const logoutUser = async () => {
  await signOut(auth);
};

export const onAuthStateChangedListener = callback => {
  return onAuthStateChanged(auth, callback);
};

// ==========================
// CHUẨN HÓA SỐ ĐIỆN THOẠI
// ==========================

export function normalizePhone(phone) {
  let value = String(phone || "").replace(/\s+/g, "");

  if (value.startsWith("0")) {
    value = "+84" + value.substring(1);
  }

  if (/^84\d{9}$/.test(value)) {
    value = "+" + value;
  }

  if (!/^\+84(3|5|7|8|9)\d{8}$/.test(value)) {
    throw new Error("Số điện thoại Việt Nam không hợp lệ!");
  }

  return value;
}

// ==========================
// RECAPTCHA
// ==========================

let recaptchaVerifier = null;

function getRecaptcha() {
  if (recaptchaVerifier) {
    return recaptchaVerifier;
  }

  const container = document.getElementById("recaptcha-container");

  if (!container) {
    throw new Error("Không tìm thấy vùng reCAPTCHA!");
  }

  recaptchaVerifier = new RecaptchaVerifier(
    auth,
    container,
    {
      size: "invisible",

      callback: () => {
        console.log("reCAPTCHA xác minh thành công");
      },

      "expired-callback": () => {
        recaptchaVerifier = null;
      }
    }
  );

  return recaptchaVerifier;
}

// ==========================
// GỬI OTP ĐĂNG NHẬP
// ==========================

let loginConfirmation = null;

export async function sendLoginOtp(phone) {
  const formattedPhone = normalizePhone(phone);

  const verifier = getRecaptcha();

  loginConfirmation = await signInWithPhoneNumber(
    auth,
    formattedPhone,
    verifier
  );

  return true;
}

// ==========================
// XÁC NHẬN OTP ĐĂNG NHẬP
// ==========================

export async function verifyLoginOtp(code) {
  if (!loginConfirmation) {
    throw new Error("Bạn chưa yêu cầu gửi mã OTP!");
  }

  const result = await loginConfirmation.confirm(
    String(code).trim()
  );

  loginConfirmation = null;

  return result.user;
}

// ==========================
// LIÊN KẾT SĐT VỚI UID GMAIL CŨ
// PHẢI ĐĂNG NHẬP TÀI KHOẢN CŨ TRƯỚC
// ==========================

let linkConfirmation = null;

export async function sendPhoneLinkOtp(phone) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error(
      "Bạn phải đăng nhập tài khoản cũ trước khi liên kết số điện thoại!"
    );
  }

  const formattedPhone = normalizePhone(phone);
  const verifier = getRecaptcha();

  linkConfirmation = await linkWithPhoneNumber(
    user,
    formattedPhone,
    verifier
  );

  return true;
}

// ==========================
// XÁC NHẬN VÀ LIÊN KẾT SĐT
// ==========================

export async function verifyPhoneLinkOtp(code) {
  if (!linkConfirmation) {
    throw new Error("Bạn chưa yêu cầu mã OTP liên kết!");
  }

  const result = await linkConfirmation.confirm(
    String(code).trim()
  );

  linkConfirmation = null;

  return result.user;
}
