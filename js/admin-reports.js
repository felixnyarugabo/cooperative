
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// ADMIN REPORTS
// BACKEND CONNECTED
// ==========================================

const API_URL = "http://localhost:5000/api";

// ==========================================
// 1. HTML ELEMENTS
// ==========================================

const adminName = document.getElementById("adminName");

const totalMembers = document.getElementById("totalMembers");
const totalSavings = document.getElementById("totalSavings");
const totalContributions = document.getElementById("totalContributions");
const outstandingLoans = document.getElementById("outstandingLoans");

const reportForm = document.getElementById("reportForm");
const reportType = document.getElementById("reportType");
const startDate = document.getElementById("startDate");
const endDate = document.getElementById("endDate");

const reportDescription = document.getElementById("reportDescription");
const resultTitle = document.getElementById("resultTitle");
const resultPeriod = document.getElementById("resultPeriod");

const reportTableHead = document.getElementById("reportTableHead");
const reportTableBody = document.getElementById("reportTableBody");

const printReportBtn = document.getElementById("printReportBtn");

// ==========================================
// 2. DATA
// ==========================================

let members = [];
let savings = [];
let contributions = [];
let loans = [];
let repayments = [];
let cooperatives = [];

let dashboardSummary = {};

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

    const responseText = await response.text();

    let data = {};

    try {

        data = responseText ? JSON.parse(responseText) : {};

    } catch (error) {

        throw new Error("The server returned an invalid response.");

    }

    if (!response.ok) {

        throw new Error(data.message || "Request failed.");

    }

    return data;

}

// ==========================================
// 4. LOAD REPORT DATA
// ==========================================

async function loadReportData() {

    try {

        if (reportDescription) {

            reportDescription.textContent = "Loading report data...";

        }

        const [
            memberData,
            savingData,
            contributionData,
            loanData,
            repaymentData,
            cooperativeData,
            summaryData
        ] = await Promise.all([

            apiRequest("/members"),

            apiRequest("/savings"),

            apiRequest("/contributions"),

            apiRequest("/loans"),

            apiRequest("/repayments"),

            apiRequest("/cooperatives"),

            apiRequest("/dashboard/summary")

        ]);

        members = memberData.members || [];

        savings = savingData.savings || [];

        contributions = contributionData.contributions || [];

        loans = loanData.loans || [];

        repayments = repaymentData.repayments || [];

        cooperatives = cooperativeData.cooperatives || [];

        dashboardSummary = summaryData;

        // Load cooperative member counts.

        await loadCooperativeMemberCounts();

        // Update summary cards.

        calculateReportSummary();

        console.log("Report data loaded successfully.");

        if (reportDescription) {

            reportDescription.textContent =
                "Report data is ready. Select a report and generate it.";

        }

    } catch (error) {

        console.error("Loading report data failed:", error);

        if (reportDescription) {

            reportDescription.textContent =
                "Unable to load report data.";

        }

        alert(error.message);

    }

}

// ==========================================
// 5. LOAD COOPERATIVE MEMBER COUNTS
// ==========================================

async function loadCooperativeMemberCounts() {

    const requests = cooperatives.map(async (cooperative) => {

        try {

            const data = await apiRequest(
                `/cooperatives/${encodeURIComponent(cooperative.id)}/members`
            );

            cooperative.memberCount = data.totalMembers || 0;

        } catch (error) {

            console.error(
                `Could not load members for cooperative ${cooperative.id}:`,
                error
            );

            cooperative.memberCount = 0;

        }

    });

    await Promise.all(requests);

}

// ==========================================
// 6. FIND MEMBER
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
// 7. GET MEMBER NAME
// ==========================================

function getMemberName(memberId) {

    const member = getMember(memberId);

    return member ? member.name : "Unknown Member";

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

        return "N/A";

    }

    return formattedDate.toLocaleDateString("en-KE", {

        day: "2-digit",

        month: "short",

        year: "numeric"

    });

}

// ==========================================
// 10. CALCULATE REPORT SUMMARY
// ==========================================

function calculateReportSummary() {

    if (totalMembers) {

        totalMembers.textContent =
            dashboardSummary.totalMembers || 0;

    }

    if (totalSavings) {

        totalSavings.textContent = formatMoney(
            dashboardSummary.totalSavings
        );

    }

    if (totalContributions) {

        totalContributions.textContent = formatMoney(
            dashboardSummary.totalContributions
        );

    }

    if (outstandingLoans) {

        outstandingLoans.textContent = formatMoney(
            dashboardSummary.totalLoanBalance
        );

    }

}

// ==========================================
// 11. GENERATE REPORT
// ==========================================

