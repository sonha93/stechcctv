// ============================
// PROFILE PAGE
// ============================
import { auth, db } from "./firebase-init.js";
export function loadProfilePage() {

  document.getElementById("profileSection").innerHTML  = `

    <div class="profile-page">

        <div class="profile-card">

            <div class="profile-header">

                <div class="profile-avatar">
                    <img id="profileAvatar"
                        src="https://ui-avatars.com/api/?name=User&background=0ea5e9&color=fff&size=200">
                </div>

                <div class="profile-user-info">
                    <h2 id="profileTitle">Đang tải...</h2>
                   <span id="profilePositionBadge">
    Đang tải...
</span>

<div id="profileEmployeeCode">
    Mã nhân viên: Đang tải...
</div>
                </div>

            </div>

            <div class="profile-grid">

                <div class="profile-group">
                    <label>Họ và tên</label>
                    <input type="text" id="profileName">
                </div>

                <div class="profile-group">
                    <label>Email</label>
                    <input type="email" id="profileEmail" disabled>
                </div>

                <div class="profile-group">
                    <label>Số điện thoại</label>
                    <input type="text" id="profilePhone">
                </div>

                <div class="profile-group">
                    <label>Ngày sinh</label>
                  <input type="date" id="profileBirthday" disabled
    style="background:#f1f5f9;cursor:not-allowed;">
                </div>

                <div class="profile-group">
    <label>Giới tính</label>

    <div class="gender-options" id="genderOptions">
        <label class="gender-option">
            <input type="radio" name="profileGender" value="Nam">
            <span>Nam</span>
        </label>

        <label class="gender-option">
            <input type="radio" name="profileGender" value="Nữ">
            <span>Nữ</span>
        </label>
    </div>

    <div id="profileGenderDisplay" style="display:none;"></div>
</div>

                <div class="profile-group">
                    <label>Ngày vào làm</label>
                    <input type="date" id="profileJoinDate" disabled>
                </div>

            </div>

            <div class="profile-actions">
                <button id="saveProfileBtn">
                    💾 Cập nhật thông tin
                </button>
            </div>

        </div>

    </div>
    `;

    injectProfileCSS();

    initProfilePage();
}

// ============================
// LOAD DATA
// ============================

async function initProfilePage() {
    const user = auth.currentUser;

    if (!user) return;

    try {
        // Lấy thông tin nhân viên từ Realtime Database
        const staffSnap = await firebase
            .database()
            .ref(user.uid)
            .once("value");

        const staffData = staffSnap.val() || {};

        // Lấy thông tin hồ sơ thành viên từ Firestore
        const profileSnap = await db
            .collection("users")
            .doc(user.uid)
            .get();

        const profileData = profileSnap.exists
            ? profileSnap.data()
            : {};

        const name = profileData.name || staffData.name || "";

        document.getElementById("profileTitle").textContent =
            name || "Chưa cập nhật";

     const position =
    staffData.position ||
    staffData.display?.match(/\(([^)]+)\)\s*$/)?.[1] ||
    "Nhân viên";

document.getElementById("profilePositionBadge").textContent =
    `Chức vụ: ${position}`;

// ============================
// TỰ ĐỘNG CẤP VÀ HIỂN THỊ MÃ NV
// ============================

let employeeCode =
    staffData.employeeCode ||
    staffData.employee_code ||
    "";

if (!employeeCode) {

    const counterRef = firebase.database().ref("employeeCounter");

    const result = await counterRef.transaction(current => {
        return Number(current || 100000) + 1;
    });

    if (!result.committed) {
        throw new Error("Không thể cấp mã nhân viên!");
    }

    employeeCode = String(result.snapshot.val()).padStart(6, "0");

    await firebase.database().ref(user.uid).update({
        employeeCode: employeeCode
    });
}

document.getElementById("profileEmployeeCode").textContent =
    `Mã nhân viên: ${employeeCode}`;
        document.getElementById("profileName").value = name;

        document.getElementById("profileEmail").value =
            user.email || "";

        // LẤY SỐ ĐIỆN THOẠI TỪ TRANG HỒ SƠ THÀNH VIÊN
        document.getElementById("profilePhone").value =
            profileData.phone || "";

        // LẤY NGÀY SINH TỪ TRANG HỒ SƠ THÀNH VIÊN
        document.getElementById("profileBirthday").value =
            profileData.birthday || "";

// Lấy giới tính đã lưu từ Firestore
const savedGender = profileData.gender || "";
if (savedGender) {
    document.getElementById("genderOptions").style.display = "none";

    const genderDisplay = document.getElementById("profileGenderDisplay");

    genderDisplay.textContent = savedGender;
    genderDisplay.style.display = "inline-block";
    genderDisplay.style.padding = "12px 16px";
    genderDisplay.style.background = "#e0f2fe";
    genderDisplay.style.color = "#0284c7";
    genderDisplay.style.borderRadius = "12px";
    genderDisplay.style.fontWeight = "600";
}
document.querySelectorAll('input[name="profileGender"]').forEach(input => {
    input.checked = input.value === savedGender;
});

        const creationTime = user.metadata?.creationTime;

document.getElementById("profileJoinDate").value =
  creationTime
    ? new Date(creationTime).toISOString().slice(0, 10)
    : "";

        // LẤY AVATAR ĐÃ UPLOAD TỪ TRANG THÔNG TIN CÁ NHÂN
const profileAvatar = document.getElementById("profileAvatar");

profileAvatar.src = profileData.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=0ea5e9&color=fff&size=200`;

// Nếu ảnh lỗi thì dùng avatar mặc định
profileAvatar.onerror = function() {
    this.onerror = null;
    this.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=0ea5e9&color=fff&size=200`;
};

        document.getElementById("saveProfileBtn")
            .addEventListener("click", saveProfile);

    } catch (error) {
        console.error("Lỗi tải hồ sơ:", error);
        alert("Không tải được thông tin cá nhân!");
    }
}
// ============================
// SAVE
// ============================

