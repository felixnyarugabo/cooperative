
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// ADMIN GROUP MANAGEMENT
// BACKEND CONNECTED
// USES SHARED MAIN.JS FUNCTIONS
// ==========================================


// ==========================================
// 1. DATA
// ==========================================

let groups = [];
let cooperatives = [];


// ==========================================
// 2. HTML ELEMENTS
// ==========================================

const adminName = document.getElementById("adminName");

const totalGroups = document.getElementById("totalGroups");
const activeGroups = document.getElementById("activeGroups");
const pendingGroups = document.getElementById("pendingGroups");
const totalGroupMembers = document.getElementById("totalGroupMembers");

const groupsTable = document.getElementById("groupsTable");

const groupSearch = document.getElementById("groupSearch");
const groupStatusFilter = document.getElementById("groupStatusFilter");

const addGroupBtn = document.getElementById("addGroupBtn");


if (adminName) {
    adminName.textContent = "System Administrator";
}


// ==========================================
// 3. FIND GROUP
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
// 4. FIND COOPERATIVE
// ==========================================

function findCooperative(id) {

    for (let i = 0; i < cooperatives.length; i++) {

        if (String(cooperatives[i].id) === String(id)) {
            return cooperatives[i];
        }

    }

    return null;

}


// ==========================================
// 5. DISPLAY TABLE MESSAGE
// ==========================================

function displayGroupMessage(message) {

    if (!groupsTable) {
        return;
    }

    groupsTable.innerHTML = "";

    const row = document.createElement("tr");

    const cell = document.createElement("td");

    // HTML table contains 9 columns.
    cell.colSpan = 9;

    cell.textContent = message;

    row.appendChild(cell);

    groupsTable.appendChild(row);

}


// ==========================================
// 6. LOAD GROUPS AND COOPERATIVES
// ==========================================

async function loadGroups() {

    try {

        displayGroupMessage("Loading groups...");

        const results = await Promise.all([

            MASFA.apiRequest("/groups"),

            MASFA.apiRequest("/cooperatives")

        ]);

        const groupData = results[0];

        const cooperativeData = results[1];


        groups = Array.isArray(groupData.groups)
            ? groupData.groups
            : [];


        cooperatives = Array.isArray(cooperativeData.cooperatives)
            ? cooperativeData.cooperatives
            : [];


        // Load actual member counts for each group.

        for (let i = 0; i < groups.length; i++) {

            const group = groups[i];

            try {

                const membersData = await MASFA.apiRequest(
                    `/groups/${encodeURIComponent(group.id)}/members`
                );

                group.members = Number(
                    membersData.totalMembers || 0
                );

                group.memberRecords = Array.isArray(membersData.members)
                    ? membersData.members
                    : [];

            } catch (error) {

                console.error(
                    `Could not load members for ${group.name}:`,
                    error
                );

                group.members = 0;

                group.memberRecords = [];

            }


            // Attach cooperative name.

            const cooperative = findCooperative(
                group.cooperativeId
            );

            group.cooperativeName = cooperative
                ? cooperative.name
                : "Cooperative not found";

        }


        calculateGroupStatistics();

        searchGroups();

    } catch (error) {

        console.error("Group loading error:", error);

        groups = [];

        calculateGroupStatistics();

        displayGroupMessage(
            `Unable to load groups: ${error.message}`
        );

    }

}


// ==========================================
// 7. CALCULATE GROUP STATISTICS
// ==========================================

function calculateGroupStatistics() {

    let activeCount = 0;

    let pendingCount = 0;

    let memberCount = 0;


    for (let i = 0; i < groups.length; i++) {

        const group = groups[i];

        memberCount += Number(group.members || 0);

        const status = String(
            group.status || ""
        ).toLowerCase();


        if (status === "active") {

            activeCount++;

        } else if (status === "pending") {

            pendingCount++;

        }

    }


    MASFA.displayText(
        "totalGroups",
        groups.length
    );

    MASFA.displayText(
        "activeGroups",
        activeCount
    );

    MASFA.displayText(
        "pendingGroups",
        pendingCount
    );

    MASFA.displayText(
        "totalGroupMembers",
        memberCount
    );

}


// ==========================================
// 8. CREATE TABLE CELL
// ==========================================

