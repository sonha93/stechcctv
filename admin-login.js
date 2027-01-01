
// =====================================
// ADMIN LOGIN
// =====================================

const firebaseConfig = {
    apiKey: "AIzaSyDYVcBEYJN1HUCta3XdJAUBe4TGLnmy7y4",
    authDomain: "stech-73b89.firebaseapp.com",
    databaseURL: "https://stech-73b89-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "stech-73b89",
    storageBucket: "stech-73b89.appspot.com",
    messagingSenderId: "873739162979",
    appId: "1:873739162979:web:978f1a4043f025b1cdaf56"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// =====================================
// KIỂM TRA HẠN MẬT KHẨU 3 THÁNG
// =====================================

function isPasswordExpired(lastChanged) {

    if (!lastChanged) return true;

    const lastDate = lastChanged.toDate
        ? lastChanged.toDate()
        : new Date(lastChanged);

    if (isNaN(lastDate.getTime())) return true;

    const expiryDate = new Date(lastDate);
    const day = expiryDate.getDate();

    expiryDate.setDate(1);
    expiryDate.setMonth(expiryDate.getMonth() + 3);

    const lastDay = new Date(
        expiryDate.getFullYear(),
        expiryDate.getMonth() + 1,
        0
    ).getDate();

    expiryDate.setDate(Math.min(day, lastDay));

    return Date.now() >= expiryDate.getTime();
}

// =====================================
// ĐĂNG NHẬP ADMIN
// =====================================

async function loginAdmin() {

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const msg = document.getElementById("msg");

    if (!username || !password) {
        msg.innerText = "Nhập tài khoản và mật khẩu";
        return;
    }

    const email = username + "@admin.com";

    try {

        msg.innerText = "Đang đăng nhập...";

        const credential = await firebase.auth()
            .signInWithEmailAndPassword(email, password);

        const user = credential.user;

        // KIỂM TRA QUYỀN ADMIN
        if (!user.email ||
            !user.email.toLowerCase().endsWith("@admin.com")) {

            await firebase.auth().signOut();

            msg.innerText = "Tài khoản không có quyền quản trị!";
            return;
        }

        // KIỂM TRA THỜI GIAN ĐỔI MẬT KHẨU
        const db = firebase.firestore();

        const profileSnap = await db
            .collection("users")
            .doc(user.uid)
            .get();

        const profileData = profileSnap.exists
            ? profileSnap.data()
            : {};

        const expired = isPasswordExpired(
            profileData.passwordUpdatedAt
        );

        if (expired) {

            // Chuyển đến trang đổi mật khẩu CHUNG
            window.location.replace("change-password.html");

            return;
        }

        // MẬT KHẨU CÒN HẠN
        window.location.replace("admin-orders.html");

    } catch (error) {

        console.error("LỖI ĐĂNG NHẬP:", error);

        msg.innerText =
            "Đăng nhập hoặc kiểm tra mật khẩu thất bại!";

    }
}

// =====================================
// NHẤN ENTER ĐỂ ĐĂNG NHẬP
// =====================================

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

    const adminEmail = prompt(
        "Nhập email Admin để khôi phục mật khẩu:"
    );

    if (!adminEmail || !adminEmail.trim()) {

        msg.style.color = "#f59e0b";
        msg.innerText = "Vui lòng nhập email Admin!";

        return;
    }

    const email = adminEmail.trim();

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

            msg.innerText =
                "Gửi email thất bại! Vui lòng thử lại.";
        }
    }
}
