
import { db, FieldValue } from "./firebase-init.js";

// ============================
// MEMBER SYSTEM
// ============================

// Lấy email đã liên kết với số điện thoại
async function getMemberEmail(phone) {
    const snap = await db.collection("phoneAccounts")
        .doc(String(phone))
        .get();

    if (!snap.exists) return "";

    return snap.data().email || "";
}

// ============================
// CREATE MEMBER
// ============================

window.createMember = async function() {
    const name = document.getElementById("memberName")?.value.trim();
    const phone = document.getElementById("memberPhone")?.value.trim();

    if (!name || !phone) {
        alert("Nhập thiếu dữ liệu");
        return;
    }

    if (!/^(03|05|07|08|09)\d{8}$/.test(phone)) {
        alert("Số điện thoại không hợp lệ");
        return;
    }

    try {
        const email = await getMemberEmail(phone);

        await db.collection("members").add({
            name,
            phone,
            email: email || "",
            points: 0,
            totalSpent: 0,
            level: "Thường",
            createdAt: FieldValue.serverTimestamp()
        });

        alert(
            email
                ? "Đã tạo member và liên kết email!"
                : "Đã tạo member. Số điện thoại chưa có email liên kết."
        );

        loadMembers();

    } catch (err) {
        console.error(err);
        alert("Lỗi tạo member: " + err.message);
    }
};

// ============================
// LOAD MEMBERS
// ============================

window.loadMembers = async function() {
    const tbody = document.getElementById("memberBody");

    if (!tbody) return;

    try {
        const snap = await db.collection("members").get();

        let html = "";

        snap.forEach(docSnap => {
            const data = docSnap.data();

            html += `
                <tr>
                    <td>${docSnap.id}</td>

                    <td>${data.name || "-"}</td>

                    <td>${data.phone || "-"}</td>

                    <td>${data.email || "Chưa liên kết"}</td>

                    <td>${data.points || 0}</td>

                    <td>${formatVND(data.totalSpent || 0)}</td>

                    <td>${data.level || "Thường"}</td>

                    <td>
                        <button onclick="giftPoints('${docSnap.id}')">
                            🎁 Tặng điểm
                        </button>

                        <button onclick="showMemberHistory('${docSnap.id}')">
                            📜 Lịch sử
                        </button>

                        <button onclick="deleteMember('${docSnap.id}')">
                            Xóa
                        </button>
                    </td>
                </tr>
            `;
        });

        if (!html) {
            html = `
                <tr>
                    <td colspan="8" style="text-align:center;padding:20px">
                        Chưa có member
                    </td>
                </tr>
            `;
        }

        tbody.innerHTML = html;

    } catch (err) {
        console.error("Lỗi tải member:", err);
    }
};

// ============================
// DELETE MEMBER
// ============================

window.deleteMember = async function(id) {
    if (!confirm("Xóa member?")) return;

    try {
        await db.collection("members").doc(id).delete();
        loadMembers();
    } catch (err) {
        console.error(err);
    }
};

// ============================
// ADD POINTS
// ============================

window.addPointsToMember = async function(memberId, orderTotal) {
    try {
        const ref = db.collection("members").doc(memberId);
        const snap = await ref.get();

        if (!snap.exists) return;

        const data = snap.data();

        const oldPoints = Number(data.points || 0);
        const oldSpent = Number(data.totalSpent || 0);

        const addPoints = Math.floor(orderTotal / 10000);

        const newSpent = oldSpent + orderTotal;
        const newPoints = oldPoints + addPoints;

        let level = "Thường";

        if (newSpent >= 5000000) {
            level = "Kim Cương";
        } else if (newSpent >= 2000000) {
            level = "Vàng";
        } else if (newSpent >= 500000) {
            level = "Bạc";
        }

        await ref.update({
            points: newPoints,
            totalSpent: newSpent,
            level
        });

    } catch (err) {
        console.error(err);
    }
};

// ============================
// FIND MEMBER BY PHONE
// ============================

window.findMemberByPhone = async function(phone) {
    try {
        const snap = await db.collection("members")
            .where("phone", "==", String(phone))
            .limit(1)
            .get();

        if (snap.empty) return null;

        const docSnap = snap.docs[0];

        return {
            id: docSnap.id,
            ...docSnap.data()
        };

    } catch (err) {
        console.error(err);
        return null;
    }
};

// ============================
// SWITCH TAB
// ============================

const memberRadio = document.querySelector(
    'input[value="member"]'
);

const memberSection = document.getElementById("memberSection");

if (memberRadio) {
    memberRadio.addEventListener("change", () => {
        if (memberRadio.checked) {
            memberSection.style.display = "block";
            loadMembers();
        }
    });
}

// ============================
// GIFT POINTS
// ============================

window.giftPoints = async function(memberId) {
    const input = prompt("Nhập số điểm muốn tặng:");

    if (input === null) return;

    const points = Number(input);

    if (!Number.isFinite(points) || points <= 0) {
        alert("Điểm không hợp lệ");
        return;
    }

    try {
        const ref = db.collection("members").doc(memberId);
        const snap = await ref.get();

        if (!snap.exists) return;

        const data = snap.data();

        await ref.update({
            points: Number(data.points || 0) + points
        });

        await db.collection("member_history").add({
            memberId,
            type: "gift_points",
            points,
            createdAt: FieldValue.serverTimestamp()
        });

        alert("Đã tặng " + points + " điểm");

        loadMembers();

    } catch (err) {
        console.error(err);
        alert("Lỗi tặng điểm");
    }
};

// ============================
// MEMBER HISTORY
// ============================

window.showMemberHistory = async function(memberId) {
    const box = document.getElementById("memberHistoryBox");
    const tbody = document.getElementById("memberHistoryBody");

    if (!box || !tbody) return;

    box.style.display = "block";
    tbody.innerHTML = "<tr><td colspan='8'>Đang tải...</td></tr>";

    try {
        const snap = await db.collection("member_history")
            .where("memberId", "==", memberId)
            .orderBy("createdAt", "desc")
            .get();

        let html = "";

        snap.forEach(docSnap => {
            const h = docSnap.data();

            const date = h.createdAt?.toDate
                ? h.createdAt.toDate().toLocaleString("vi-VN")
                : "-";

            html += `
                <tr>
                    <td>${date}</td>
                    <td>${h.type || "-"}</td>
                    <td>${formatVND(h.subtotal || h.total || 0)}</td>
                    <td>${h.usedPoints || 0}</td>
                    <td>${formatVND(h.discountAmount || 0)}</td>
                    <td>${formatVND(h.total || 0)}</td>
                    <td>${h.earnPoints || 0}</td>
                    <td>${h.points || 0}</td>
                </tr>
            `;
        });

        tbody.innerHTML = html ||
            "<tr><td colspan='8'>Chưa có lịch sử</td></tr>";

    } catch (err) {
        console.error(err);
        tbody.innerHTML =
            "<tr><td colspan='8'>Không tải được lịch sử</td></tr>";
    }
};

// ============================
// SYNC EMAIL TO MEMBER
// ============================

window.syncMemberEmail = async function(phone, email) {
    if (!phone || !email) return;

    try {
        const snap = await db.collection("members")
            .where("phone", "==", String(phone))
            .get();

        const batch = db.batch();

        snap.forEach(docSnap => {
            batch.update(docSnap.ref, {
                email: email
            });
        });

        if (!snap.empty) {
            await batch.commit();
        }

        loadMembers();

    } catch (err) {
        console.error("Lỗi đồng bộ email member:", err);
    }
};