function createGroupCell(value) {

    const cell = document.createElement("td");

    cell.textContent = value ?? "N/A";

    return cell;

}


// ==========================================
// 9. CREATE TABLE BUTTON
// ==========================================

function createGroupButton(label, className, id) {

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = label;

    button.className = className;

    button.dataset.id = id;

    return button;

}


// ==========================================
// 10. DISPLAY GROUPS
// ==========================================

function displayGroups(records) {

    if (!groupsTable) {
        return;
    }

    groupsTable.innerHTML = "";


    if (records.length === 0) {

        displayGroupMessage("No groups found.");

        return;

    }


    for (let i = 0; i < records.length; i++) {

        const group = records[i];

        const row = document.createElement("tr");


        const status = String(
            group.status || "unknown"
        ).toLowerCase();


        // 1. GROUP ID.

        row.appendChild(
            createGroupCell(group.id)
        );


        // 2. GROUP NAME.

        row.appendChild(
            createGroupCell(group.name || "N/A")
        );


        // 3. REGISTRATION NUMBER.

        row.appendChild(
            createGroupCell(
                group.registrationNumber || "Not available"
            )
        );


        // 4. COOPERATIVE.

        row.appendChild(
            createGroupCell(
                group.cooperativeName || "Cooperative not found"
            )
        );


        // 5. GROUP LEADER.

        row.appendChild(
            createGroupCell(
                group.leaderName || "Not assigned"
            )
        );


        // 6. MEMBERS.

        row.appendChild(
            createGroupCell(group.members ?? 0)
        );


        // 7. DATE REGISTERED.

        row.appendChild(
            createGroupCell(
                MASFA.formatDate(group.createdAt)
            )
        );


        // 8. STATUS.

        const statusCell = document.createElement("td");

        const badge = document.createElement("span");

        badge.className = `group-${status}`;

        badge.textContent = status;

        statusCell.appendChild(badge);

        row.appendChild(statusCell);


        // 9. ACTIONS.

        const actionsCell = document.createElement("td");


        // View.

        actionsCell.appendChild(
            createGroupButton(
                "View",
                "view-btn",
                group.id
            )
        );


        // Edit.

        actionsCell.appendChild(
            createGroupButton(
                "Edit",
                "edit-group-btn",
                group.id
            )
        );


        // Approve pending group.

        if (status === "pending") {

            actionsCell.appendChild(
                createGroupButton(
                    "Approve",
                    "approve-btn",
                    group.id
                )
            );

        }


        // Suspend active group.

        if (status === "active") {

            actionsCell.appendChild(
                createGroupButton(
                    "Suspend",
                    "suspend-btn",
                    group.id
                )
            );

        }


        // Activate suspended group.

        if (status === "suspended") {

            actionsCell.appendChild(
                createGroupButton(
                    "Activate",
                    "activate-btn",
                    group.id
                )
            );

        }


        // Delete.

        actionsCell.appendChild(
            createGroupButton(
                "Delete",
                "delete-group-btn",
                group.id
            )
        );


        row.appendChild(actionsCell);

        groupsTable.appendChild(row);

    }

}


// ==========================================
// 11. SEARCH AND FILTER GROUPS
// ==========================================

function searchGroups() {

    const searchValue = groupSearch
        ? groupSearch.value.toLowerCase().trim()
        : "";


    const selectedStatus = groupStatusFilter
        ? groupStatusFilter.value.toLowerCase()
        : "all";


    const filteredGroups = [];


    for (let i = 0; i < groups.length; i++) {

        const group = groups[i];


        const name = String(
            group.name || ""
        ).toLowerCase();


        const registrationNumber = String(
            group.registrationNumber || ""
        ).toLowerCase();


        const cooperativeName = String(
            group.cooperativeName || ""
        ).toLowerCase();


        const leaderName = String(
            group.leaderName || ""
        ).toLowerCase();


        const description = String(
            group.description || ""
        ).toLowerCase();


        const matchesSearch =

            name.includes(searchValue) ||

            registrationNumber.includes(searchValue) ||

            cooperativeName.includes(searchValue) ||

            leaderName.includes(searchValue) ||

            description.includes(searchValue);


        const status = String(
            group.status || ""
        ).toLowerCase();


        const matchesStatus =

            selectedStatus === "all" ||

            status === selectedStatus;


        if (matchesSearch && matchesStatus) {

            filteredGroups.push(group);

        }

    }


    displayGroups(filteredGroups);

}


