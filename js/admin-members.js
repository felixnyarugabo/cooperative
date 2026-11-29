
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// ADMIN MEMBER MANAGEMENT
// BACKEND CONNECTED
// USES SHARED MAIN.JS FUNCTIONS
// ==========================================

let members = [];

// ==========================================
// 1. HTML ELEMENTS
// ==========================================

const totalMembers = document.getElementById("totalMembers");
const activeMembers = document.getElementById("activeMembers");
const pendingMembers = document.getElementById("pendingMembers");
const suspendedMembers = document.getElementById("suspendedMembers");

const membersTable = document.getElementById("membersTable");

const memberSearch = document.getElementById("memberSearch");
const memberStatusFilter = document.getElementById("memberStatusFilter");

const addMemberBtn = document.getElementById("addMemberBtn");

// ==========================================
// 2. FORMAT DATE
// ==========================================

function formatMemberDate(date) {
    return MASFA.formatDate(date);
}

// ==========================================
// 3. DISPLAY TABLE MESSAGE
// ==========================================

function displayTableMessage(message) {

    if (!membersTable) return;

    membersTable.textContent = "";

    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 7;
    cell.textContent = message;

    row.appendChild(cell);
    membersTable.appendChild(row);
}

// ==========================================
// 4. LOAD MEMBERS FROM BACKEND
// ==========================================

async function loadMembers() {

    if (!membersTable) {
        console.error("Members table was not found.");
        return;
    }

    displayTableMessage("Loading members...");

    try {

        const data = await MASFA.apiRequest("/members");

        members = Array.isArray(data.members)
            ? data.members
            : [];

        calculateMemberStatistics();

        searchMembers();

    } catch (error) {

        console.error("Members loading error:", error);

        displayTableMessage(
            "Unable to load members: " + error.message
        );

    }

}

// ==========================================
// 5. CALCULATE MEMBER STATISTICS
// ==========================================

function calculateMemberStatistics() {

    let activeCount = 0;
    let pendingCount = 0;
    let suspendedCount = 0;

    for (let i = 0; i < members.length; i++) {

        const status = String(
            members[i].status || ""
        ).toLowerCase();

        if (status === "active") {
            activeCount++;
        }

        if (status === "pending") {
            pendingCount++;
        }

        if (status === "suspended") {
            suspendedCount++;
        }

    }

    MASFA.displayText("totalMembers", members.length);
    MASFA.displayText("activeMembers", activeCount);
    MASFA.displayText("pendingMembers", pendingCount);
    MASFA.displayText("suspendedMembers", suspendedCount);

}

// ==========================================
// 6. CREATE TABLE CELL
// ==========================================

function createMemberCell(value) {

    const cell = document.createElement("td");

    cell.textContent =
        value === undefined || value === null || value === ""
            ? "N/A"
            : String(value);

    return cell;

}

// ==========================================
// 7. CREATE ACTION BUTTON
// ==========================================

function createMemberButton(label, className, id) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = label;
    button.className = className;
    button.dataset.id = id;

    return button;

}

// ==========================================
// 8. DISPLAY MEMBERS
// ==========================================

function displayMembers(records) {

    if (!membersTable) return;

    membersTable.textContent = "";

    if (records.length === 0) {

        displayTableMessage("No members found.");

        return;

    }

    for (let i = 0; i < records.length; i++) {

        const member = records[i];

        const row = document.createElement("tr");

        const status = String(
            member.status || "pending"
        ).toLowerCase();

        // MEMBER INFORMATION
        row.appendChild(
            createMemberCell(member.name)
        );

        row.appendChild(
            createMemberCell(member.membershipNumber)
        );

        row.appendChild(
            createMemberCell(member.email)
        );

        row.appendChild(
            createMemberCell(member.phone)
        );

        row.appendChild(
            createMemberCell(formatMemberDate(member.createdAt))
        );

        // STATUS
        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");

        statusBadge.className = `member-${status}`;
        statusBadge.textContent = status;

        statusCell.appendChild(statusBadge);

        row.appendChild(statusCell);

        // ACTIONS
        const actionsCell = document.createElement("td");

        actionsCell.appendChild(
            createMemberButton(
                "View",
                "view-member-btn",
                member.id
            )
        );

        if (status === "pending") {

            actionsCell.appendChild(
                createMemberButton(
                    "Approve",
                    "approve-member-btn",
                    member.id
                )
            );

        }

        if (status === "active") {

            actionsCell.appendChild(
                createMemberButton(
                    "Suspend",
                    "suspend-member-btn",
                    member.id
                )
            );

        }

        if (status === "suspended") {

            actionsCell.appendChild(
                createMemberButton(
                    "Activate",
                    "activate-member-btn",
                    member.id
                )
            );

        }

        actionsCell.appendChild(
            createMemberButton(
                "Delete",
                "delete-member-btn",
                member.id
            )
        );

        row.appendChild(actionsCell);

        membersTable.appendChild(row);

    }

}

// ==========================================
// 9. SEARCH AND FILTER MEMBERS
// ==========================================

