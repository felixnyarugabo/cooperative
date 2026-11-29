
// ==========================================
// MASFA MEMBER REGISTRATION APPROVALS
// ==========================================


// 1. GET HTML ELEMENTS

const applicationsTable = document.getElementById("applicationsTable");

const applicationSearch = document.getElementById("applicationSearch");

const applicationStatusFilter = document.getElementById(
    "applicationStatusFilter"
);

const totalApplications = document.getElementById("totalApplications");

const pendingApplications = document.getElementById("pendingApplications");

const approvedApplications = document.getElementById("approvedApplications");

const rejectedApplications = document.getElementById("rejectedApplications");


// 2. STORE APPLICATIONS

let applications = [];


// 3. LOAD APPLICATIONS

async function loadApplications() {

    try {

        applicationsTable.innerHTML = `
            <tr>
                <td colspan="7">Loading applications...</td>
            </tr>
        `;

        const data = await MASFA.apiRequest("/members");

        applications = data.members || [];

        updateApplicationSummary();

        displayApplications(applications);

    } catch (error) {

        console.error("Load applications error:", error);

        applicationsTable.innerHTML = `
            <tr>
                <td colspan="7">Unable to load applications.</td>
            </tr>
        `;

    }

}


// 4. UPDATE SUMMARY

function updateApplicationSummary() {

    totalApplications.textContent = applications.length;

    pendingApplications.textContent = applications.filter(
        member => member.status === "pending"
    ).length;

    approvedApplications.textContent = applications.filter(
        member => member.status === "active"
    ).length;

    rejectedApplications.textContent = applications.filter(
        member => member.status === "rejected"
    ).length;

}


// 5. CONVERT STATUS INTO A FRIENDLY NAME

function getStatusLabel(status) {

    if (status === "active") {
        return "Approved";
    }

    if (status === "pending") {
        return "Pending";
    }

    if (status === "rejected") {
        return "Rejected";
    }

    if (status === "suspended") {
        return "Suspended";
    }

    return status || "Unknown";

}


// 6. DISPLAY APPLICATIONS

function displayApplications(records) {

    applicationsTable.innerHTML = "";

    if (records.length === 0) {

        applicationsTable.innerHTML = `
            <tr>
                <td colspan="7">No applications found.</td>
            </tr>
        `;

        return;

    }

    records.forEach((member, index) => {

        const row = document.createElement("tr");

        const nameCell = createCell(member.name || "Not provided");

        const emailCell = createCell(member.email || "Not provided");

        const phoneCell = createCell(member.phone || "Not provided");

        const dateCell = createCell(
            MASFA.formatDate(member.createdAt)
        );

        const statusCell = createCell(
            getStatusLabel(member.status)
        );

        const actionCell = document.createElement("td");

        const actions = document.createElement("div");

        actions.className = "approval-actions";


        // VIEW DETAILS BUTTON

        const detailsButton = createActionButton(
            "View Details",
            "details",
            member.id,
            "details-btn"
        );

        actions.appendChild(detailsButton);


        // SHOW REVIEW BUTTONS ONLY FOR PENDING APPLICATIONS

        if (member.status === "pending") {

            const approveButton = createActionButton(
                "Approve",
                "approve",
                member.id,
                "approve-btn"
            );

            const rejectButton = createActionButton(
                "Reject",
                "reject",
                member.id,
                "reject-btn"
            );

            const correctionButton = createActionButton(
                "Request Correction",
                "correction",
                member.id,
                "correction-btn"
            );

            actions.appendChild(approveButton);

            actions.appendChild(rejectButton);

            actions.appendChild(correctionButton);

        }

        actionCell.appendChild(actions);


        // ADD CELLS TO ROW

        row.appendChild(createCell(index + 1));

        row.appendChild(nameCell);

        row.appendChild(emailCell);

        row.appendChild(phoneCell);

        row.appendChild(dateCell);

        row.appendChild(statusCell);

        row.appendChild(actionCell);

        applicationsTable.appendChild(row);

    });

}


// 7. CREATE TABLE CELL

function createCell(value) {

    const cell = document.createElement("td");

    cell.textContent = value;

    return cell;

}


// 8. CREATE ACTION BUTTON

function createActionButton(label, action, id, className) {

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = label;

    button.dataset.action = action;

    button.dataset.id = id;

    button.className = className;

    return button;

}


// 9. SEARCH AND FILTER

