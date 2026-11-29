
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// MEMBER LOANS MANAGEMENT
// BACKEND CONNECTED
// USES SHARED MAIN.JS FUNCTIONS
// ==========================================


// ==========================================
// 1. GET LOGGED-IN MEMBER
// ==========================================

const currentMember = MASFA.getCurrentMember();

let currentCooperativeId = null;

let loans = [];


// Redirect members who are not logged in.

if (!currentMember) {

    alert("Please log in to access your loans.");

    window.location.href = "login.html";

}


// ==========================================
// 2. GET HTML ELEMENTS
// ==========================================

const memberName =
    document.getElementById("memberName");

const activeLoanBalance =
    document.getElementById("activeLoanBalance");

const totalBorrowed =
    document.getElementById("totalBorrowed");

const totalLoanRepaid =
    document.getElementById("totalLoanRepaid");

const loanApplications =
    document.getElementById("loanApplications");

const applyLoanBtn =
    document.getElementById("applyLoanBtn");


// ==========================================
// 3. DISPLAY MEMBER NAME
// ==========================================

if (currentMember) {

    MASFA.displayText(
        "memberName",
        currentMember.name || "Member"
    );

}


// ==========================================
// 4. LOAD MEMBER'S ACTIVE COOPERATIVE
// ==========================================

async function loadActiveCooperative() {

    const data = await MASFA.apiRequest(
        `/members/${encodeURIComponent(currentMember.id)}/cooperatives`
    );

    const memberships = data.memberships || [];

    let activeMembership = null;


    for (let i = 0; i < memberships.length; i++) {

        if (memberships[i].status === "active") {

            activeMembership = memberships[i];

            break;

        }

    }


    if (!activeMembership) {

        throw new Error(
            "You do not have an active cooperative membership."
        );

    }


    currentCooperativeId =
        activeMembership.cooperativeId;

}


// ==========================================
// 5. LOAD MEMBER LOANS
// ==========================================

async function loadMemberLoans() {

    const data = await MASFA.apiRequest(
        `/members/${encodeURIComponent(currentMember.id)}/loans`
    );

    loans = data.loans || [];

    displayLoanApplications();

    await calculateLoanStatistics();

}


// ==========================================
// 6. CALCULATE LOAN STATISTICS
// ==========================================

async function calculateLoanStatistics() {

    let borrowed = 0;

    let repaid = 0;

    let activeBalance = 0;


    for (let i = 0; i < loans.length; i++) {

        const loan = loans[i];


        // Count only loans that were disbursed or closed.

        if (
            loan.status === "disbursed" ||
            loan.status === "closed"
        ) {

            borrowed += Number(loan.principal) || 0;


            // Count outstanding balance for active loans.

            if (loan.status === "disbursed") {

                activeBalance +=
                    Number(loan.balance) || 0;

            }


            // Load repayments belonging to this loan.

            try {

                const repaymentData = await MASFA.apiRequest(
                    `/loans/${encodeURIComponent(loan.id)}/repayments`
                );

                const repayments =
                    repaymentData.repayments || [];


                for (
                    let j = 0;
                    j < repayments.length;
                    j++
                ) {

                    if (
                        repayments[j].status === "approved"
                    ) {

                        repaid +=
                            Number(repayments[j].amount) || 0;

                    }

                }

            } catch (error) {

                console.error(
                    "Could not load loan repayments:",
                    error
                );

            }

        }

    }


    // Display calculated statistics.

    MASFA.displayText(
        "activeLoanBalance",
        MASFA.formatMoney(activeBalance)
    );

    MASFA.displayText(
        "totalBorrowed",
        MASFA.formatMoney(borrowed)
    );

    MASFA.displayText(
        "totalLoanRepaid",
        MASFA.formatMoney(repaid)
    );

}


// ==========================================
// 7. CREATE TABLE CELL
// ==========================================

function createLoanCell(value) {

    const cell = document.createElement("td");

    cell.textContent = value ?? "N/A";

    return cell;

}


// ==========================================
// 8. DISPLAY LOAN APPLICATIONS
// ==========================================