// ==========================================
// 12. VIEW GROUP DETAILS
// ==========================================

async function viewGroup(id) {

    try {

        const data = await MASFA.apiRequest(
            `/groups/${encodeURIComponent(id)}`
        );


        const group = data.group;


        if (!group) {

            throw new Error("Group not found.");

        }


        const membersData = await MASFA.apiRequest(
            `/groups/${encodeURIComponent(id)}/members`
        );


        const cooperative = findCooperative(
            group.cooperativeId
        );


        const cooperativeName = cooperative
            ? cooperative.name
            : "Cooperative not found";


        const memberRecords = Array.isArray(membersData.members)
            ? membersData.members
            : [];


        let memberNames = "No members registered.";


        if (memberRecords.length > 0) {

            memberNames = "";

            for (let i = 0; i < memberRecords.length; i++) {

                const record = memberRecords[i];

                const memberName = record.member
                    ? record.member.name
                    : "Member information unavailable";


                memberNames += `${i + 1}. ${memberName}\n`;

            }

        }


        alert(

            "MASFA GROUP DETAILS\n\n" +

            "Group ID: " + group.id + "\n" +

            "Group Name: " + group.name + "\n" +

            "Registration Number: " +
            (group.registrationNumber || "Not available") + "\n" +

            "Cooperative: " + cooperativeName + "\n" +

            "Group Leader: " +
            (group.leaderName || "Not assigned") + "\n" +

            "Description: " +
            (group.description || "No description") + "\n" +

            "Members: " +
            (membersData.totalMembers || 0) + "\n" +

            "Date Registered: " +
            MASFA.formatDate(group.createdAt) + "\n" +

            "Status: " + group.status + "\n\n" +

            "GROUP MEMBERS\n" +

            memberNames

        );

    } catch (error) {

        console.error("View group error:", error);

        alert(error.message);

    }

}


// ==========================================
// 13. UPDATE GROUP STATUS
// ==========================================

async function updateGroupStatus(id, newStatus) {

    const allowedStatuses = [

        "active",

        "pending",

        "suspended"

    ];


    let validStatus = false;


    for (let i = 0; i < allowedStatuses.length; i++) {

        if (allowedStatuses[i] === newStatus) {

            validStatus = true;

            break;

        }

    }


    if (!validStatus) {

        alert("Invalid group status.");

        return;

    }


    const group = findGroup(id);


    if (!group) {

        alert("Group not found.");

        return;

    }


    const confirmed = confirm(

        `Are you sure you want to change ${group.name} status to ${newStatus}?`

    );


    if (!confirmed) {
        return;
    }


    try {

        const data = await MASFA.apiRequest(

            `/groups/${encodeURIComponent(id)}`,

            {

                method: "PUT",

                body: JSON.stringify({

                    status: newStatus

                })

            }

        );


        alert(

            data.message ||

            "Group status updated successfully."

        );


        await loadGroups();

    } catch (error) {

        console.error("Group status update error:", error);

        alert(error.message);

    }

}


// ==========================================
// 14. REGISTER NEW GROUP
// ==========================================

