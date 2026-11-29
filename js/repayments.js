
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// MEMBER REPAYMENTS
// BACKEND CONNECTED
// USES SHARED MAIN.JS FUNCTIONS
// ==========================================


// ==========================================
// 1. GET LOGGED-IN MEMBER
// ==========================================

const currentMember = MASFA.getCurrentMember();

let memberLoans = [];
let repayments = [];

if (!currentMember) {

    alert("Please log in to view your repayments.");

    window.location.href = "login.html";

}


// ==========================================
// 2. GET HTML ELEMENTS
// ==========================================

const totalRepaidElement =
    document.getElementById("totalRepaid");

const outstandingBalanceElement =
    document.getElementById("outstandingBalance");

const nextRepaymentElement =
    document.getElementById("nextRepayment");

const repaymentHistory =
    document.getElementById("repaymentHistory");

const repaymentFilter =
    document.getElementById("repaymentFilter");


// ==========================================
// 3. LOAD MEMBER LOANS
// ==========================================

async function loadMemberLoans() {

    const data = await MASFA.apiRequest(
        `/members/${encodeURIComponent(currentMember.id)}/loans`
    );

    memberLoans = data.loans || [];

}


// ==========================================
// 4. LOAD REPAYMENTS FOR EACH LOAN
// ==========================================

async function loadMemberRepayments() {

    repayments = [];

    for (let i = 0; i < memberLoans.length; i++) {

        const loan = memberLoans[i];

        // Repayments are recorded against disbursed loans.
        // Closed loans may also have repayment history.

        if (
            loan.status !== "disbursed" &&
            loan.status !== "closed"
        ) {
            continue;
        }

        try {

            const data = await MASFA.apiRequest(
                `/loans/${encodeURIComponent(loan.id)}/repayments`
            );

            const loanRepayments = data.repayments || [];

            for (let j = 0; j < loanRepayments.length; j++) {

                const repayment = loanRepayments[j];

                // Attach the loan reference for display.

                repayment.loanReference =
                    loan.reference || loan.id;

                repayments.push(repayment);

            }

        } catch (error) {

            console.error(
                `Could not load repayments for loan ${loan.id}:`,
                error
            );

        }

    }

}


// ==========================================
// 5. CALCULATE REPAYMENT STATISTICS
// ==========================================

function calculateRepaymentStatistics() {

    let totalRepaid = 0;

    let outstandingBalance = 0;


    for (let i = 0; i < repayments.length; i++) {

        if (repayments[i].status === "approved") {

            totalRepaid += Number(repayments[i].amount) || 0;

        }

    }


    for (let i = 0; i < memberLoans.length; i++) {

        const loan = memberLoans[i];

        if (loan.status === "disbursed") {

            outstandingBalance +=
                Number(loan.balance) || 0;

        }

    }


    MASFA.displayText(
        "totalRepaid",
        MASFA.formatMoney(totalRepaid)
    );

    MASFA.displayText(
        "outstandingBalance",
        MASFA.formatMoney(outstandingBalance)
    );

    // The backend does not currently calculate
    // or provide the next repayment schedule.

    MASFA.displayText(
        "nextRepayment",
        "Not scheduled"
    );

}


// ==========================================
// 6. CREATE TABLE CELL
// ==========================================

function createRepaymentCell(value) {

    const cell = document.createElement("td");

    cell.textContent = value ?? "N/A";

    return cell;

}


// ==========================================
// 7. DISPLAY REPAYMENT HISTORY
// ==========================================

function displayRepayments(records) {

    if (!repaymentHistory) {

        console.error(
            "Repayment history table was not found."
        );

        return;

    }

    repaymentHistory.innerHTML = "";


    if (records.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 6;

        cell.textContent = "No repayment records found.";

        row.appendChild(cell);

        repaymentHistory.appendChild(row);

        return;

    }


    for (let i = 0; i < records.length; i++) {

        const repayment = records[i];

        const row = document.createElement("tr");


        // Reference

        row.appendChild(
            createRepaymentCell(
                repayment.reference || repayment.id
            )
        );


        // Date

        row.appendChild(
            createRepaymentCell(
                MASFA.formatDate(repayment.date)
            )
        );


        // Loan reference

        row.appendChild(
            createRepaymentCell(
                repayment.loanReference || repayment.loanId
            )
        );


        // Amount

        row.appendChild(
            createRepaymentCell(
                MASFA.formatMoney(repayment.amount)
            )
        );


        // Payment method

        row.appendChild(
            createRepaymentCell(
                repayment.method || "Not provided"
            )
        );


        // Status

        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");

        const status = String(
            repayment.status || "pending"
        ).toLowerCase();

        statusBadge.className = status;

        statusBadge.textContent =
            status.charAt(0).toUpperCase() +
            status.slice(1);

        statusCell.appendChild(statusBadge);

        row.appendChild(statusCell);


        repaymentHistory.appendChild(row);

    }

}


// ==========================================
// 8. FILTER REPAYMENTS
// ==========================================

function filterRepayments() {

    const selectedStatus = repaymentFilter
        ? repaymentFilter.value.toLowerCase()
        : "all";

    const filteredRepayments = [];


    for (let i = 0; i < repayments.length; i++) {

        const status = String(
            repayments[i].status || ""
        ).toLowerCase();

        const matchesStatus =
            selectedStatus === "all" ||
            status === selectedStatus;


        if (matchesStatus) {

            filteredRepayments.push(repayments[i]);

        }

    }


    displayRepayments(filteredRepayments);

}


// ==========================================
// 9. FILTER EVENT
// ==========================================

if (repaymentFilter) {

    repaymentFilter.addEventListener(
        "change",
        filterRepayments
    );

}


// ==========================================
// 10. INITIALIZE MEMBER REPAYMENTS
// ==========================================

async function initializeRepayments() {

    if (!currentMember) {
        return;
    }

    try {

        await loadMemberLoans();

        await loadMemberRepayments();

        calculateRepaymentStatistics();

        filterRepayments();

        console.log(
            "Member repayments loaded successfully."
        );

    } catch (error) {

        console.error(
            "Repayment initialization error:",
            error
        );

        if (repaymentHistory) {

            repaymentHistory.innerHTML = "";

            const row = document.createElement("tr");

            const cell = document.createElement("td");

            cell.colSpan = 6;

            cell.textContent = error.message;

            row.appendChild(cell);

            repaymentHistory.appendChild(row);

        }

    }

}


// ==========================================
// 11. START
// ==========================================

initializeRepayments();