// ============================
// SAVE
// ============================

async function saveProfile() {
    const user = auth.currentUser;

    if (!user) {
        alert("Vui lòng đăng nhập lại!");
        return;
    }

    const name = document.getElementById("profileName").value.trim();

    const phone = document.getElementById("profilePhone").value.trim();

    // Không cho phép thay đổi ngày sinh
    document.getElementById("profileBirthday").disabled = true;

    // Lấy giới tính được chọn
    const genderInput = document.querySelector(
        'input[name="profileGender"]:checked'
    );

    const gender = genderInput ? genderInput.value : "";

    if (!phone) {
        alert("Vui lòng nhập số điện thoại!");
        return;
    }

    if (!gender) {
        alert("Vui lòng chọn giới tính Nam hoặc Nữ!");
        return;
    }

    try {
        // Cập nhật thông tin Firestore
        await db
            .collection("users")
            .doc(user.uid)
            .set({
                name,
                phone,
                gender
            }, { merge: true });

        // Cập nhật tên nhân viên trong Realtime Database
        await firebase
            .database()
            .ref(user.uid)
            .update({
                name
            });

    // Cập nhật tên phía trên
document.getElementById("profileTitle").textContent =
    name || "Chưa cập nhật";

// Ẩn lựa chọn Nam/Nữ sau khi lưu
document.getElementById("genderOptions").style.display = "none";

// Chỉ hiển thị giới tính đã chọn
const genderDisplay = document.getElementById("profileGenderDisplay");

genderDisplay.textContent = gender;
genderDisplay.style.display = "inline-block";
genderDisplay.style.padding = "12px 16px";
genderDisplay.style.background = "#e0f2fe";
genderDisplay.style.color = "#0284c7";
genderDisplay.style.borderRadius = "12px";
genderDisplay.style.fontWeight = "600";

alert("Đã cập nhật thông tin thành công!");
    } catch (error) {
        console.error("Lỗi cập nhật:", error);
        alert("Cập nhật thất bại: " + error.message);
    }
}
// ============================
// CSS
// ============================

