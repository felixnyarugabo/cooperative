
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// MEMBER ANNOUNCEMENTS
// BACKEND CONNECTED
// CATEGORY FILTERING ENABLED
// ==========================================


// 1. GET LOGGED-IN MEMBER

const currentMember = MASFA.getCurrentMember();

if (!currentMember) {
    window.location.href = "login.html";
}


// 2. GET HTML ELEMENTS

const memberName = document.getElementById("memberName");

const totalAnnouncements =
    document.getElementById("totalAnnouncements");

const newAnnouncements =
    document.getElementById("newAnnouncements");

const importantAnnouncements =
    document.getElementById("importantAnnouncements");

const announcementFilter =
    document.getElementById("announcementFilter");

const announcementsList =
    document.getElementById("announcementsList");


// 3. STORE ANNOUNCEMENTS

let announcements = [];


// 4. DISPLAY MEMBER NAME

if (currentMember && memberName) {
    memberName.textContent = currentMember.name || "Member";
}


// 5. GET ANNOUNCEMENT CATEGORY

function getAnnouncementCategory(announcement) {

    const category = String(
        announcement.category || "general"
    ).toLowerCase();

    const validCategories = [
        "meeting",
        "financial",
        "general"
    ];

    if (validCategories.includes(category)) {
        return category;
    }

    return "general";
}


// 6. GET CATEGORY LABEL

function getCategoryLabel(category) {

    const labels = {
        meeting: "Meeting",
        financial: "Financial Update",
        general: "General Notice"
    };

    return labels[category] || "General Notice";
}


// 7. LOAD ANNOUNCEMENTS FROM BACKEND

async function loadAnnouncements() {

    try {

        const data = await MASFA.apiRequest("/announcements");

        const allAnnouncements = data.announcements || [];

        announcements = [];

        // Get the member's cooperative memberships.

        const membershipData = await MASFA.apiRequest(
            `/members/${encodeURIComponent(currentMember.id)}/cooperatives`
        );

        const memberships = membershipData.memberships || [];

        const activeCooperativeIds = [];

        // Collect active cooperative IDs.

        for (let i = 0; i < memberships.length; i++) {

            if (memberships[i].status === "active") {

                activeCooperativeIds.push(
                    memberships[i].cooperativeId
                );

            }

        }

        // Show announcements intended for this member.

        for (let i = 0; i < allAnnouncements.length; i++) {

            const announcement = allAnnouncements[i];

            if (announcement.audience === "all") {

                announcements.push(announcement);

            } else if (
                announcement.cooperativeId &&
                activeCooperativeIds.includes(
                    announcement.cooperativeId
                )
            ) {

                announcements.push(announcement);

            }

        }

        calculateAnnouncementStatistics();

        displayAnnouncements();

    } catch (error) {

        console.error(
            "Could not load announcements:",
            error
        );

        if (announcementsList) {

            announcementsList.textContent =
                "Unable to load announcements. Please try again.";

        }

        MASFA.displayText(
            "totalAnnouncements",
            "Unavailable"
        );

        MASFA.displayText(
            "newAnnouncements",
            "Not tracked"
        );

        MASFA.displayText(
            "importantAnnouncements",
            "Not tracked"
        );

    }

}


// 8. CALCULATE ANNOUNCEMENT STATISTICS

function calculateAnnouncementStatistics() {

    MASFA.displayText(
        "totalAnnouncements",
        announcements.length
    );

    // New announcements are not tracked yet.

    MASFA.displayText(
        "newAnnouncements",
        "Not tracked"
    );

    // Importance levels are not tracked yet.

    MASFA.displayText(
        "importantAnnouncements",
        "Not tracked"
    );

}


// 9. DISPLAY ANNOUNCEMENTS

function displayAnnouncements() {

    if (!announcementsList) {
        return;
    }

    announcementsList.innerHTML = "";

    // Get selected category.

    const selectedCategory = announcementFilter
        ? announcementFilter.value
        : "all";

    // Filter announcements by category.

    const filteredAnnouncements = [];

    for (let i = 0; i < announcements.length; i++) {

        const announcement = announcements[i];

        const category = getAnnouncementCategory(
            announcement
        );

        if (
            selectedCategory === "all" ||
            category === selectedCategory
        ) {

            filteredAnnouncements.push(announcement);

        }

    }

    // Show message when no announcements exist.

    if (filteredAnnouncements.length === 0) {

        const message = document.createElement("p");

        message.textContent =
            announcements.length === 0
                ? "No announcements are available."
                : "No announcements found in this category.";

        announcementsList.appendChild(message);

        return;
    }

    // Display filtered announcements.

    for (let i = 0; i < filteredAnnouncements.length; i++) {

        const announcement = filteredAnnouncements[i];

        const card = document.createElement("article");

        card.className = "announcement-card";


        // ANNOUNCEMENT TOP SECTION.

        const top = document.createElement("div");

        top.className = "announcement-top";


        // Category badge.

        const category = getAnnouncementCategory(
            announcement
        );

        const categoryBadge = document.createElement("span");

        categoryBadge.className = "announcement-category";

        categoryBadge.textContent = getCategoryLabel(category);


        // Audience badge.

        const audienceBadge = document.createElement("span");

        audienceBadge.className = "announcement-audience";

        audienceBadge.textContent =
            announcement.audience === "all"
                ? "All Members"
                : "Cooperative";


        // Date.

        const date = document.createElement("span");

        date.className = "announcement-date";

        date.textContent = MASFA.formatDate(
            announcement.createdAt
        );


        top.appendChild(categoryBadge);

        top.appendChild(audienceBadge);

        top.appendChild(date);


        // ANNOUNCEMENT TITLE.

        const title = document.createElement("h3");

        title.textContent =
            announcement.title || "Untitled Announcement";


        // ANNOUNCEMENT MESSAGE.

        const message = document.createElement("p");

        message.textContent =
            announcement.message || "No message provided.";


        // ANNOUNCEMENT FOOTER.

        const footer = document.createElement("div");

        footer.className = "announcement-footer";


        const publisher = document.createElement("span");

        publisher.textContent =
            "Posted by: MASFA Administration";


        footer.appendChild(publisher);


        // ASSEMBLE THE ANNOUNCEMENT CARD.

        card.appendChild(top);

        card.appendChild(title);

        card.appendChild(message);

        card.appendChild(footer);

        announcementsList.appendChild(card);

    }

}


// 10. FILTER ANNOUNCEMENTS

function filterAnnouncements() {

    displayAnnouncements();

}


// 11. REGISTER FILTER EVENT

if (announcementFilter) {

    announcementFilter.addEventListener(
        "change",
        filterAnnouncements
    );

}


// 12. INITIALIZE ANNOUNCEMENTS PAGE

if (currentMember) {

    loadAnnouncements();

}
