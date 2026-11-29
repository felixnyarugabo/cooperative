
// ==========================================
// MASFA ADMIN CONTRIBUTIONS MANAGEMENT
// ==========================================


// 1. API CONFIGURATION

const API_URL = "http://localhost:5000/api";


// 2. STORE DATA FROM THE BACKEND

let contributions = [];

let members = [];


// ==========================================
// 3. GET HTML ELEMENTS
// ==========================================

const adminName = document.getElementById("adminName");

const totalContributions = document.getElementById("totalContributions");

const monthlyContribution = document.getElementById("monthlyContribution");

const pendingContributions = document.getElementById("pendingContributions");

const contributionsHistory = document.getElementById("contributionsHistory");

const contributionSearch = document.getElementById("contributionSearch");

const contributionFilter = document.getElementById("contributionFilter");


// ==========================================
// 4. API REQUEST FUNCTION
// ==========================================

async function apiRequest(endpoint, options = {}) {

    const response = await fetch(`${API_URL}${endpoint}`, {

        ...options,

        headers: {

            "Content-Type": "application/json",

            ...options.headers

        }

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.message || "The request could not be completed."
        );

    }

    return data;

}


// ==========================================
// 5. FORMAT MONEY
// ==========================================

function formatMoney(amount) {

    return new Intl.NumberFormat("en-KE", {

        style: "currency",

        currency: "KES",

        maximumFractionDigits: 0

    }).format(Number(amount) || 0);

}


// ==========================================
// 6. FORMAT DATE
// ==========================================