function displayLoanApplications() {

    if (!loanApplications) {

        console.error(
            "Loan applications table was not found."
        );

        return;

    }


    loanApplications.innerHTML = "";


    // Handle empty loan records.

    if (loans.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.textContent =
            "No loan applications found.";

        row.appendChild(cell);

        loanApplications.appendChild(row);

        return;

    }


    // Display every loan application.

    for (let i = 0; i < loans.length; i++) {

        const loan = loans[i];

        const row = document.createElement("tr");


        // Loan reference.

        row.appendChild(
            createLoanCell(
                loan.reference || loan.id
            )
        );


        // Application date.

        row.appendChild(
            createLoanCell(
                MASFA.formatDate(loan.date)
            )
        );


        // Principal amount.

        row.appendChild(
            createLoanCell(
                MASFA.formatMoney(loan.principal)
            )
        );


        // Loan purpose.

        row.appendChild(
            createLoanCell(
                loan.purpose || "Not provided"
            )
        );


        // Loan status.

        const statusCell =
            document.createElement("td");

        const statusBadge =
            document.createElement("span");

        const status = String(
            loan.status || "pending"
        ).toLowerCase();

        statusBadge.className = status;

        statusBadge.textContent =
            status.charAt(0).toUpperCase() +
            status.slice(1);

        statusCell.appendChild(statusBadge);

        row.appendChild(statusCell);


        loanApplications.appendChild(row);

    }

}


// ==========================================
// 9. APPLY FOR A LOAN
// ==========================================

async function applyForLoan() {

    try {

        // Make sure the member has an active cooperative.

        if (!currentCooperativeId) {

            await loadActiveCooperative();

        }


        // Ask for the principal amount.

        const principalInput = prompt(
            "Enter the loan amount you want to borrow:"
        );

        if (principalInput === null) {

            return;

        }


        const principal = Number(principalInput);


        if (
            !Number.isFinite(principal) ||
            principal <= 0
        ) {

            alert(
                "Please enter a valid loan amount."
            );

            return;

        }


        // Ask for the interest rate.

        const interestInput = prompt(
            "Enter the annual interest rate (%):",
            "12"
        );

        if (interestInput === null) {

            return;

        }


        const interestRate = Number(interestInput);


        if (
            !Number.isFinite(interestRate) ||
            interestRate < 0
        ) {

            alert(
                "Please enter a valid interest rate."
            );

            return;

        }


        // Ask for repayment period.

        const termInput = prompt(
            "Enter the repayment period in months:",
            "12"
        );

        if (termInput === null) {

            return;

        }


        const termMonths = Number(termInput);


        if (
            !Number.isInteger(termMonths) ||
            termMonths < 1
        ) {

            alert(
                "The repayment period must be a whole number greater than zero."
            );

            return;

        }


        // Ask for loan purpose.

        const purpose = prompt(
            "What is the purpose of this loan?"
        );

        if (purpose === null) {

            return;

        }


        if (!purpose.trim()) {

            alert(
                "Please enter the purpose of the loan."
            );

            return;

        }


        // Prepare data for the backend.

        const loanData = {

            memberId: currentMember.id,

            cooperativeId: currentCooperativeId,

            principal: principal,

            interestRate: interestRate,

            termMonths: termMonths,

            purpose: purpose.trim()

        };


        // Submit loan application.

        const result = await MASFA.apiRequest(
            "/loans",
            {

                method: "POST",

                body: JSON.stringify(loanData)

            }
        );


        alert(
            result.message ||
            "Loan application submitted successfully."
        );


        // Reload loan records.

        await loadMemberLoans();


    } catch (error) {

        console.error(
            "Loan application error:",
            error
        );

        alert(error.message);

    }

}


// ==========================================
// 10. APPLY BUTTON EVENT
// ==========================================

if (applyLoanBtn) {

    applyLoanBtn.addEventListener(
        "click",
        applyForLoan
    );

}


// ==========================================
// 11. INITIALIZE MEMBER LOANS
// ==========================================

async function initializeLoans() {

    if (!currentMember) {

        return;

    }


    try {

        // Load loan records first.

        await loadMemberLoans();


        // Load cooperative separately.
        // Existing loan records can still display
        // even if there is no active membership.

        try {

            await loadActiveCooperative();

        } catch (error) {

            console.warn(
                "Active cooperative not available:",
                error.message
            );

        }


        console.log(
            "Member loans loaded successfully."
        );


    } catch (error) {

        console.error(
            "Loans initialization error:",
            error
        );


        if (loanApplications) {

            loanApplications.innerHTML = "";

            const row =
                document.createElement("tr");

            const cell =
                document.createElement("td");

            cell.colSpan = 5;

            cell.textContent = error.message;

            row.appendChild(cell);

            loanApplications.appendChild(row);

        }

    }

}


// ==========================================
// 12. START LOANS SYSTEM
// ==========================================

initializeLoans();
