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
// ============================
// TỰ ĐỘNG CẤP MÃ NHÂN VIÊN
// ============================

let employeeCode =
    staffData.employeeCode ||
    staffData.employee_code ||
    "";

if (!employeeCode) {

    const counterRef = firebase
        .database()
        .ref("employeeCounter");

    // Tăng số thứ tự an toàn, tránh cấp trùng
    const result = await counterRef.transaction(current => {
        const currentNumber = Number(current || 100000);
        return currentNumber + 1;
    });

    if (!result.committed) {
        throw new Error("Không thể cấp mã nhân viên!");
    }

    // Tạo mã 6 chữ số
    employeeCode = String(result.snapshot.val()).padStart(6, "0");

    // Lưu vào UID của nhân viên tại cấp gốc
    await firebase
        .database()
        .ref(user.uid)
        .update({
            employeeCode: employeeCode
        });

    console.log("Đã cấp mã nhân viên:", employeeCode);
}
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
// MÃ NHÂN VIÊN
// ============================

// ============================
// HIỂN THỊ MÃ NHÂN VIÊN
// ============================

const employeeCodeElement =
    document.getElementById("profileEmployeeCode");

employeeCodeElement.textContent =
    `Mã nhân viên: ${employeeCode}`;

const employeeCodeElement =
    document.getElementById("profileEmployeeCode");

employeeCodeElement.textContent = employeeCode
    ? `Mã nhân viên: ${employeeCode}`
    : "Mã nhân viên: Chưa được cấp";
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
