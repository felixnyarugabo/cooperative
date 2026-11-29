
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// MEMBER GROUP MANAGEMENT
// BACKEND CONNECTED
// USES SHARED MAIN.JS FUNCTIONS
// ==========================================


// ==========================================
// 1. GET LOGGED-IN MEMBER
// ==========================================

const currentMember = MASFA.getCurrentMember();

if (!currentMember) {

    window.location.href = "login.html";

} else {

    // ==========================================
    // 2. HTML ELEMENTS
    // ==========================================

    const memberName = document.getElementById("memberName");

    const totalGroups = document.getElementById("totalGroups");

    const totalGroupMembers =
        document.getElementById("totalGroupMembers");

    const totalActivities =
        document.getElementById("totalActivities");

    const groupsList = document.getElementById("groupsList");

    const createGroupBtn =
        document.getElementById("createGroupBtn");

    const joinGroupBtn =
        document.getElementById("joinGroupBtn");


    // ==========================================
    // 3. GROUP DATA
    // ==========================================

    let groups = [];

    let memberCooperativeIds = [];


    // ==========================================
    // 4. DISPLAY MEMBER NAME
    // ==========================================

    if (memberName) {

        memberName.textContent =
            currentMember.name || "Member";

    }


    // ==========================================
    // 5. DISPLAY MESSAGE
    // ==========================================

    function displayGroupMessage(message) {

        if (!groupsList) {
            return;
        }

        groupsList.innerHTML = "";

        const paragraph = document.createElement("p");

        paragraph.textContent = message;

        groupsList.appendChild(paragraph);

    }


    // ==========================================
    // 6. FIND GROUP
    // ==========================================

    function findGroup(id) {

        for (let i = 0; i < groups.length; i++) {

            if (String(groups[i].id) === String(id)) {

                return groups[i];

            }

        }

        return null;

    }


    // ==========================================
    // 7. LOAD MEMBER COOPERATIVES
    // ==========================================

    async function loadMemberCooperatives() {

        const data = await MASFA.apiRequest(
            `/members/${encodeURIComponent(currentMember.id)}/cooperatives`
        );

        const memberships =
            data.memberships ||
            data.cooperatives ||
            [];

        memberCooperativeIds = [];

        for (let i = 0; i < memberships.length; i++) {

            const membership = memberships[i];

            const cooperativeId =
                membership.cooperativeId ||
                membership.cooperative?.id ||
                membership.id;

            const membershipStatus = String(
                membership.status ||
                membership.membershipStatus ||
                ""
            ).toLowerCase();

            if (
                cooperativeId &&
                membershipStatus === "active"
            ) {

                memberCooperativeIds.push(
                    String(cooperativeId)
                );

            }

        }

    }


    // ==========================================
    // 8. LOAD GROUP MEMBERS
    // ==========================================

    async function loadGroupMemberCounts() {

        for (let i = 0; i < groups.length; i++) {

            const group = groups[i];

            try {

                const data = await MASFA.apiRequest(
                    `/groups/${encodeURIComponent(group.id)}/members`
                );

                const members = data.members || [];

                group.memberCount =
                    Number(data.totalMembers) || members.length;

                group.isMember = false;

                for (let j = 0; j < members.length; j++) {

                    if (
                        String(members[j].memberId) ===
                        String(currentMember.id)
                    ) {

                        group.isMember = true;

                        break;

                    }

                }

            } catch (error) {

                console.error(
                    `Unable to load members for group ${group.id}:`,
                    error
                );

                group.memberCount = 0;

                group.isMember = false;

            }

        }

    }


    // ==========================================
    // 9. CALCULATE GROUP STATISTICS
    // ==========================================

    function calculateGroupStatistics() {

        let memberCount = 0;

        for (let i = 0; i < groups.length; i++) {

            memberCount += groups[i].memberCount || 0;

        }

        MASFA.displayText("totalGroups", groups.length);

        MASFA.displayText(
            "totalGroupMembers",
            memberCount
        );

        // The backend does not currently provide
        // group activity records.

        MASFA.displayText(
            "totalActivities",
            "N/A"
        );

    }


    // ==========================================
    // 10. CREATE GROUP CARD
    // ==========================================

    function createGroupCard(group) {

        const card = document.createElement("div");

        card.className = "group-card";


        const groupIcon = document.createElement("div");

        groupIcon.className = "group-icon";

        groupIcon.textContent =
            group.name ? group.name.charAt(0).toUpperCase() : "G";


        const heading = document.createElement("h3");

        heading.textContent = group.name || "Unnamed Group";


        const description = document.createElement("p");

        description.textContent =
            group.description || "No group description available.";


        const details = document.createElement("div");

        details.className = "group-details";


        const memberCount = document.createElement("span");

        memberCount.textContent =
            `${group.memberCount || 0} Members`;


        const status = document.createElement("span");

        status.textContent =
            group.status || "Unknown";


        details.appendChild(memberCount);

        details.appendChild(status);


        const viewButton = document.createElement("button");

        viewButton.type = "button";

        viewButton.className = "view-group-btn";

        viewButton.textContent = "View Group";

        viewButton.dataset.action = "view";

        viewButton.dataset.id = group.id;


        card.appendChild(groupIcon);

        card.appendChild(heading);

        card.appendChild(description);

        card.appendChild(details);

        card.appendChild(viewButton);


        if (group.isMember) {

            const membershipMessage =
                document.createElement("p");

            membershipMessage.textContent =
                "You are a member of this group.";

            card.appendChild(membershipMessage);

        }

        groupsList.appendChild(card);

    }


    // ==========================================
    // 11. DISPLAY GROUPS
    // ==========================================

    function displayGroups() {

        if (!groupsList) {
            return;
        }

        groupsList.innerHTML = "";

        if (groups.length === 0) {

            displayGroupMessage(
                "No groups are currently available."
            );

            return;

        }

        for (let i = 0; i < groups.length; i++) {

            createGroupCard(groups[i]);

        }

    }


    // ==========================================
    // 12. LOAD GROUPS FROM BACKEND
    // ==========================================

    async function loadGroups() {

        try {

            displayGroupMessage("Loading groups...");

            const data = await MASFA.apiRequest("/groups");

            groups = data.groups || [];

            await loadMemberCooperatives();

            await loadGroupMemberCounts();

            calculateGroupStatistics();

            displayGroups();

        } catch (error) {

            console.error(
                "Loading groups failed:",
                error
            );

            displayGroupMessage(
                error.message || "Unable to load groups."
            );

        }

    }


    // ==========================================
    // 13. VIEW GROUP DETAILS
    // ==========================================

    async function viewGroup(id) {

        const selectedGroup = findGroup(id);

        if (!selectedGroup) {

            alert("Group not found.");

            return;

        }

        try {

            const data = await MASFA.apiRequest(
                `/groups/${encodeURIComponent(id)}`
            );

            const group = data.group || selectedGroup;

            const memberData = await MASFA.apiRequest(
                `/groups/${encodeURIComponent(id)}/members`
            );

            const members = memberData.members || [];

            let memberNames = "";

            for (let i = 0; i < members.length; i++) {

                const member = members[i].member;

                if (member) {

                    memberNames +=
                        "\n- " + (member.name || "Unknown member");

                }

            }

            if (memberNames === "") {

                memberNames = "\nNo members found.";

            }

            alert(
                "Group: " + group.name +
                "\nDescription: " +
                (group.description || "No description") +
                "\nStatus: " + (group.status || "Unknown") +
                "\nTotal Members: " + members.length +
                "\nMembers:" + memberNames
            );

        } catch (error) {

            console.error(
                "Viewing group failed:",
                error
            );

            alert(error.message);

        }

    }


    // ==========================================
    // 14. CREATE GROUP
    // ==========================================

    function createGroup() {

        alert(
            "Group creation is managed by the MASFA administrator. " +
            "Please contact your administrator if you want to create a group."
        );

    }


    // ==========================================
    // 15. JOIN GROUP
    // ==========================================

    async function joinGroup() {

        const groupId = prompt(
            "Enter the group ID you want to join:"
        );

        if (groupId === null) {
            return;
        }

        const selectedGroup = findGroup(groupId.trim());

        if (!selectedGroup) {

            alert("Group not found. Please enter a valid group ID.");

            return;

        }

        if (
            !memberCooperativeIds.includes(
                String(selectedGroup.cooperativeId)
            )
        ) {

            alert(
                "You cannot join this group because you do not have " +
                "active membership in its cooperative."
            );

            return;

        }

        if (selectedGroup.isMember) {

            alert("You are already a member of this group.");

            return;

        }

        if (
            String(selectedGroup.status).toLowerCase() !== "active"
        ) {

            alert("This group is not currently active.");

            return;

        }

        try {

            const data = await MASFA.apiRequest(
                `/groups/${encodeURIComponent(selectedGroup.id)}/members`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        memberId: currentMember.id
                    })
                }
            );

            alert(
                data.message || "You have successfully joined the group."
            );

            await loadGroups();

        } catch (error) {

            console.error(
                "Joining group failed:",
                error
            );

            alert(error.message);

        }

    }


    // ==========================================
    // 16. GROUP CARD EVENTS
    // ==========================================

    if (groupsList) {

        groupsList.addEventListener("click", function(event) {

            const button = event.target.closest("button");

            if (!button) {
                return;
            }

            const action = button.dataset.action;

            const id = button.dataset.id;

            if (action === "view" && id) {

                viewGroup(id);

            }

        });

    }


    // ==========================================
    // 17. BUTTON EVENTS
    // ==========================================

    if (createGroupBtn) {

        createGroupBtn.addEventListener(
            "click",
            createGroup
        );

    }

    if (joinGroupBtn) {

        joinGroupBtn.addEventListener(
            "click",
            joinGroup
        );

    }


    // ==========================================
    // 18. INITIALIZE GROUP PAGE
    // ==========================================

    loadGroups();

}
