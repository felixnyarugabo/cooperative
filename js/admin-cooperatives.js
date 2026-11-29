
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// ADMIN COOPERATIVE MANAGEMENT
// BACKEND CONNECTED
// USES SHARED MAIN.JS FUNCTIONS
// ==========================================

let cooperatives = [];


// ==========================================
// 1. HTML ELEMENTS
// ==========================================

const totalCooperatives = document.getElementById("totalCooperatives");
const activeCooperatives = document.getElementById("activeCooperatives");
const pendingCooperatives = document.getElementById("pendingCooperatives");
const suspendedCooperatives = document.getElementById("suspendedCooperatives");

const cooperativesTable = document.getElementById("cooperativesTable");

const cooperativeSearch = document.getElementById("cooperativeSearch");
const cooperativeStatusFilter = document.getElementById("cooperativeStatusFilter");

const registerCooperativeBtn = document.getElementById("registerCooperativeBtn");


// ==========================================
// 2. FIND COOPERATIVE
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
// 3. DISPLAY TABLE MESSAGE
// ==========================================

function displayCooperativeMessage(message) {

    if (!cooperativesTable) return;

    cooperativesTable.textContent = "";

    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 7;
    cell.textContent = message;

    row.appendChild(cell);

    cooperativesTable.appendChild(row);

}


// ==========================================
// 4. LOAD COOPERATIVES
// ==========================================

async function loadCooperatives() {

    if (!cooperativesTable) {

        console.error("Cooperatives table was not found.");

        return;

    }

    displayCooperativeMessage("Loading cooperatives...");

    try {

        // 1. Get cooperatives from the backend.

        const data = await MASFA.apiRequest("/cooperatives");

        cooperatives = Array.isArray(data.cooperatives)
            ? data.cooperatives
            : [];


        // 2. Request member counts concurrently.

        const memberCountRequests = cooperatives.map(
            async function(cooperative) {

                try {

                    const membersData = await MASFA.apiRequest(
                        `/cooperatives/${encodeURIComponent(cooperative.id)}/members`
                    );

                    return Number(membersData.totalMembers) || 0;

                } catch (error) {

                    console.error(
                        `Could not load members for cooperative ${cooperative.id}:`,
                        error
                    );

                    return 0;

                }

            }
        );


        // 3. Wait for all member-count requests.

        const memberCounts = await Promise.all(
            memberCountRequests
        );


        // 4. Attach member counts to cooperatives.

        for (let i = 0; i < cooperatives.length; i++) {

            cooperatives[i].members = memberCounts[i];

        }


        // 5. Update statistics.

        calculateCooperativeStatistics();


        // 6. Display cooperatives.

        searchCooperatives();

    } catch (error) {

        console.error("Cooperative loading error:", error);

        displayCooperativeMessage(
            "Unable to load cooperatives: " + error.message
        );

    }

}


// ==========================================
// 5. CALCULATE COOPERATIVE STATISTICS
// ==========================================

function calculateCooperativeStatistics() {

    let active = 0;
    let pending = 0;
    let suspended = 0;

    for (let i = 0; i < cooperatives.length; i++) {

        const status = String(
            cooperatives[i].status || ""
        ).toLowerCase();

        if (status === "active") {

            active++;

        } else if (status === "pending") {

            pending++;

        } else if (status === "suspended") {

            suspended++;

        }

    }

    MASFA.displayText("totalCooperatives", cooperatives.length);

    MASFA.displayText("activeCooperatives", active);

    MASFA.displayText("pendingCooperatives", pending);

    MASFA.displayText("suspendedCooperatives", suspended);

}


// ==========================================
// 6. CREATE TABLE CELL
// ==========================================

