// admin-login.js

const firebaseConfig = {
  apiKey: "AIzaSyDYVcBEYJN1HUCta3XdJAUBe4TGLnmy7y4",
  authDomain: "stech-73b89.firebaseapp.com",
  databaseURL: "https://stech-73b89-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "stech-73b89",
  storageBucket: "stech-73b89.appspot.com",
  messagingSenderId: "873739162979",
  appId: "1:873739162979:web:978f1a4043f025b1cdaf56"
};

firebase.initializeApp(firebaseConfig);


function loginAdmin() {

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const msg = document.getElementById("msg");

    if (!username || !password) {
        msg.innerText = "Nhập tài khoản và mật khẩu";
        return;
    }

    const email = username + "@admin.com";

    firebase.auth()
        .signInWithEmailAndPassword(email, password)
        .then((credential) => {

            const user = credential.user;

            // Chỉ chấp nhận tài khoản quản trị
            if (!user.email ||
                !user.email.toLowerCase().endsWith("@admin.com")) {

                return firebase.auth().signOut().then(() => {
                    msg.innerText = "Tài khoản không có quyền quản trị!";
                });
            }

            window.location.replace("admin-orders.html");

        })
        .catch((error) => {
            console.error(error);
            msg.innerText = "Sai tài khoản hoặc mật khẩu";
        });
}

document.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        loginAdmin();
    }
});
// =====================================
// QUÊN MẬT KHẨU ADMIN
// =====================================

async function forgotAdminPassword(event) {

    event.preventDefault();

    const msg = document.getElementById("msg");

    // Yêu cầu nhập email
    const adminEmail = prompt("Nhập email Admin để khôi phục mật khẩu:");

    // Không nhập hoặc bấm Hủy
    if (!adminEmail || !adminEmail.trim()) {

        msg.style.color = "#f59e0b";
        msg.innerText = "Vui lòng nhập email Admin!";

        return;
    }

    const email = adminEmail.trim();

    // Kiểm tra định dạng email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {

        msg.style.color = "#ef4444";
        msg.innerText = "Email không đúng định dạng!";

        return;
    }

    try {

        msg.style.color = "#38bdf8";
        msg.innerText = "Đang gửi email khôi phục...";

        await firebase.auth().sendPasswordResetEmail(email);

        msg.style.color = "#22c55e";
        msg.innerText =
            "Đã gửi email khôi phục mật khẩu! Vui lòng kiểm tra hộp thư.";

    } catch (error) {

        console.error("LỖI KHÔI PHỤC:", error);

        msg.style.color = "#ef4444";

        if (error.code === "auth/user-not-found") {

            msg.innerText = "Không tìm thấy tài khoản Admin!";

        } else if (error.code === "auth/invalid-email") {

            msg.innerText = "Email không hợp lệ!";

        } else if (error.code === "auth/too-many-requests") {

            msg.innerText = "Thao tác quá nhiều lần!";

        } else {

            msg.innerText = "Gửi email thất bại! Vui lòng thử lại.";
        }
    }
}