function filterApplications() {

    const searchValue = applicationSearch.value.toLowerCase().trim();

    const selectedStatus = applicationStatusFilter.value;

    const filtered = applications.filter(member => {

        const matchesSearch =
            (member.name || "").toLowerCase().includes(searchValue) ||
            (member.email || "").toLowerCase().includes(searchValue) ||
            (member.phone || "").toLowerCase().includes(searchValue);

        const matchesStatus =
            selectedStatus === "all" ||
            member.status === selectedStatus;

        return matchesSearch && matchesStatus;

    });

    displayApplications(filtered);

}


// 10. VIEW APPLICATION DETAILS

function viewApplication(id) {

    const member = applications.find(
        item => String(item.id) === String(id)
    );

    if (!member) {

        alert("Application not found.");

        return;

    }

    alert(
        "MEMBER REGISTRATION DETAILS\n\n" +
        "Name: " + (member.name || "Not provided") + "\n" +
        "Email: " + (member.email || "Not provided") + "\n" +
        "Phone: " + (member.phone || "Not provided") + "\n" +
        "Status: " + getStatusLabel(member.status) + "\n" +
        "Date Applied: " + MASFA.formatDate(member.createdAt)
    );

}



// ==========================================
// 11. APPROVE APPLICATION
// ==========================================

async function approveApplication(id) {

    const member = applications.find(
        item => String(item.id) === String(id)
    );

    if (!member) {
        alert("Application not found.");
        return;
    }

    if (member.status !== "pending") {
        alert("This application is not pending.");
        return;
    }

    const confirmed = confirm(
        "Approve registration for " +
        (member.name || "this applicant") +
        "?"
    );

    if (!confirmed) return;

    try {

        await MASFA.apiRequest(
            "/members/" + id + "/approve",
            {
                method: "PUT",
                body: JSON.stringify({})
            }
        );

        alert("Member registration approved successfully.");

        await loadApplications();

    } catch (error) {

        console.error("Approval error:", error);

        alert(error.message || "Unable to approve this application.");

    }

}


// ==========================================
// 12. REJECT APPLICATION
// ==========================================

async function rejectApplication(id) {

    const member = applications.find(
        item => String(item.id) === String(id)
    );

    if (!member) {
        alert("Application not found.");
        return;
    }

    if (member.status !== "pending") {
        alert("This application is not pending.");
        return;
    }

    const reason = prompt(
        "Enter the reason for rejecting " +
        (member.name || "this application") + ":"
    );

    if (reason === null) return;

    if (!reason.trim()) {
        alert("Please provide a rejection reason.");
        return;
    }

    try {

        await MASFA.apiRequest(
            "/members/" + id + "/reject",
            {
                method: "PUT",
                body: JSON.stringify({
                    reason: reason.trim()
                })
            }
        );

        alert("Member application rejected successfully.");

        await loadApplications();

    } catch (error) {

        console.error("Rejection error:", error);

        alert(error.message || "Unable to reject this application.");

    }

}


// ==========================================
// 13. REQUEST CORRECTION
// ==========================================

async function requestCorrection(id) {

    const member = applications.find(
        item => String(item.id) === String(id)
    );

    if (!member) {
        alert("Application not found.");
        return;
    }

    if (member.status !== "pending") {
        alert("This application is not pending.");
        return;
    }

    const message = prompt(
        "Enter the correction message for " +
        (member.name || "this applicant") + ":"
    );

    if (message === null) return;

    if (!message.trim()) {
        alert("Please enter a correction message.");
        return;
    }

    try {

        await MASFA.apiRequest(
            "/members/" + id + "/request-correction",
            {
                method: "PUT",
                body: JSON.stringify({
                    message: message.trim()
                })
            }
        );

        alert("Correction request sent successfully.");

        await loadApplications();

    } catch (error) {

        console.error("Correction request error:", error);

        alert(error.message || "Unable to send correction request.");

    }

}



// 14. HANDLE TABLE ACTIONS

applicationsTable.addEventListener("click", function (event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    const id = button.dataset.id;

    if (action === "details") {

        viewApplication(id);

    }

    else if (action === "approve") {

        approveApplication(id);

    }

    else if (action === "reject") {

        rejectApplication(id);

    }

    else if (action === "correction") {

        requestCorrection(id);

    }

});


// 15. SEARCH EVENTS

applicationSearch.addEventListener("input", filterApplications);

applicationStatusFilter.addEventListener("change", filterApplications);


// 16. START PAGE

loadApplications();