function createCooperativeCell(value) {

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

function createCooperativeButton(label, className, id) {

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = label;

    button.className = className;

    button.dataset.id = id;

    return button;

}


// ==========================================
// 8. DISPLAY COOPERATIVES
// ==========================================

function displayCooperatives(records) {

    if (!cooperativesTable) return;

    cooperativesTable.textContent = "";

    if (records.length === 0) {

        displayCooperativeMessage("No cooperatives found.");

        return;

    }

    for (let i = 0; i < records.length; i++) {

        const cooperative = records[i];

        const row = document.createElement("tr");


        // COOPERATIVE STATUS

        const status = String(
            cooperative.status || "active"
        ).toLowerCase();


        // NAME

        row.appendChild(
            createCooperativeCell(cooperative.name)
        );


        // REGISTRATION NUMBER

        row.appendChild(
            createCooperativeCell(cooperative.registrationNumber)
        );


        // LOCATION

        row.appendChild(
            createCooperativeCell(cooperative.location)
        );


        // MEMBER COUNT

        row.appendChild(
            createCooperativeCell(cooperative.members ?? 0)
        );


        // DATE REGISTERED

        row.appendChild(
            createCooperativeCell(
                MASFA.formatDate(cooperative.createdAt)
            )
        );


        // STATUS

        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");

        statusBadge.className = `cooperative-${status}`;

        statusBadge.textContent = status;

        statusCell.appendChild(statusBadge);

        row.appendChild(statusCell);


        // ACTIONS

        const actionsCell = document.createElement("td");

        actionsCell.appendChild(
            createCooperativeButton(
                "View",
                "view-cooperative-btn",
                cooperative.id
            )
        );

        actionsCell.appendChild(
            createCooperativeButton(
                "Edit",
                "edit-cooperative-btn",
                cooperative.id
            )
        );

        actionsCell.appendChild(
            createCooperativeButton(
                "Change Status",
                "change-cooperative-status-btn",
                cooperative.id
            )
        );

        actionsCell.appendChild(
            createCooperativeButton(
                "Delete",
                "delete-cooperative-btn",
                cooperative.id
            )
        );

        row.appendChild(actionsCell);

        cooperativesTable.appendChild(row);

    }

}


// ==========================================
// 9. SEARCH AND FILTER COOPERATIVES
// ==========================================

function searchCooperatives() {

    const searchValue = cooperativeSearch
        ? cooperativeSearch.value.toLowerCase().trim()
        : "";

    const selectedStatus = cooperativeStatusFilter
        ? cooperativeStatusFilter.value
        : "all";

    const filteredCooperatives = [];

    for (let i = 0; i < cooperatives.length; i++) {

        const cooperative = cooperatives[i];

        const matchesSearch =
            String(cooperative.name || "").toLowerCase().includes(searchValue) ||

            String(cooperative.registrationNumber || "").toLowerCase().includes(searchValue) ||

            String(cooperative.location || "").toLowerCase().includes(searchValue);

        const matchesStatus =
            selectedStatus === "all" ||
            String(cooperative.status || "").toLowerCase() === selectedStatus;

        if (matchesSearch && matchesStatus) {

            filteredCooperatives.push(cooperative);

        }

    }

    displayCooperatives(filteredCooperatives);

}


// ==========================================
// 10. REGISTER COOPERATIVE
// ==========================================

async function registerCooperative() {

    const name = prompt("Enter cooperative name:");

    if (name === null) return;

    if (name.trim().length < 3) {

        alert("Cooperative name must contain at least 3 characters.");

        return;

    }


    const registrationNumber = prompt(
        "Enter cooperative registration number:"
    );

    if (registrationNumber === null) return;

    if (!registrationNumber.trim()) {

        alert("Registration number is required.");

        return;

    }


    const location = prompt("Enter cooperative location:");

    if (location === null) return;

    if (!location.trim()) {

        alert("Cooperative location is required.");

        return;

    }


    try {

        const data = await MASFA.apiRequest("/cooperatives", {

            method: "POST",

            body: JSON.stringify({

                name: name.trim(),

                registrationNumber: registrationNumber.trim(),

                location: location.trim()

            })

        });

        alert(
            data.message || "Cooperative registered successfully."
        );

        await loadCooperatives();

    } catch (error) {

        console.error("Register cooperative error:", error);

        alert(error.message);

    }

}


// ==========================================
// 11. VIEW COOPERATIVE
// ==========================================

async function viewCooperative(id) {

    try {

        const data = await MASFA.apiRequest(
            `/cooperatives/${encodeURIComponent(id)}`
        );

        const cooperative = data.cooperative;

        if (!cooperative) {

            throw new Error(
                "Cooperative information was not returned."
            );

        }


        const membersData = await MASFA.apiRequest(
            `/cooperatives/${encodeURIComponent(id)}/members`
        );


        alert(

            "COOPERATIVE DETAILS\n\n" +

            "Name: " +
            cooperative.name + "\n" +

            "Registration Number: " +
            cooperative.registrationNumber + "\n" +

            "Location: " +
            cooperative.location + "\n" +

            "Members: " +
            (membersData.totalMembers || 0) + "\n" +

            "Date Registered: " +
            MASFA.formatDate(cooperative.createdAt) + "\n" +

            "Status: " +
            cooperative.status

        );

    } catch (error) {

        console.error("View cooperative error:", error);

        alert(error.message);

    }

}


// ==========================================
// 12. EDIT COOPERATIVE
// ==========================================

async function editCooperative(id) {

    const cooperative = findCooperative(id);

    if (!cooperative) {

        alert("Cooperative not found.");

        return;

    }


    const name = prompt(
        "Enter cooperative name:",
        cooperative.name
    );

    if (name === null) return;

    if (!name.trim()) {

        alert("Cooperative name is required.");

        return;

    }


    const registrationNumber = prompt(
        "Enter registration number:",
        cooperative.registrationNumber || ""
    );

    if (registrationNumber === null) return;

    if (!registrationNumber.trim()) {

        alert("Registration number is required.");

        return;

    }


    const location = prompt(
        "Enter cooperative location:",
        cooperative.location || ""
    );

    if (location === null) return;

    if (!location.trim()) {

        alert("Cooperative location is required.");

        return;

    }


    try {

        const data = await MASFA.apiRequest(
            `/cooperatives/${encodeURIComponent(id)}`,
            {

                method: "PUT",

                body: JSON.stringify({

                    name: name.trim(),

                    registrationNumber: registrationNumber.trim(),

                    location: location.trim()

                })

            }
        );

        alert(
            data.message || "Cooperative updated successfully."
        );

        await loadCooperatives();

    } catch (error) {

        console.error("Edit cooperative error:", error);

        alert(error.message);

    }

}


// ==========================================
// 13. CHANGE COOPERATIVE STATUS
// ==========================================

async function changeCooperativeStatus(id) {

    const cooperative = findCooperative(id);

    if (!cooperative) {

        alert("Cooperative not found.");

        return;

    }


    const newStatus = prompt(

        "Choose the new status:\n\nactive\npending\nsuspended",

        cooperative.status

    );

    if (newStatus === null) return;


    const status = newStatus.trim().toLowerCase();

    const allowedStatuses = [
        "active",
        "pending",
        "suspended"
    ];

    let validStatus = false;

    for (let i = 0; i < allowedStatuses.length; i++) {

        if (status === allowedStatuses[i]) {

            validStatus = true;

            break;

        }

    }


    if (!validStatus) {

        alert(
            "Invalid status. Use active, pending or suspended."
        );

        return;

    }


    try {

        const data = await MASFA.apiRequest(
            `/cooperatives/${encodeURIComponent(id)}`,
            {

                method: "PUT",

                body: JSON.stringify({

                    status: status

                })

            }
        );

        alert(
            data.message || "Cooperative status updated."
        );

        await loadCooperatives();

    } catch (error) {

        console.error("Status update error:", error);

        alert(error.message);

    }

}


// ==========================================
// 14. DELETE COOPERATIVE
// ==========================================

async function deleteCooperative(id) {

    const cooperative = findCooperative(id);

    if (!cooperative) {

        alert("Cooperative not found.");

        return;

    }


    const confirmed = confirm(

        `Are you sure you want to delete ${cooperative.name}?\n\nThis action cannot be undone.`

    );

    if (!confirmed) return;


    try {

        const data = await MASFA.apiRequest(
            `/cooperatives/${encodeURIComponent(id)}`,
            {

                method: "DELETE"

            }
        );

        alert(
            data.message || "Cooperative deleted successfully."
        );

        await loadCooperatives();

    } catch (error) {

        console.error("Delete cooperative error:", error);

        alert(error.message);

    }

}


// ==========================================
// 15. EVENT LISTENERS
// ==========================================

if (cooperativeSearch) {

    cooperativeSearch.addEventListener(
        "input",
        searchCooperatives
    );

}


if (cooperativeStatusFilter) {

    cooperativeStatusFilter.addEventListener(
        "change",
        searchCooperatives
    );

}


if (registerCooperativeBtn) {

    registerCooperativeBtn.addEventListener(
        "click",
        registerCooperative
    );

}


// ==========================================
// 16. TABLE EVENT DELEGATION
// ==========================================

if (cooperativesTable) {

    cooperativesTable.addEventListener(
        "click",
        function(event) {

            const button = event.target.closest("button");

            if (!button || !cooperativesTable.contains(button)) return;

            const id = button.dataset.id;

            if (!id) return;


            if (button.classList.contains("view-cooperative-btn")) {

                viewCooperative(id);

            } else if (button.classList.contains("edit-cooperative-btn")) {

                editCooperative(id);

            } else if (button.classList.contains("change-cooperative-status-btn")) {

                changeCooperativeStatus(id);

            } else if (button.classList.contains("delete-cooperative-btn")) {

                deleteCooperative(id);

            }

        }
    );

}


// ==========================================
// 17. INITIALIZE COOPERATIVE MANAGEMENT
// ==========================================

loadCooperatives();
