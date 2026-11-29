
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// MEMBER DASHBOARD
// BACKEND CONNECTED
// ==========================================

const API_URL = "http://localhost:5000/api";

// ==========================================
// 1. GET LOGGED-IN MEMBER
// ==========================================

let member = null;

try {

    member = JSON.parse(
        localStorage.getItem("masfaMember") || "null"
    );

} catch (error) {

    console.error("Could not read member information:", error);

}

if (!member || !member.id) {

    window.location.href = "login.html";

}

// ==========================================
// 2. HELPER FUNCTIONS
// ==========================================

// Format money into Kenyan Shillings

function formatMoney(amount) {

    return new Intl.NumberFormat("en-KE", {

        style: "currency",
        currency: "KES",
        minimumFractionDigits: 2

    }).format(Number(amount) || 0);

}


// Display information in HTML

function displayText(id, value) {

    const element = document.getElementById(id);

    if (element) {

        element.textContent = value ?? "";

    }

}


// Fetch information from backend

async function fetchData(endpoint) {

    const response = await fetch(`${API_URL}${endpoint}`);

    let data;

    try {

        data = await response.json();

    } catch (error) {

        throw new Error("The server returned an invalid response.");

    }

    if (!response.ok) {

        throw new Error(
            data.message || "Unable to retrieve information."
        );

    }

    return data;

}


// ==========================================
// 3. DISPLAY MEMBER INFORMATION
// ==========================================

function displayMemberInformation() {

    if (!member) return;

    displayText("memberName", member.name);

    displayText("accountMemberName", member.name);

    displayText("membershipNumber", member.membershipNumber);

    displayText(
        "welcomeMessage",
        `Welcome back, ${member.name}!`
    );

    displayText(
        "currentDate",

        new Date().toLocaleDateString("en-KE", {

            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"

        })

    );

}


// ==========================================
// 4. LOAD MEMBER SAVINGS
// ==========================================

async function loadMemberSavings() {

    const data = await fetchData(
        `/members/${member.id}/savings`
    );

    // Backend calculates:
    // Approved deposits minus approved withdrawals.

    displayText(
        "totalSavings",
        formatMoney(data.savingsBalance)
    );

    return data.savings || [];

}


// ==========================================
// 5. LOAD MEMBER CONTRIBUTIONS
// ==========================================

async function loadMemberContributions() {

    const data = await fetchData(
        `/members/${member.id}/contributions`
    );

    displayText(
        "totalContributions",
        formatMoney(data.totalContributions)
    );

    return data.contributions || [];

}


// ==========================================
// 6. LOAD MEMBER LOANS
// ==========================================

async function loadMemberLoans() {

    const data = await fetchData(
        `/members/${member.id}/loans`
    );

    const loans = data.loans || [];

    let activeBalance = 0;

    for (let i = 0; i < loans.length; i++) {

        // Only disbursed loans have an active balance.

        if (loans[i].status === "disbursed") {

            activeBalance += Number(loans[i].balance) || 0;

        }

    }

    displayText(
        "activeLoan",
        formatMoney(activeBalance)
    );

    return loans;

}


// ==========================================
// 7. LOAD MEMBER REPAYMENTS
// ==========================================

async function loadMemberRepayments(loans) {

    let allRepayments = [];

    for (let i = 0; i < loans.length; i++) {

        try {

            const data = await fetchData(
                `/loans/${loans[i].id}/repayments`
            );

            const repayments = data.repayments || [];

            for (let j = 0; j < repayments.length; j++) {

                allRepayments.push(repayments[j]);

            }

        } catch (error) {

            console.error(
                `Could not load repayments for loan ${loans[i].id}:`,
                error
            );

        }

    }

    let totalRepaid = 0;

    for (let i = 0; i < allRepayments.length; i++) {

        if (allRepayments[i].status === "approved") {

            totalRepaid += Number(allRepayments[i].amount) || 0;

        }

    }

    displayText(
        "totalRepayments",
        formatMoney(totalRepaid)
    );

    return allRepayments;

}


// ==========================================
// 8. PREPARE RECENT TRANSACTIONS
// ==========================================

function prepareTransactions(
    savings,
    contributions,
    loans,
    repayments
) {

    let transactions = [];

    // Savings transactions

    for (let i = 0; i < savings.length; i++) {

        transactions.push({

            description:
                `Savings ${savings[i].type || "transaction"}`,

            amount: savings[i].amount,

            date: savings[i].date,

            status: savings[i].status

        });

    }

    // Contribution transactions

    for (let i = 0; i < contributions.length; i++) {

        transactions.push({

            description:
                contributions[i].description || "Contribution",

            amount: contributions[i].amount,

            date: contributions[i].date,

            status: contributions[i].status

        });

    }

    // Loan transactions
    // Loans use principal, not amount.

    for (let i = 0; i < loans.length; i++) {

        transactions.push({

            description: "Loan application",

            amount: loans[i].principal,

            date: loans[i].date,

            status: loans[i].status

        });

    }

    // Repayment transactions

    for (let i = 0; i < repayments.length; i++) {

        transactions.push({

            description: "Loan repayment",

            amount: repayments[i].amount,

            date: repayments[i].date,

            status: repayments[i].status

        });

    }

    return transactions;

}


// ==========================================
// 9. DISPLAY RECENT TRANSACTIONS
// ==========================================

function displayTransactions(records) {

    const container = document.getElementById("transactionsList");

    if (!container) return;

    container.textContent = "";

    if (!records.length) {

        const message = document.createElement("p");

        message.textContent = "No transactions available yet.";

        container.appendChild(message);

        return;

    }

    // Sort newest transactions first.

    records.sort(function (a, b) {

        return new Date(b.date || 0) - new Date(a.date || 0);

    });

    const recentRecords = records.slice(0, 5);

    for (let i = 0; i < recentRecords.length; i++) {

        const record = recentRecords[i];

        const item = document.createElement("div");

        item.className = "transaction-item";

        const description = document.createElement("span");

        description.textContent = record.description;

        const details = document.createElement("span");

        details.textContent =
            `${formatMoney(record.amount)} - ${record.status || "Unknown"}`;

        item.appendChild(description);

        item.appendChild(details);

        container.appendChild(item);

    }

}


// ==========================================
// 10. LOAD COMPLETE MEMBER DASHBOARD
// ==========================================

async function loadDashboard() {

    if (!member || !member.id) return;

    displayMemberInformation();

    const container = document.getElementById("transactionsList");

    if (container) {

        container.textContent = "Loading transactions...";

    }

    try {

        // Load financial records.

        const savings = await loadMemberSavings();

        const contributions = await loadMemberContributions();

        const loans = await loadMemberLoans();

        const repayments = await loadMemberRepayments(loans);

        // Prepare all records for recent transactions.

        const transactions = prepareTransactions(
            savings,
            contributions,
            loans,
            repayments
        );

        // Display recent transactions.

        displayTransactions(transactions);

    } catch (error) {

        console.error("Dashboard loading error:", error);

        if (container) {

            container.textContent =
                "Unable to load dashboard information. Please refresh the page.";

        }

    }

}


// ==========================================
// 11. START DASHBOARD
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    loadDashboard
);
