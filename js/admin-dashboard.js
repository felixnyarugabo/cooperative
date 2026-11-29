// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// ADMIN DASHBOARD
// BACKEND CONNECTED
// USES SHARED MAIN.JS FUNCTIONS
// ==========================================
// ==========================================
// 1. HTML ELEMENTS
// ==========================================
const adminName = document.getElementById("adminName");
const totalMembers = document.getElementById("totalMembers");
const totalCooperatives = document.getElementById("totalCooperatives");
const totalSavings = document.getElementById("totalSavings");
const activeLoans = document.getElementById("activeLoans");
const pendingLoans = document.getElementById("pendingLoans");
const pendingContributions = document.getElementById("pendingContributions");
const pendingMembers = document.getElementById("pendingMembers");
const recentActivities = document.getElementById("recentActivities");
// ==========================================
// 2. LOAD DASHBOARD STATISTICS
// ==========================================
async function loadDashboardStatistics() {
    try {
        const data = await MASFA.apiRequest("/dashboard/summary");
        MASFA.displayText(
            "totalMembers",
            Number(data.totalMembers || 0).toLocaleString()
        );
        MASFA.displayText(
            "totalCooperatives",
            Number(data.totalCooperatives || 0).toLocaleString()
        );
        MASFA.displayText(
            "totalSavings",
            MASFA.formatMoney(data.totalSavings)
        );
        MASFA.displayText(
            "activeLoans",
            MASFA.formatMoney(data.totalLoanBalance)
        );
        MASFA.displayText(
            "pendingLoans",
            Number(data.pendingLoanApplications || 0).toLocaleString()
        );
        MASFA.displayText(
            "pendingContributions",
            Number(data.pendingContributions || 0).toLocaleString()
        );
        MASFA.displayText(
            "pendingMembers",
            Number(data.pendingMembers || 0).toLocaleString()
        );
    } catch (error) {
        console.error("Dashboard statistics error:", error);
        const elements = [
            totalMembers,
            totalCooperatives,
            totalSavings,
            activeLoans,
            pendingLoans,
            pendingContributions,
            pendingMembers
        ];
        for (let i = 0; i < elements.length; i++) {
            if (elements[i]) {
                elements[i].textContent = "Unavailable";
            }
        }
    }
}
// ==========================================
// 3. FORMAT ACTIVITY DATE
// ==========================================
function formatActivityDate(dateValue) {
    return MASFA.formatDate(dateValue);
}
// ==========================================
// 4. DISPLAY RECENT ACTIVITIES
// ==========================================
function displayActivities(logs) {
    if (!recentActivities) return;
    recentActivities.textContent = "";
    if (!logs || logs.length === 0) {
        recentActivities.textContent =
            "No recent activities found.";
        return;
    }
    // Display the latest five activities
    const latestActivities = [];
    for (
        let i = logs.length - 1;
        i >= 0 && latestActivities.length < 5;
        i--
    ) {
        latestActivities.push(logs[i]);
    }
    for (let i = 0; i < latestActivities.length; i++) {
        const log = latestActivities[i];
        const activity = document.createElement("div");
        activity.className = "admin-activity";
        const details = document.createElement("div");
        const heading = document.createElement("h4");
        heading.textContent = String(
            log.action || "Platform Activity"
        ).replace(/_/g, " ");
        const description = document.createElement("p");
        description.textContent = log.memberId
            ? `Member ID: ${log.memberId}`
            : "A platform activity was recorded.";
        const date = document.createElement("span");
        date.textContent = formatActivityDate(
            log.createdAt || log.date
        );
        details.appendChild(heading);
        details.appendChild(description);
        activity.appendChild(details);
        activity.appendChild(date);
        recentActivities.appendChild(activity);
    }
}
// ==========================================
// 5. LOAD RECENT ACTIVITIES
// ==========================================
async function loadRecentActivities() {
    try {
        const data = await MASFA.apiRequest("/audit-logs");
        displayActivities(data.auditLogs || []);
    } catch (error) {
        console.error("Recent activities error:", error);
        if (recentActivities) {
            recentActivities.textContent =
                "Could not load recent activities.";
        }
    }
}
// ==========================================
// 6. LOAD ADMIN DASHBOARD
// ==========================================
async function loadAdminDashboard() {
    if (adminName) {
        adminName.textContent = "System Administrator";
    }
    await Promise.all([
        loadDashboardStatistics(),
        loadRecentActivities()
    ]);
}
// ==========================================
// 7. START DASHBOARD
// ==========================================
loadAdminDashboard();