function injectProfileCSS() {

    if (document.getElementById("profileStyle")) return;

    const style = document.createElement("style");

    style.id = "profileStyle";

    style.textContent = `

    .profile-page{
        padding:20px;
    }

    .profile-card{
        background:#fff;
        border-radius:20px;
        padding:30px;
        box-shadow:0 2px 10px rgba(0,0,0,.08);
    }

    .profile-header{
        display:flex;
        gap:25px;
        align-items:center;
        margin-bottom:30px;
        flex-wrap:wrap;
    }

    .profile-avatar img{
        width:120px;
        height:120px;
        border-radius:50%;
        object-fit:cover;
        border:4px solid #0ea5e9;
    }

    .profile-user-info h2{
        margin:0;
        font-size:28px;
    }

    .profile-user-info span{
        display:inline-block;
        margin-top:10px;
        background:#e0f2fe;
        color:#0284c7;
        padding:8px 16px;
        border-radius:999px;
        font-weight:600;
    }
/* MÃ NHÂN VIÊN */

#profileEmployeeCode{
    margin-top:10px;
    font-size:14px;
    font-weight:700;
    color:#475569;
    letter-spacing:1px;
    background:#f1f5f9;
    border:1px solid #e2e8f0;
    padding:9px 14px;
    border-radius:10px;
    width:fit-content;
}
    .profile-grid{
        display:grid;
        grid-template-columns:
        repeat(auto-fit,minmax(280px,1fr));
        gap:20px;
    }

    .profile-group{
        display:flex;
        flex-direction:column;
    }

    .profile-group > label{
        font-weight:600;
        margin-bottom:8px;
    }

    .profile-group input{
        height:48px;
        border:1px solid #ddd;
        border-radius:12px;
        padding:0 14px;
        font-size:15px;
        box-sizing:border-box;
    }

    .profile-group input:focus{
        outline:none;
        border-color:#06b6d4;
    }

    /* GIỚI TÍNH */

    .gender-options{
        display:flex;
        align-items:center;
        gap:25px;
        height:48px;
        padding:0 14px;
        border:1px solid #ddd;
        border-radius:12px;
        background:#fff;
        box-sizing:border-box;
    }

    .gender-option{
        display:flex;
        align-items:center;
        gap:8px;
        cursor:pointer;
        font-weight:500;
        margin:0;
    }

    .gender-option input{
        width:18px;
        height:18px;
        padding:0;
        margin:0;
        accent-color:#06b6d4;
        cursor:pointer;
    }

    .profile-actions{
        margin-top:30px;
    }

    #saveProfileBtn{
        border:none;
        background:#06b6d4;
        color:white;
        padding:14px 25px;
        border-radius:12px;
        cursor:pointer;
        font-size:15px;
        font-weight:600;
    }

    #saveProfileBtn:hover{
        opacity:.9;
    }

    @media(max-width:768px){

        .profile-header{
            flex-direction:column;
            text-align:center;
        }

        .profile-avatar img{
            width:100px;
            height:100px;
        }

    }

    `;

    document.head.appendChild(style);
}

// ==========================================
// BẮT BUỘC ĐỔI MẬT KHẨU MỖI 3 THÁNG
// ==========================================

const PASSWORD_MAX_AGE_MONTHS = 3;

// Tính ngày hết hạn, có xử lý tháng có số ngày khác nhau
function getPasswordExpiryDate(lastChanged) {
    const date = new Date(lastChanged);

    const originalDay = date.getDate();

    date.setDate(1);
    date.setMonth(date.getMonth() + PASSWORD_MAX_AGE_MONTHS);

    const lastDay = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0
    ).getDate();

    date.setDate(Math.min(originalDay, lastDay));

    return date;
}

// Kiểm tra mật khẩu hết hạn chưa
export async function enforcePasswordPolicy(user) {

    if (!user) return false;

    const profileRef = db.collection("users").doc(user.uid);
    const profileSnap = await profileRef.get();

    const data = profileSnap.exists
        ? profileSnap.data()
        : {};

    const lastChanged = data.passwordUpdatedAt;

    // Chưa có lịch sử đổi mật khẩu => bắt buộc đổi
    let expired = !lastChanged;

    if (lastChanged) {
        const lastDate = lastChanged.toDate
            ? lastChanged.toDate()
            : new Date(lastChanged);

        if (isNaN(lastDate.getTime())) {
            expired = true;
        } else {
            expired = Date.now() >=
                getPasswordExpiryDate(lastDate).getTime();
        }
    }

    if (!expired) return true;

    showMandatoryPasswordModal(user);

    return false;
}

// ==========================================
// GIAO DIỆN ĐỔI MẬT KHẨU BẮT BUỘC
// ==========================================

