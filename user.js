
// ==========================
// USER.JS - STECH
// ĐĂNG NHẬP BẰNG SỐ ĐIỆN THOẠI OTP
// ==========================

import {
  auth,
  sendLoginOtp,
  verifyLoginOtp,
  logoutUser,
  onAuthStateChangedListener
} from "./auth.js";

// ==========================
// ELEMENTS
// ==========================

const loginLink = document.getElementById("loginLink");
const logoutLink = document.getElementById("logoutLink");

const authModal = document.getElementById("authModal");

const authPhone = document.getElementById("authPhone");
const authOtp = document.getElementById("authOtp");

const sendOtpBtn = document.getElementById("sendOtpBtn");
const authLoginBtn = document.getElementById("authLoginBtn");

const closeAuth = document.getElementById("closeAuth");
const authMessage = document.getElementById("authMessage");

const userInfoPreview = document.getElementById("userInfoPreview");
const userAvatarPreview = document.getElementById("sidebarUserAvatarPreview");
const userNamePreview = document.getElementById("sidebarUserNamePreview");

// ==========================
// HIỂN THỊ THÔNG BÁO
// ==========================

function showMessage(message, color = "red") {
  authMessage.style.color = color;
  authMessage.innerText = message;
}

// ==========================
// MỞ POPUP
// ==========================

loginLink?.addEventListener("click", event => {
  event.preventDefault();

  authModal.style.display = "flex";
  authOtp.value = "";
  showMessage("");
});

// ==========================
// ĐÓNG POPUP
// ==========================

closeAuth?.addEventListener("click", () => {
  authModal.style.display = "none";
});

// ==========================
// GỬI OTP
// ==========================

sendOtpBtn?.addEventListener("click", async () => {
  const phone = authPhone.value.trim();

  if (!phone) {
    showMessage("Vui lòng nhập số điện thoại!");
    return;
  }

  sendOtpBtn.disabled = true;
  sendOtpBtn.innerText = "Đang gửi OTP...";

  try {
    await sendLoginOtp(phone);

    showMessage(
      "Đã gửi mã OTP. Vui lòng kiểm tra điện thoại!",
      "green"
    );

    authOtp.focus();

  } catch (error) {
    console.error(error);

    showMessage(
      error.message || "Không gửi được OTP!"
    );

  } finally {
    sendOtpBtn.disabled = false;
    sendOtpBtn.innerText = "Gửi mã OTP";
  }
});

// ==========================
// XÁC NHẬN OTP
// ==========================

authLoginBtn?.addEventListener("click", async () => {
  const code = authOtp.value.trim();

  if (!code) {
    showMessage("Vui lòng nhập mã OTP!");
    return;
  }

  if (!/^\d{6}$/.test(code)) {
    showMessage("Mã OTP phải gồm 6 chữ số!");
    return;
  }

  authLoginBtn.disabled = true;
  authLoginBtn.innerText = "Đang xác minh...";

  try {
    const user = await verifyLoginOtp(code);

    console.log("Đăng nhập thành công:", user.uid);

    showMessage("Đăng nhập thành công!", "green");

    authModal.style.display = "none";

    authPhone.value = "";
    authOtp.value = "";

  } catch (error) {
    console.error(error);

    showMessage(
      error.message || "Mã OTP không chính xác hoặc đã hết hạn!"
    );

  } finally {
    authLoginBtn.disabled = false;
    authLoginBtn.innerText = "Xác nhận đăng nhập";
  }
});

// ==========================
// ĐĂNG XUẤT
// ==========================

logoutLink?.addEventListener("click", async event => {
  event.preventDefault();

  try {
    await logoutUser();
  } catch (error) {
    console.error("Lỗi đăng xuất:", error);
  }
});

// ==========================
// THEO DÕI TRẠNG THÁI USER
// ==========================

onAuthStateChangedListener(user => {
  if (user) {
    loginLink.style.display = "none";
    logoutLink.style.display = "block";

    userInfoPreview.style.display = "block";

    userAvatarPreview.src =
      user.photoURL || "https://via.placeholder.com/40";

    userNamePreview.innerText =
      user.displayName ||
      user.phoneNumber ||
      user.email ||
      "Người dùng";

  } else {
    loginLink.style.display = "block";
    logoutLink.style.display = "none";
    userInfoPreview.style.display = "none";
  }
});
