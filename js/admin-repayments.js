
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// ADMIN REPAYMENT MANAGEMENT
// BACKEND CONNECTED
// ==========================================

const API_URL = "http://localhost:5000/api";

// ==========================================
// 1. HTML ELEMENTS
// ==========================================

const adminName = document.getElementById("adminName");

const totalRepayments = document.getElementById("totalRepayments");
const monthlyRepayments = document.getElementById("monthlyRepayments");
const pendingRepayments = document.getElementById("pendingRepayments");
const outstandingBalance = document.getElementById("outstandingBalance");

const repaymentSearch = document.getElementById("repaymentSearch");
const repaymentStatusFilter = document.getElementById("repaymentStatusFilter");

const repaymentsTable = document.getElementById("repaymentsTable");

// ==========================================
// 2. DATA
// ==========================================

let repayments = [];
let members = [];
let loans = [];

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
// 4. LOAD REPAYMENTS, MEMBERS AND LOANS
// ==========================================

async function loadRepayments() {

    try {

        if (repaymentsTable) {

            repaymentsTable.innerHTML = `
                <tr>
                    <td colspan="9">Loading repayment records...</td>
                </tr>
            `;

        }

        const [repaymentData, memberData, loanData] = await Promise.all([

            apiRequest("/repayments"),

            apiRequest("/members"),

            apiRequest("/loans")

        ]);

        repayments = repaymentData.repayments || [];

        members = memberData.members || [];

        loans = loanData.loans || [];

        calculateRepaymentStatistics();

        searchRepayments();

        console.log("Repayment records loaded successfully.");

    } catch (error) {

        console.error("Loading repayments failed:", error);

        if (repaymentsTable) {

            repaymentsTable.innerHTML = `
                <tr>
                    <td colspan="9">
                        Unable to load repayment records.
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
// 7. FIND REPAYMENT
// ==========================================

function getRepayment(repaymentId) {

    for (let i = 0; i < repayments.length; i++) {

        if (String(repayments[i].id) === String(repaymentId)) {

            return repayments[i];

        }

    }

    return null;

}

// ==========================================
// 8. FORMAT MONEY
// ==========================================

function formatMoney(amount) {

    return new Intl.NumberFormat("en-KE", {

        style: "currency",

        currency: "KES",

        minimumFractionDigits: 2

    }).format(Number(amount) || 0);

}

// ==========================================
// 9. FORMAT DATE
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
// 10. CALCULATE REPAYMENT STATISTICS
// ==========================================

function calculateRepaymentStatistics() {

    let totalAmount = 0;

    let monthlyAmount = 0;

    let pendingCount = 0;

    let totalOutstanding = 0;

    const currentMonth = new Date().getMonth();

    const currentYear = new Date().getFullYear();

    // Calculate approved repayment amounts

    for (let i = 0; i < repayments.length; i++) {

        const repayment = repayments[i];

        const status = String(repayment.status || "").toLowerCase();

        if (status === "approved") {

            const amount = Number(repayment.amount) || 0;

            totalAmount += amount;

            const paymentDate = new Date(repayment.date);

            if (
                !Number.isNaN(paymentDate.getTime()) &&
                paymentDate.getMonth() === currentMonth &&
                paymentDate.getFullYear() === currentYear
            ) {

                monthlyAmount += amount;

            }

        }

        if (status === "pending") {

            pendingCount++;

        }

    }

    // Calculate outstanding balances on disbursed loans

    for (let i = 0; i < loans.length; i++) {

        const loan = loans[i];

        const status = String(loan.status || "").toLowerCase();

        if (status === "disbursed") {

            totalOutstanding += Number(loan.balance) || 0;

        }

    }

    // Update dashboard

    if (totalRepayments) {

        totalRepayments.textContent = formatMoney(totalAmount);

    }

    if (monthlyRepayments) {

        monthlyRepayments.textContent = formatMoney(monthlyAmount);

    }

    if (pendingRepayments) {

        pendingRepayments.textContent = pendingCount;

    }

    if (outstandingBalance) {

        outstandingBalance.textContent = formatMoney(totalOutstanding);

    }

}

// ==========================================
// 11. DISPLAY REPAYMENTS
// ==========================================

function displayRepayments(records) {

    if (!repaymentsTable) {

        return;

    }

    repaymentsTable.innerHTML = "";

    if (records.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 9;

        cell.textContent = "No repayment records found.";

        row.appendChild(cell);

        repaymentsTable.appendChild(row);

        return;

    }

    for (let i = 0; i < records.length; i++) {

        const repayment = records[i];

        const member = getMember(repayment.memberId);

        const loan = getLoan(repayment.loanId);

        const row = document.createElement("tr");

        // Transaction reference

        const referenceCell = document.createElement("td");

        referenceCell.textContent = repayment.reference || repayment.id;

        // Member name

        const memberCell = document.createElement("td");

        memberCell.textContent = member
            ? member.name
            : "Unknown Member";

        // Membership number

        const membershipCell = document.createElement("td");

        membershipCell.textContent = member
            ? member.membershipNumber || "N/A"
            : "N/A";

        // Loan reference

        const loanCell = document.createElement("td");

        loanCell.textContent = loan
            ? loan.reference || loan.id
            : "Unknown Loan";

        // Amount

        const amountCell = document.createElement("td");

        amountCell.textContent = formatMoney(repayment.amount);

        // Payment method

        const methodCell = document.createElement("td");

        methodCell.textContent = repayment.method || "Cash";

        // Payment date

        const dateCell = document.createElement("td");

        dateCell.textContent = formatDate(repayment.date);

        // Status and actions

        const statusCell = document.createElement("td");

        const status = String(repayment.status || "unknown").toLowerCase();

        statusCell.textContent = status.toUpperCase();

        const actionsCell = document.createElement("td");

        const viewButton = document.createElement("button");

        viewButton.textContent = "View";

        viewButton.dataset.action = "view";

        viewButton.dataset.id = repayment.id;

        actionsCell.appendChild(viewButton);

        // Only pending repayments can be reviewed

        if (status === "pending") {

            const approveButton = document.createElement("button");

            approveButton.textContent = "Approve";

            approveButton.dataset.action = "approve";

            approveButton.dataset.id = repayment.id;

            const rejectButton = document.createElement("button");

            rejectButton.textContent = "Reject";

            rejectButton.dataset.action = "reject";

            rejectButton.dataset.id = repayment.id;

            actionsCell.appendChild(approveButton);

            actionsCell.appendChild(rejectButton);

        }

        // Add all cells to the row

        row.appendChild(referenceCell);

        row.appendChild(memberCell);

        row.appendChild(membershipCell);

        row.appendChild(loanCell);

        row.appendChild(amountCell);

        row.appendChild(methodCell);

        row.appendChild(dateCell);

        row.appendChild(statusCell);

        row.appendChild(actionsCell);

        repaymentsTable.appendChild(row);

    }

}

// ==========================================
// 12. SEARCH AND FILTER REPAYMENTS
// ==========================================

function searchRepayments() {

    const searchValue = repaymentSearch
        ? repaymentSearch.value.trim().toLowerCase()
        : "";

    const selectedStatus = repaymentStatusFilter
        ? repaymentStatusFilter.value.toLowerCase()
        : "all";

    const filteredRepayments = [];

    for (let i = 0; i < repayments.length; i++) {

        const repayment = repayments[i];

        const member = getMember(repayment.memberId);

        const loan = getLoan(repayment.loanId);

        const memberName = member
            ? String(member.name || "").toLowerCase()
            : "";

        const membershipNumber = member
            ? String(member.membershipNumber || "").toLowerCase()
            : "";

        const transactionNumber = String(
            repayment.reference || ""
        ).toLowerCase();

        const loanNumber = loan
            ? String(loan.reference || loan.id).toLowerCase()
            : "";

        const status = String(repayment.status || "").toLowerCase();

        const matchesSearch =
            memberName.includes(searchValue) ||
            membershipNumber.includes(searchValue) ||
            transactionNumber.includes(searchValue) ||
            loanNumber.includes(searchValue);

        const matchesStatus =
            selectedStatus === "all" ||
            status === selectedStatus;

        if (matchesSearch && matchesStatus) {

            filteredRepayments.push(repayment);

        }

    }

    displayRepayments(filteredRepayments);

}

// ==========================================
// 13. VIEW REPAYMENT DETAILS
// ==========================================

function viewRepaymentDetails(repaymentId) {

    const repayment = getRepayment(repaymentId);

    if (!repayment) {

        alert("Repayment record not found.");

        return;

    }

    const member = getMember(repayment.memberId);

    const loan = getLoan(repayment.loanId);

    const details = `
REPAYMENT DETAILS

Transaction: ${repayment.reference || repayment.id}

Member: ${member ? member.name : "Unknown Member"}

Membership Number: ${member ? member.membershipNumber || "N/A" : "N/A"}

Loan Reference: ${loan ? loan.reference || loan.id : "Unknown Loan"}

Original Loan Amount: ${loan ? formatMoney(loan.principal) : "N/A"}

Payment Amount: ${formatMoney(repayment.amount)}

Payment Method: ${repayment.method || "Cash"}

Payment Date: ${formatDate(repayment.date)}

Status: ${repayment.status}

Reviewed At: ${formatDate(repayment.reviewedAt)}

Remaining Loan Balance: ${loan ? formatMoney(loan.balance) : "N/A"}
    `;

    alert(details);

}

// ==========================================
// 14. REVIEW REPAYMENT
// ==========================================

async function reviewRepayment(repaymentId, status) {

    if (status !== "approved" && status !== "rejected") {

        alert("Invalid repayment review status.");

        return;

    }

    const action = status === "approved"
        ? "approve"
        : "reject";

    const confirmed = confirm(
        `Are you sure you want to ${action} this repayment?`
    );

    if (!confirmed) {

        return;

    }

    try {

        const data = await apiRequest(
            `/repayments/${encodeURIComponent(repaymentId)}/review`,
            {
                method: "PUT",

                body: JSON.stringify({
                    status: status
                })
            }
        );

        alert(data.message || `Repayment ${status} successfully.`);

        await loadRepayments();

    } catch (error) {

        console.error("Repayment review failed:", error);

        alert(error.message);

    }

}

// ==========================================
// 15. HANDLE TABLE BUTTON CLICKS
// ==========================================

if (repaymentsTable) {

    repaymentsTable.addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) {

            return;

        }

        const action = button.dataset.action;

        const repaymentId = button.dataset.id;

        if (!repaymentId) {

            return;

        }

        if (action === "view") {

            viewRepaymentDetails(repaymentId);

        }

        if (action === "approve") {

            reviewRepayment(repaymentId, "approved");

        }

        if (action === "reject") {

            reviewRepayment(repaymentId, "rejected");

        }

    });

}

// ==========================================
// 16. SEARCH EVENT
// ==========================================

if (repaymentSearch) {

    repaymentSearch.addEventListener("input", searchRepayments);

}

// ==========================================
// 17. STATUS FILTER EVENT
// ==========================================

if (repaymentStatusFilter) {

    repaymentStatusFilter.addEventListener("change", searchRepayments);

}

// ==========================================
// 18. INITIALIZE PAGE
// ==========================================

if (adminName) {

    adminName.textContent = "System Administrator";

}

loadRepayments();