function searchMembers() {

    const searchValue = memberSearch
        ? memberSearch.value.toLowerCase().trim()
        : "";

    const selectedStatus = memberStatusFilter
        ? memberStatusFilter.value
        : "all";

    const filteredMembers = [];

    for (let i = 0; i < members.length; i++) {

        const member = members[i];

        const matchesSearch =
            String(member.name || "").toLowerCase().includes(searchValue) ||
            String(member.email || "").toLowerCase().includes(searchValue) ||
            String(member.membershipNumber || "").toLowerCase().includes(searchValue) ||
            String(member.phone || "").toLowerCase().includes(searchValue);

        const matchesStatus =
            selectedStatus === "all" ||
            String(member.status || "").toLowerCase() === selectedStatus;

        if (matchesSearch && matchesStatus) {

            filteredMembers.push(member);

        }

    }

    displayMembers(filteredMembers);

}

// ==========================================
// 10. VIEW MEMBER DETAILS
// ==========================================

async function viewMember(id) {

    try {

        const data = await MASFA.apiRequest(
            `/members/${encodeURIComponent(id)}`
        );

        const member = data.member;

        if (!member) {
            throw new Error("Member information was not returned.");
        }

        alert(`
MEMBER DETAILS

Name: ${member.name}
Membership Number: ${member.membershipNumber}
Email: ${member.email}
Phone: ${member.phone}
Status: ${member.status}
Date Joined: ${formatMemberDate(member.createdAt)}
        `);

    } catch (error) {

        console.error("View member error:", error);

        alert(error.message);

    }

}

// ==========================================
// 11. UPDATE MEMBER STATUS
// ==========================================

async function updateMemberStatus(id, newStatus) {

    const confirmed = confirm(
        `Are you sure you want to change this member's status to ${newStatus}?`
    );

    if (!confirmed) return;

    try {

        const data = await MASFA.apiRequest(
            `/members/${encodeURIComponent(id)}`,
            {
                method: "PUT",
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        alert(data.message || "Member status updated.");

        await loadMembers();

    } catch (error) {

        console.error("Member status update error:", error);

        alert(error.message);

    }

}

// ==========================================
// 12. DELETE MEMBER
// ==========================================

async function deleteMember(id) {

    const confirmed = confirm(
        "Are you sure you want to permanently delete this member?"
    );

    if (!confirmed) return;

    try {

        const data = await MASFA.apiRequest(
            `/members/${encodeURIComponent(id)}`,
            {
                method: "DELETE"
            }
        );

        alert(data.message || "Member deleted successfully.");

        await loadMembers();

    } catch (error) {

        console.error("Member deletion error:", error);

        alert(error.message);

    }

}

// ==========================================
// 13. ADD NEW MEMBER
// ==========================================

async function addMember() {

    const name = prompt("Enter member's full name:");

    if (name === null) return;

    if (name.trim().length < 3) {

        alert("Please enter a valid full name.");

        return;

    }

    const email = prompt("Enter member's email:");

    if (email === null) return;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {

        alert("Please enter a valid email address.");

        return;

    }

    const phone = prompt("Enter member's phone number:");

    if (phone === null) return;

    if (!/^[0-9+\-\s()]{9,20}$/.test(phone.trim())) {

        alert("Please enter a valid phone number.");

        return;

    }

    const password = prompt("Enter an initial password (minimum 8 characters):");

    if (password === null) return;

    if (password.length < 8) {

        alert("Password must contain at least 8 characters.");

        return;

    }

    try {

        const data = await MASFA.apiRequest("/members", {

            method: "POST",

            body: JSON.stringify({

                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                password: password

            })

        });

        alert(data.message || "Member registered successfully.");

        await loadMembers();

    } catch (error) {

        console.error("Add member error:", error);

        alert(error.message);

    }

}

// ==========================================
// 14. MEMBER TABLE EVENTS
// ==========================================

if (membersTable) {

    membersTable.addEventListener("click", function(event) {

        const button = event.target.closest("button");

        if (!button || !membersTable.contains(button)) return;

        const id = button.dataset.id;

        if (!id) return;

        if (button.classList.contains("view-member-btn")) {

            viewMember(id);

        } else if (button.classList.contains("approve-member-btn")) {

            updateMemberStatus(id, "active");

        } else if (button.classList.contains("suspend-member-btn")) {

            updateMemberStatus(id, "suspended");

        } else if (button.classList.contains("activate-member-btn")) {

            updateMemberStatus(id, "active");

        } else if (button.classList.contains("delete-member-btn")) {

            deleteMember(id);

        }

    });

}

// ==========================================
// 15. EVENT LISTENERS
// ==========================================

if (memberSearch) {

    memberSearch.addEventListener("input", searchMembers);

}

if (memberStatusFilter) {

    memberStatusFilter.addEventListener("change", searchMembers);

}

if (addMemberBtn) {

    addMemberBtn.addEventListener("click", addMember);

}

// ==========================================
// 16. INITIALIZE MEMBER PAGE
// ==========================================

loadMembers();