function formatDate(date) {

    if (!date) {

        return "Not available";

    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {

        return "Invalid date";

    }

    return parsedDate.toLocaleDateString("en-KE", {

        day: "2-digit",

        month: "short",

        year: "numeric"

    });

}


// ==========================================
// 7. FIND MEMBER INFORMATION
// ==========================================

function findContributionMember(memberId) {

    for (let i = 0; i < members.length; i++) {

        if (String(members[i].id) === String(memberId)) {

            return members[i];

        }

    }

    return null;

}


// ==========================================
// 8. LOAD CONTRIBUTIONS AND MEMBERS
// ==========================================

async function loadContributions() {

    contributionsHistory.innerHTML = "";

    const loadingRow = document.createElement("tr");

    const loadingCell = document.createElement("td");

    loadingCell.colSpan = 8;

    loadingCell.textContent = "Loading contribution records...";

    loadingRow.appendChild(loadingCell);

    contributionsHistory.appendChild(loadingRow);

    try {

        const [contributionData, memberData] = await Promise.all([

            apiRequest("/contributions"),

            apiRequest("/members")

        ]);

        contributions = contributionData.contributions || [];

        members = memberData.members || [];

        calculateContributionStatistics();

        searchContributions();

    } catch (error) {

        console.error("Loading contributions failed:", error);

        contributionsHistory.innerHTML = "";

        const errorRow = document.createElement("tr");

        const errorCell = document.createElement("td");

        errorCell.colSpan = 8;

        errorCell.textContent = error.message;

        errorRow.appendChild(errorCell);

        contributionsHistory.appendChild(errorRow);

    }

}


// ==========================================
// 9. CALCULATE CONTRIBUTION STATISTICS
// ==========================================

function calculateContributionStatistics() {

    let total = 0;

    let monthly = 0;

    let pending = 0;

    const now = new Date();

    const currentYear = now.getFullYear();

    const currentMonth = now.getMonth();

    for (let i = 0; i < contributions.length; i++) {

        const contribution = contributions[i];

        const amount = Number(contribution.amount) || 0;

        const contributionDate = new Date(contribution.date);

        if (contribution.status === "approved") {

            total += amount;

            if (

                !Number.isNaN(contributionDate.getTime()) &&

                contributionDate.getFullYear() === currentYear &&

                contributionDate.getMonth() === currentMonth

            ) {

                monthly += amount;

            }

        }

        if (contribution.status === "pending") {

            pending += amount;

        }

    }

    totalContributions.textContent = formatMoney(total);

    monthlyContribution.textContent = formatMoney(monthly);

    pendingContributions.textContent = formatMoney(pending);

}


// ==========================================
// 10. DISPLAY CONTRIBUTION RECORDS
// ==========================================

function displayContributions(records) {

    contributionsHistory.innerHTML = "";

    if (records.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 8;

        cell.textContent = "No contribution records found.";

        row.appendChild(cell);

        contributionsHistory.appendChild(row);

        return;

    }

    for (let i = 0; i < records.length; i++) {

        const contribution = records[i];

        const member = findContributionMember(contribution.memberId);

        const row = document.createElement("tr");

        const referenceCell = document.createElement("td");

        referenceCell.textContent = contribution.reference || "N/A";

        const nameCell = document.createElement("td");

        nameCell.textContent = member ? member.name : "Unknown member";

        const membershipCell = document.createElement("td");

        membershipCell.textContent = member
            ? member.membershipNumber || "N/A"
            : "N/A";

        const dateCell = document.createElement("td");

        dateCell.textContent = formatDate(contribution.date);

        const descriptionCell = document.createElement("td");

        descriptionCell.textContent = contribution.description || "N/A";

        const amountCell = document.createElement("td");

        amountCell.textContent = formatMoney(contribution.amount);

        const statusCell = document.createElement("td");

        const statusLabel = document.createElement("span");

        statusLabel.className = contribution.status || "pending";

        statusLabel.textContent = contribution.status || "pending";

        statusCell.appendChild(statusLabel);

        const actionsCell = document.createElement("td");

        const viewButton = document.createElement("button");

        viewButton.type = "button";

        viewButton.className = "view-btn";

        viewButton.dataset.id = contribution.id;

        viewButton.textContent = "View";

        actionsCell.appendChild(viewButton);

        if (contribution.status === "pending") {

            const approveButton = document.createElement("button");

            approveButton.type = "button";

            approveButton.className = "approve-btn";

            approveButton.dataset.id = contribution.id;

            approveButton.textContent = "Approve";

            const rejectButton = document.createElement("button");

            rejectButton.type = "button";

            rejectButton.className = "reject-btn";

            rejectButton.dataset.id = contribution.id;

            rejectButton.textContent = "Reject";

            actionsCell.appendChild(approveButton);

            actionsCell.appendChild(rejectButton);

        }

        row.appendChild(referenceCell);

        row.appendChild(nameCell);

        row.appendChild(membershipCell);

        row.appendChild(dateCell);

        row.appendChild(descriptionCell);

        row.appendChild(amountCell);

        row.appendChild(statusCell);

        row.appendChild(actionsCell);

        contributionsHistory.appendChild(row);

    }

}


// ==========================================
// 11. SEARCH AND FILTER CONTRIBUTIONS
// ==========================================

function searchContributions() {

    const searchValue = contributionSearch.value
        .trim()
        .toLowerCase();

    const selectedStatus = contributionFilter.value;

    const filteredContributions = [];

    for (let i = 0; i < contributions.length; i++) {

        const contribution = contributions[i];

        const member = findContributionMember(contribution.memberId);

        const memberName = member
            ? String(member.name || "").toLowerCase()
            : "";

        const membershipNumber = member
            ? String(member.membershipNumber || "").toLowerCase()
            : "";

        const reference = String(
            contribution.reference || ""
        ).toLowerCase();

        const description = String(
            contribution.description || ""
        ).toLowerCase();

        const matchesSearch =

            memberName.includes(searchValue) ||

            membershipNumber.includes(searchValue) ||

            reference.includes(searchValue) ||

            description.includes(searchValue);

        const matchesStatus =

            selectedStatus === "all" ||

            contribution.status === selectedStatus;

        if (matchesSearch && matchesStatus) {

            filteredContributions.push(contribution);

        }

    }

    displayContributions(filteredContributions);

}


// ==========================================
// 12. VIEW CONTRIBUTION DETAILS
// ==========================================

function viewContribution(id) {

    let selectedContribution = null;

    for (let i = 0; i < contributions.length; i++) {

        if (String(contributions[i].id) === String(id)) {

            selectedContribution = contributions[i];

            break;

        }

    }

    if (!selectedContribution) {

        alert("Contribution record not found.");

        return;

    }

    const member = findContributionMember(
        selectedContribution.memberId
    );

    alert(

        "CONTRIBUTION DETAILS\n\n" +

        "Reference: " + selectedContribution.reference + "\n" +

        "Member: " + (member ? member.name : "Unknown member") + "\n" +

        "Membership Number: " +

        (member ? member.membershipNumber : "N/A") + "\n" +

        "Description: " + selectedContribution.description + "\n" +

        "Amount: " + formatMoney(selectedContribution.amount) + "\n" +

        "Date: " + formatDate(selectedContribution.date) + "\n" +

        "Status: " + selectedContribution.status

    );

}


// ==========================================
// 13. APPROVE OR REJECT CONTRIBUTION
// ==========================================

async function updateContributionStatus(id, newStatus) {

    const contribution = contributions.find(item =>

        String(item.id) === String(id)

    );

    if (!contribution) {

        alert("Contribution record not found.");

        return;

    }

    if (contribution.status !== "pending") {

        alert("Only pending contributions can be reviewed.");

        return;

    }

    const confirmed = confirm(

        `Are you sure you want to ${newStatus} this contribution?`

    );

    if (!confirmed) {

        return;

    }

    try {

        const data = await apiRequest(

            `/contributions/${encodeURIComponent(id)}`,

            {

                method: "PUT",

                body: JSON.stringify({

                    status: newStatus

                })

            }

        );

        alert(

            data.message ||

            `Contribution ${newStatus} successfully.`

        );

        await loadContributions();

    } catch (error) {

        console.error("Updating contribution failed:", error);

        alert(error.message);

    }

}


// ==========================================
// 14. HANDLE TABLE BUTTON CLICKS
// ==========================================

contributionsHistory.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-id]");

    if (!button) {

        return;

    }

    const id = button.dataset.id;

    if (button.classList.contains("view-btn")) {

        viewContribution(id);

    }

    else if (button.classList.contains("approve-btn")) {

        updateContributionStatus(id, "approved");

    }

    else if (button.classList.contains("reject-btn")) {

        updateContributionStatus(id, "rejected");

    }

});


// ==========================================
// 15. EVENT LISTENERS
// ==========================================

contributionSearch.addEventListener("input", searchContributions);

contributionFilter.addEventListener("change", searchContributions);


// ==========================================
// 16. INITIALIZE PAGE
// ==========================================

if (adminName) {

    adminName.textContent = "System Administrator";

}

loadContributions();