function showMandatoryPasswordModal(user) {

    if (document.getElementById("mandatoryPasswordModal")) return;

    const modal = document.createElement("div");

    modal.id = "mandatoryPasswordModal";

    modal.innerHTML = `
        <div class="mandatory-password-box">

            <div class="mandatory-password-icon">🔐</div>

            <h2>Yêu cầu đổi mật khẩu</h2>

            <p>
                Mật khẩu của bạn đã hết hạn hoặc chưa được
                thiết lập lịch sử đổi mật khẩu.
            </p>

            <p>
                Vui lòng đổi mật khẩu mới để tiếp tục sử dụng
                hệ thống StechCCTV.
            </p>

            <form id="mandatoryPasswordForm">

                <input
                    type="password"
                    id="mandatoryOldPassword"
                    placeholder="Mật khẩu hiện tại"
                    autocomplete="current-password"
                    required
                >

                <input
                    type="password"
                    id="mandatoryNewPassword"
                    placeholder="Mật khẩu mới (ít nhất 8 ký tự)"
                    autocomplete="new-password"
                    minlength="8"
                    required
                >

                <input
                    type="password"
                    id="mandatoryConfirmPassword"
                    placeholder="Nhập lại mật khẩu mới"
                    autocomplete="new-password"
                    minlength="8"
                    required
                >

                <button type="submit" id="mandatoryChangeBtn">
                    XÁC NHẬN ĐỔI MẬT KHẨU
                </button>

                <div id="mandatoryPasswordMessage"></div>

            </form>

        </div>
    `;

    document.body.appendChild(modal);

    document.getElementById("mandatoryPasswordForm")
        .addEventListener("submit", async function(e) {

        e.preventDefault();

        const oldPassword =
            document.getElementById("mandatoryOldPassword").value;

        const newPassword =
            document.getElementById("mandatoryNewPassword").value;

        const confirmPassword =
            document.getElementById("mandatoryConfirmPassword").value;

        const message =
            document.getElementById("mandatoryPasswordMessage");

        const button =
            document.getElementById("mandatoryChangeBtn");

        if (newPassword.length < 8) {
            message.textContent = "Mật khẩu mới phải có ít nhất 8 ký tự!";
            return;
        }

        if (newPassword === oldPassword) {
            message.textContent = "Mật khẩu mới phải khác mật khẩu cũ!";
            return;
        }

        if (newPassword !== confirmPassword) {
            message.textContent = "Mật khẩu xác nhận không khớp!";
            return;
        }

        try {

            button.disabled = true;
            button.textContent = "ĐANG CẬP NHẬT...";

            message.textContent = "";

            // Xác thực lại mật khẩu hiện tại
            const credential =
                firebase.auth.EmailAuthProvider.credential(
                    user.email,
                    oldPassword
                );

            await user.reauthenticateWithCredential(credential);

            // Đổi mật khẩu Firebase Authentication
            await user.updatePassword(newPassword);

            // Lưu thời điểm đổi mật khẩu vào Firestore
            await db.collection("users")
                .doc(user.uid)
                .set({
                    passwordUpdatedAt:
                        firebase.firestore.FieldValue.serverTimestamp()
                }, {
                    merge: true
                });

            alert("Đổi mật khẩu thành công! Bạn có thể tiếp tục sử dụng hệ thống.");

            // Tải lại để kiểm tra chính sách mật khẩu
            location.reload();

        } catch (error) {

            console.error("Lỗi đổi mật khẩu:", error);

            const errorMessages = {
                "auth/wrong-password": "Mật khẩu hiện tại không chính xác!",
                "auth/invalid-credential": "Mật khẩu hiện tại không chính xác!",
                "auth/weak-password": "Mật khẩu mới quá yếu!",
                "auth/too-many-requests": "Bạn thao tác quá nhiều lần. Vui lòng thử lại sau!",
                "auth/network-request-failed": "Lỗi kết nối mạng!"
            };

            message.textContent =
                errorMessages[error.code] ||
                "Không thể đổi mật khẩu: " + error.message;

            button.disabled = false;
            button.textContent = "XÁC NHẬN ĐỔI MẬT KHẨU";
        }
    });

}

// ==========================================
// CSS ĐỔI MẬT KHẨU BẮT BUỘC
// ==========================================

const mandatoryPasswordStyle = document.createElement("style");

mandatoryPasswordStyle.textContent = `
#mandatoryPasswordModal {
    position: fixed;
    inset: 0;
    z-index: 999999;
    background: rgba(15,23,42,.85);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    box-sizing: border-box;
}

.mandatory-password-box {
    background: #fff;
    width: 100%;
    max-width: 430px;
    padding: 30px;
    border-radius: 20px;
    box-shadow: 0 20px 60px rgba(0,0,0,.25);
    box-sizing: border-box;
}

.mandatory-password-icon {
    font-size: 42px;
    text-align: center;
}

.mandatory-password-box h2 {
    text-align: center;
    color: #0f172a;
    font-size: 23px;
}

.mandatory-password-box p {
    color: #64748b;
    text-align: center;
    line-height: 1.6;
    font-size: 14px;
}

.mandatory-password-box input {
    width: 100%;
    height: 48px;
    padding: 0 14px;
    margin-top: 13px;
    border: 1px solid #cbd5e1;
    border-radius: 10px;
    box-sizing: border-box;
    font-size: 14px;
}

.mandatory-password-box button {
    width: 100%;
    height: 49px;
    margin-top: 20px;
    background: #0891b2;
    color: white;
    border: none;
    border-radius: 10px;
    font-weight: 700;
    cursor: pointer;
}

.mandatory-password-box button:disabled {
    opacity: .6;
    cursor: not-allowed;
}

#mandatoryPasswordMessage {
    color: #dc2626;
    font-size: 13px;
    margin-top: 12px;
    text-align: center;
}
`;

if (!document.getElementById("mandatoryPasswordStyle")) {
    mandatoryPasswordStyle.id = "mandatoryPasswordStyle";
    document.head.appendChild(mandatoryPasswordStyle);
}