async function registerGroup() {

    const activeCooperatives = [];


    // Find active cooperatives.

    for (let i = 0; i < cooperatives.length; i++) {

        const status = String(
            cooperatives[i].status || ""
        ).toLowerCase();


        if (status === "active") {

            activeCooperatives.push(cooperatives[i]);

        }

    }


    if (activeCooperatives.length === 0) {

        alert(

            "There are no active cooperatives available. Register or activate a cooperative first."

        );

        return;

    }


    // Group name.

    const name = prompt("Enter group name:");


    if (name === null) {
        return;
    }


    if (!name.trim()) {

        alert("Group name is required.");

        return;

    }


    // Display cooperative options.

    let cooperativeOptions = "";


    for (let i = 0; i < activeCooperatives.length; i++) {

        cooperativeOptions +=

            `${i + 1}. ${activeCooperatives[i].name}\n`;

    }


    const cooperativeChoice = prompt(

        "SELECT AN ACTIVE COOPERATIVE\n\n" +

        cooperativeOptions +

        "\nEnter the cooperative number:"

    );


    if (cooperativeChoice === null) {
        return;
    }


    const selectedNumber = Number(cooperativeChoice);


    if (

        !Number.isInteger(selectedNumber) ||

        selectedNumber < 1 ||

        selectedNumber > activeCooperatives.length

    ) {

        alert("Please select a valid cooperative number.");

        return;

    }


    const selectedCooperative =

        activeCooperatives[selectedNumber - 1];


    // Optional description.

    const description = prompt(

        "Enter group description (optional):"

    );


    if (description === null) {
        return;
    }


    // Send to backend.

    try {

        const data = await MASFA.apiRequest(

            "/groups",

            {

                method: "POST",

                body: JSON.stringify({

                    name: name.trim(),

                    cooperativeId: selectedCooperative.id,

                    description: description.trim()

                })

            }

        );


        alert(

            data.message ||

            "Group registered successfully."

        );


        await loadGroups();

    } catch (error) {

        console.error("Group registration error:", error);

        alert(error.message);

    }

}


// ==========================================
// 15. EDIT GROUP
// ==========================================

async function editGroup(id) {

    const group = findGroup(id);


    if (!group) {

        alert("Group not found.");

        return;

    }


    const name = prompt(

        "Enter group name:",

        group.name

    );


    if (name === null) {
        return;
    }


    if (!name.trim()) {

        alert("Group name is required.");

        return;

    }


    const description = prompt(

        "Enter group description:",

        group.description || ""

    );


    if (description === null) {
        return;
    }


    try {

        const data = await MASFA.apiRequest(

            `/groups/${encodeURIComponent(id)}`,

            {

                method: "PUT",

                body: JSON.stringify({

                    name: name.trim(),

                    description: description.trim()

                })

            }

        );


        alert(

            data.message ||

            "Group updated successfully."

        );


        await loadGroups();

    } catch (error) {

        console.error("Edit group error:", error);

        alert(error.message);

    }

}


// ==========================================
// 16. DELETE GROUP
// ==========================================

async function deleteGroup(id) {

    const group = findGroup(id);


    if (!group) {

        alert("Group not found.");

        return;

    }


    const confirmed = confirm(

        `Are you sure you want to delete the group "${group.name}"?\n\n` +

        "This action cannot be undone."

    );


    if (!confirmed) {
        return;
    }


    try {

        const data = await MASFA.apiRequest(

            `/groups/${encodeURIComponent(id)}`,

            {

                method: "DELETE"

            }

        );


        alert(

            data.message ||

            "Group deleted successfully."

        );


        await loadGroups();

    } catch (error) {

        console.error("Delete group error:", error);

        alert(error.message);

    }

}


// ==========================================
// 17. TABLE EVENT DELEGATION
// ==========================================

if (groupsTable) {

    groupsTable.addEventListener("click", function(event) {

        const button = event.target.closest("button");


        if (!button || !groupsTable.contains(button)) {
            return;
        }


        const id = button.dataset.id;


        if (!id) {
            return;
        }


        if (button.classList.contains("view-btn")) {

            viewGroup(id);

        } else if (button.classList.contains("edit-group-btn")) {

            editGroup(id);

        } else if (button.classList.contains("approve-btn")) {

            updateGroupStatus(id, "active");

        } else if (button.classList.contains("suspend-btn")) {

            updateGroupStatus(id, "suspended");

        } else if (button.classList.contains("activate-btn")) {

            updateGroupStatus(id, "active");

        } else if (button.classList.contains("delete-group-btn")) {

            deleteGroup(id);

        }

    });

}


// ==========================================
// 18. EVENT LISTENERS
// ==========================================


// Search.

if (groupSearch) {

    groupSearch.addEventListener(

        "input",

        searchGroups

    );

}


// Status filter.

if (groupStatusFilter) {

    groupStatusFilter.addEventListener(

        "change",

        searchGroups

    );

}


// Register group.

if (addGroupBtn) {

    addGroupBtn.addEventListener(

        "click",

        registerGroup

    );

}


// ==========================================
// 19. INITIALIZE GROUP MANAGEMENT
// ==========================================

loadGroups();
