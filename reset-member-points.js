
const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function resetMemberPoints() {
    const year = Number(
        new Intl.DateTimeFormat("en-US", {
            timeZone: "Asia/Ho_Chi_Minh",
            year: "numeric"
        }).format(new Date())
    );

    console.log(`Bắt đầu reset điểm thành viên năm ${year}`);

    const snapshot = await db.collection("members").get();

    const bulkWriter = db.bulkWriter();

    let resetCount = 0;
    let skippedCount = 0;

    snapshot.forEach(memberDoc => {
        const data = memberDoc.data();

        // Tránh reset lại nếu thành viên đã được reset trong năm này
        if (Number(data.pointsResetYear || 0) >= year) {
            skippedCount++;
            return;
        }

        bulkWriter.update(memberDoc.ref, {
            points: 0,
            pointsResetYear: year
        });

        resetCount++;
    });

    await bulkWriter.close();

    console.log(`Đã reset: ${resetCount} thành viên`);
    console.log(`Bỏ qua: ${skippedCount} thành viên`);
    console.log("Hoàn tất reset điểm thành viên.");
}

resetMemberPoints().catch(error => {
    console.error("Lỗi reset điểm thành viên:", error);
    process.exit(1);
});
