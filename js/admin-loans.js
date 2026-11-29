
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// ADMIN LOAN MANAGEMENT
// BACKEND CONNECTED
// ==========================================

const API_URL = "http://localhost:5000/api";

// ==========================================
// 1. HTML ELEMENTS
// ==========================================

const totalApplications = document.getElementById("totalApplications");
const pendingApplications = document.getElementById("pendingApplications");
const approvedLoans = document.getElementById("approvedLoans");
const totalLoanAmount = document.getElementById("totalLoanAmount");

const loanSearch = document.getElementById("loanSearch");
const loanStatusFilter = document.getElementById("loanStatusFilter");

const loanApplicationsTable = document.getElementById("loanApplicationsTable");

// ==========================================
// 2. DATA
// ==========================================

let loans = [];
let members = [];

// ==========================================
// 3. API REQUEST FUNCTION
// ==========================================

async function apiRequest(url, options = {}) {

    const response = await fetch(`${API_URL}${url}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const text = await response.text();

    let data = {};

    try {
        data = text ? JSON.parse(text) : {};
    } catch (error) {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
        throw new Error(data.message || "Request failed.");
    }

    return data;

}

// ==========================================
// 4. LOAD LOANS AND MEMBERS
// ==========================================

async function loadLoans() {

    try {

        if (loanApplicationsTable) {

            loanApplicationsTable.innerHTML = `
                <tr>
                    <td colspan="8">Loading loan applications...</td>
                </tr>
            `;

        }

        const [loanData, memberData] = await Promise.all([

            apiRequest("/loans"),

            apiRequest("/members")

        ]);

        loans = loanData.loans || [];

        members = memberData.members || [];

        updateDashboard();

        displayLoans();

        console.log("Loan applications loaded successfully.");

    } catch (error) {

        console.error("Loading loans failed:", error);

        if (loanApplicationsTable) {

            loanApplicationsTable.innerHTML = `
                <tr>
                    <td colspan="8">
                        Unable to load loan applications.
                    </td>
                </tr>
            `;

        }

        alert(error.message);

    }

}

// ==========================================
// 5. FIND MEMBER
// ==========================================

function getMember(memberId) {

    for (let i = 0; i < members.length; i++) {

        if (String(members[i].id) === String(memberId)) {

            return members[i];

        }

    }

    return null;

}

// ==========================================
// 6. FIND LOAN
// ==========================================

function getLoan(loanId) {

    for (let i = 0; i < loans.length; i++) {

        if (String(loans[i].id) === String(loanId)) {

            return loans[i];

        }

    }

    return null;

}

// ==========================================
// 7. FORMAT MONEY
// ==========================================

function formatMoney(amount) {

    return new Intl.NumberFormat("en-KE", {

        style: "currency",

        currency: "KES",

        minimumFractionDigits: 2

    }).format(Number(amount) || 0);

}

// ==========================================
// 8. FORMAT DATE
// ==========================================

function formatDate(date) {

    if (!date) {
        return "N/A";
    }

    const formattedDate = new Date(date);

    if (Number.isNaN(formattedDate.getTime())) {
        return "Invalid date";
    }

    return formattedDate.toLocaleDateString("en-KE", {

        day: "2-digit",

        month: "short",

        year: "numeric"

    });

}

// ==========================================
// 9. UPDATE DASHBOARD STATISTICS
// ==========================================

function updateDashboard() {

    let total = 0;

    let pending = 0;

    let approved = 0;

    let approvedAmount = 0;

    for (let i = 0; i < loans.length; i++) {

        const loan = loans[i];

        const status = String(loan.status || "").toLowerCase();

        total++;

        if (status === "pending") {

            pending++;

        }

        if (
            status === "approved" ||
            status === "disbursed" ||
            status === "closed"
        ) {

            approved++;

            approvedAmount += Number(loan.principal) || 0;

        }

    }

    if (totalApplications) {
        totalApplications.textContent = total;
    }

    if (pendingApplications) {
        pendingApplications.textContent = pending;
    }

    if (approvedLoans) {
        approvedLoans.textContent = approved;
    }

    if (totalLoanAmount) {
        totalLoanAmount.textContent = formatMoney(approvedAmount);
    }

}

// ==========================================
// 10. DISPLAY LOANS
// ==========================================

function displayLoans() {

    if (!loanApplicationsTable) {
        return;
    }

    const searchValue = loanSearch
        ? loanSearch.value.trim().toLowerCase()
        : "";

    const selectedStatus = loanStatusFilter
        ? loanStatusFilter.value.toLowerCase()
        : "all";

    const filteredLoans = [];

    // Search and filter loans manually

    for (let i = 0; i < loans.length; i++) {

        const loan = loans[i];

        const member = getMember(loan.memberId);

        const memberName = member
            ? String(member.name || "").toLowerCase()
            : "";

        const membershipNumber = member
            ? String(member.membershipNumber || "").toLowerCase()
            : "";

        const reference = String(loan.reference || "").toLowerCase();

        const purpose = String(loan.purpose || "").toLowerCase();

        const status = String(loan.status || "").toLowerCase();

        const matchesSearch =
            memberName.includes(searchValue) ||
            membershipNumber.includes(searchValue) ||
            reference.includes(searchValue) ||
            purpose.includes(searchValue);

        const matchesStatus =
            selectedStatus === "all" ||
            status === selectedStatus;

        if (matchesSearch && matchesStatus) {

            filteredLoans.push(loan);

        }

    }

    // No matching loans

    if (filteredLoans.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 8;

        cell.textContent = "No loan applications found.";

        row.appendChild(cell);

        loanApplicationsTable.innerHTML = "";

        loanApplicationsTable.appendChild(row);

        return;

    }

    loanApplicationsTable.innerHTML = "";

    // Display matching loans

    for (let i = 0; i < filteredLoans.length; i++) {

        const loan = filteredLoans[i];

        const member = getMember(loan.memberId);

        const row = document.createElement("tr");

        // Reference

        const referenceCell = document.createElement("td");

        referenceCell.textContent = loan.reference || loan.id;

        // Member name

        const nameCell = document.createElement("td");

        nameCell.textContent = member
            ? member.name
            : "Unknown Member";

        // Membership number

        const membershipCell = document.createElement("td");

        membershipCell.textContent = member
            ? member.membershipNumber || "N/A"
            : "N/A";

        // Principal

        const amountCell = document.createElement("td");

        amountCell.textContent = formatMoney(loan.principal);

        // Repayment period

        const termCell = document.createElement("td");

        termCell.textContent = `${loan.termMonths || 0} Months`;

        // Application date

        const dateCell = document.createElement("td");

        dateCell.textContent = formatDate(loan.date);

        // Status

        const statusCell = document.createElement("td");

        statusCell.textContent = String(loan.status || "unknown").toUpperCase();

        // Actions

        const actionsCell = document.createElement("td");

        const viewButton = document.createElement("button");

        viewButton.textContent = "View";

        viewButton.dataset.action = "view";

        viewButton.dataset.id = loan.id;

        actionsCell.appendChild(viewButton);

        const status = String(loan.status || "").toLowerCase();

        if (status === "pending") {

            const approveButton = document.createElement("button");

            approveButton.textContent = "Approve";

            approveButton.dataset.action = "approve";

            approveButton.dataset.id = loan.id;

            const rejectButton = document.createElement("button");

            rejectButton.textContent = "Reject";

            rejectButton.dataset.action = "reject";

            rejectButton.dataset.id = loan.id;

            actionsCell.appendChild(approveButton);

            actionsCell.appendChild(rejectButton);

        }

        if (status === "approved") {

            const disburseButton = document.createElement("button");

            disburseButton.textContent = "Disburse";

            disburseButton.dataset.action = "disburse";

            disburseButton.dataset.id = loan.id;

            actionsCell.appendChild(disburseButton);

        }

        // Add cells to row

        row.appendChild(referenceCell);

        row.appendChild(nameCell);

        row.appendChild(membershipCell);

        row.appendChild(amountCell);

        row.appendChild(termCell);

        row.appendChild(dateCell);

        row.appendChild(statusCell);

        row.appendChild(actionsCell);

        loanApplicationsTable.appendChild(row);

    }

}

// ==========================================
// 11. VIEW LOAN DETAILS
// ==========================================

function viewLoan(loanId) {

    const loan = getLoan(loanId);

    if (!loan) {

        alert("Loan application not found.");

        return;

    }

    const member = getMember(loan.memberId);

    const details = `
LOAN APPLICATION DETAILS

Reference: ${loan.reference || "N/A"}

Member: ${member ? member.name : "Unknown Member"}

Membership Number: ${member ? member.membershipNumber || "N/A" : "N/A"}

Principal: ${formatMoney(loan.principal)}

Interest Rate: ${loan.interestRate}%

Interest: ${formatMoney(loan.interest)}

Total Payable: ${formatMoney(loan.totalPayable)}

Balance: ${formatMoney(loan.balance)}

Repayment Period: ${loan.termMonths} Months

Purpose: ${loan.purpose || "Not provided"}

Status: ${loan.status}

Date Applied: ${formatDate(loan.date)}

Reviewed At: ${formatDate(loan.reviewedAt)}

Disbursed At: ${formatDate(loan.disbursedAt)}
    `;

    alert(details);

}

// ==========================================
// 12. REVIEW LOAN APPLICATION
// ==========================================

async function reviewLoan(loanId, status) {

    if (status !== "approved" && status !== "rejected") {

        alert("Invalid loan review status.");

        return;

    }

    const action = status === "approved"
        ? "approve"
        : "reject";

    const confirmed = confirm(
        `Are you sure you want to ${action} this loan application?`
    );

    if (!confirmed) {
        return;
    }

    try {

        const data = await apiRequest(
            `/loans/${encodeURIComponent(loanId)}/review`,
            {
                method: "PUT",

                body: JSON.stringify({
                    status: status
                })
            }
        );

        alert(data.message || `Loan ${status} successfully.`);

        await loadLoans();

    } catch (error) {

        console.error("Loan review failed:", error);

        alert(error.message);

    }

}

// ==========================================
// 13. DISBURSE APPROVED LOAN
// ==========================================

async function disburseLoan(loanId) {

    const confirmed = confirm(
        "Are you sure you want to disburse this approved loan?"
    );

    if (!confirmed) {
        return;
    }

    try {

        const data = await apiRequest(
            `/loans/${encodeURIComponent(loanId)}/disburse`,
            {
                method: "PUT"
            }
        );

        alert(data.message || "Loan disbursed successfully.");

        await loadLoans();

    } catch (error) {

        console.error("Loan disbursement failed:", error);

        alert(error.message);

    }

}

// ==========================================
// 14. HANDLE TABLE ACTIONS
// ==========================================

if (loanApplicationsTable) {

    loanApplicationsTable.addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) {
            return;
        }

        const action = button.dataset.action;

        const loanId = button.dataset.id;

        if (!loanId) {
            return;
        }

        if (action === "view") {

            viewLoan(loanId);

        }

        if (action === "approve") {

            reviewLoan(loanId, "approved");

        }

        if (action === "reject") {

            reviewLoan(loanId, "rejected");

        }

        if (action === "disburse") {

            disburseLoan(loanId);

        }

    });

}

// ==========================================
// 15. SEARCH LOANS
// ==========================================

if (loanSearch) {

    loanSearch.addEventListener("input", displayLoans);

}

// ==========================================
// 16. FILTER LOANS
// ==========================================

if (loanStatusFilter) {

    loanStatusFilter.addEventListener("change", displayLoans);

}

// ==========================================
// 17. INITIALIZE PAGE
// ==========================================

loadLoans();