function generateReport(event) {

    event.preventDefault();

    const selectedReport = reportType.value;

    const fromDate = startDate.value;

    const toDate = endDate.value;

    if (!fromDate || !toDate) {

        alert("Please select both the start date and end date.");

        return;

    }

    if (fromDate > toDate) {

        alert("Start date cannot be after end date.");

        return;

    }

    let records = [];

    let columns = [];

    let title = "";

    // Select the correct records.

    if (selectedReport === "members") {

        records = members;

        columns = [
            "Member Name",
            "Membership Number",
            "Date Joined",
            "Status"
        ];

        title = "Membership Report";

    }

    else if (selectedReport === "savings") {

        records = savings;

        columns = [
            "Member Name",
            "Transaction Type",
            "Amount",
            "Date",
            "Status"
        ];

        title = "Savings Report";

    }

    else if (selectedReport === "contributions") {

        records = contributions;

        columns = [
            "Member Name",
            "Amount",
            "Date",
            "Status"
        ];

        title = "Contributions Report";

    }

    else if (selectedReport === "loans") {

        records = loans;

        columns = [
            "Member Name",
            "Loan Reference",
            "Principal",
            "Outstanding Balance",
            "Status"
        ];

        title = "Loans Report";

    }

    else if (selectedReport === "repayments") {

        records = repayments;

        columns = [
            "Member Name",
            "Repayment Reference",
            "Amount Paid",
            "Date",
            "Status"
        ];

        title = "Repayments Report";

    }

    else if (selectedReport === "cooperatives") {

        records = cooperatives;

        columns = [
            "Cooperative Name",
            "Registration Number",
            "Location",
            "Members",
            "Status"
        ];

        title = "Cooperatives Report";

    }

    else {

        alert("Please select a valid report type.");

        return;

    }

    // ==========================================
    // 12. FILTER RECORDS BY DATE
    // ==========================================

    const filteredRecords = [];

    for (let i = 0; i < records.length; i++) {

        const record = records[i];

        let recordDate = "";

        if (
            selectedReport === "members" ||
            selectedReport === "cooperatives"
        ) {

            recordDate = record.createdAt;

        }

        else {

            recordDate = record.date;

        }

        if (!recordDate) {

            continue;

        }

        const dateOnly = String(recordDate).slice(0, 10);

        if (dateOnly >= fromDate && dateOnly <= toDate) {

            filteredRecords.push(record);

        }

    }

    // ==========================================
    // 13. DISPLAY REPORT INFORMATION
    // ==========================================

    if (resultTitle) {

        resultTitle.textContent = title;

    }

    if (resultPeriod) {

        resultPeriod.textContent =
            `From ${fromDate} to ${toDate}`;

    }

    if (reportDescription) {

        reportDescription.textContent =
            `${filteredRecords.length} record(s) found.`;

    }

    // ==========================================
    // 14. CREATE TABLE HEADINGS
    // ==========================================

    if (reportTableHead) {

        reportTableHead.innerHTML = "";

        const headerRow = document.createElement("tr");

        for (let i = 0; i < columns.length; i++) {

            const heading = document.createElement("th");

            heading.textContent = columns[i];

            headerRow.appendChild(heading);

        }

        reportTableHead.appendChild(headerRow);

    }

    // ==========================================
    // 15. DISPLAY REPORT RECORDS
    // ==========================================

    if (!reportTableBody) {

        return;

    }

    reportTableBody.innerHTML = "";

    if (filteredRecords.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = columns.length;

        cell.textContent = "No records found for this period.";

        row.appendChild(cell);

        reportTableBody.appendChild(row);

        return;

    }

    for (let i = 0; i < filteredRecords.length; i++) {

        const record = filteredRecords[i];

        const row = document.createElement("tr");

        if (selectedReport === "members") {

            addCell(row, record.name);

            addCell(row, record.membershipNumber);

            addCell(row, formatDate(record.createdAt));

            addCell(row, record.status);

        }

        else if (selectedReport === "savings") {

            addCell(row, getMemberName(record.memberId));

            addCell(row, record.type);

            addCell(row, formatMoney(record.amount));

            addCell(row, formatDate(record.date));

            addCell(row, record.status);

        }

        else if (selectedReport === "contributions") {

            addCell(row, getMemberName(record.memberId));

            addCell(row, formatMoney(record.amount));

            addCell(row, formatDate(record.date));

            addCell(row, record.status);

        }

        else if (selectedReport === "loans") {

            addCell(row, getMemberName(record.memberId));

            addCell(row, record.reference || record.id);

            addCell(row, formatMoney(record.principal));

            addCell(row, formatMoney(record.balance));

            addCell(row, record.status);

        }

        else if (selectedReport === "repayments") {

            addCell(row, getMemberName(record.memberId));

            addCell(row, record.reference || record.id);

            addCell(row, formatMoney(record.amount));

            addCell(row, formatDate(record.date));

            addCell(row, record.status);

        }

        else if (selectedReport === "cooperatives") {

            addCell(row, record.name);

            addCell(row, record.registrationNumber || "N/A");

            addCell(row, record.location || "N/A");

            addCell(row, record.memberCount || 0);

            addCell(row, record.status);

        }

        reportTableBody.appendChild(row);

    }

}

// ==========================================
// 16. HELPER FUNCTION - ADD TABLE CELL
// ==========================================

function addCell(row, value) {

    const cell = document.createElement("td");

    cell.textContent =
        value === null || value === undefined
            ? "N/A"
            : String(value);

    row.appendChild(cell);

}

// ==========================================
// 17. REPORT FORM EVENT
// ==========================================

if (reportForm) {

    reportForm.addEventListener("submit", generateReport);

}

// ==========================================
// 18. PRINT REPORT
// ==========================================

function printReport() {

    if (
        !resultTitle ||
        resultTitle.textContent === "No Report Generated" ||
        !resultTitle.textContent.trim()
    ) {

        alert("Please generate a report before printing.");

        return;

    }

    window.print();

}

// ==========================================
// 19. PRINT BUTTON EVENT
// ==========================================

if (printReportBtn) {

    printReportBtn.addEventListener("click", printReport);

}

// ==========================================
// 20. INITIALIZE PAGE
// ==========================================

if (adminName) {

    adminName.textContent = "System Administrator";

}

loadReportData();
