 // ==========================================
 // MASFA COOPERATIVE MANAGEMENT SYSTEM
 // MEMBER CONTRIBUTIONS MANAGEMENT
 // BACKEND CONNECTED
 // USES SHARED MAIN.JS FUNCTIONS
 // ==========================================
 // ==========================================
 // 1. GET LOGGED-IN MEMBER
 // ==========================================
 const currentMember = MASFA.getCurrentMember();
 if (!currentMember) {
     window.location.href = "login.html";
 } else {
     // ==========================================
     // 2. HTML ELEMENTS
     // ==========================================
     const memberName = document.getElementById("memberName");
     const totalContributions =
         document.getElementById("totalContributions");
     const monthlyContribution =
         document.getElementById("monthlyContribution");
     const pendingContributions =
         document.getElementById("pendingContributions");
     const contributionsHistory =
         document.getElementById("contributionsHistory");
     const contributionFilter =
         document.getElementById("contributionFilter");
     // ==========================================
     // 3. CONTRIBUTION DATA
     // ==========================================
     let contributions = [];
     // ==========================================
     // 4. DISPLAY MEMBER NAME
     // ==========================================
     if (memberName) {
         memberName.textContent =
             currentMember.name || "Member";
     }
     // ==========================================
     // 5. DISPLAY PAGE MESSAGE
     // ==========================================
     function displayContributionMessage(message) {
         if (!contributionsHistory) {
             return;
         }
         contributionsHistory.innerHTML = "";
         const row = document.createElement("tr");
         const cell = document.createElement("td");
         cell.colSpan = 5;
         cell.textContent = message;
         row.appendChild(cell);
         contributionsHistory.appendChild(row);
     }
     // ==========================================
     // 6. LOAD MEMBER CONTRIBUTIONS
     // ==========================================
     async function loadContributions() {
         try {
             displayContributionMessage(
                 "Loading your contributions..."
             );
             const data = await MASFA.apiRequest(
                 `/members/${currentMember.id}/contributions`
             );
             contributions = data.contributions || [];
             calculateContributionStatistics();
             searchContributions();
         } catch (error) {
             console.error(
                 "Loading member contributions failed:",
                 error
             );
             displayContributionMessage(
                 error.message || "Unable to load contributions."
             );
         }
     }
     // ==========================================
     // 7. CALCULATE CONTRIBUTION STATISTICS
     // ==========================================
     function calculateContributionStatistics() {
         let approvedTotal = 0;
         let monthlyTotal = 0;
         let pendingTotal = 0;
         const now = new Date();
         const currentMonth = now.getMonth();
         const currentYear = now.getFullYear();
         for (let i = 0; i < contributions.length; i++) {
             const contribution = contributions[i];
             const amount = Number(contribution.amount) || 0;
             const status = String(
                 contribution.status || ""
             ).toLowerCase();
             if (status === "approved") {
                 approvedTotal += amount;
                 const contributionDate =
                     new Date(contribution.date);
                 if (
                     !Number.isNaN(contributionDate.getTime()) &&
                     contributionDate.getMonth() === currentMonth &&
                     contributionDate.getFullYear() === currentYear
                 ) {
                     monthlyTotal += amount;
                 }
             }
             if (status === "pending") {
                 pendingTotal += amount;
             }
         }
         MASFA.displayText(
             "totalContributions",
             MASFA.formatMoney(approvedTotal)
         );
         MASFA.displayText(
             "monthlyContribution",
             MASFA.formatMoney(monthlyTotal)
         );
         MASFA.displayText(
             "pendingContributions",
             MASFA.formatMoney(pendingTotal)
         );
     }
     // ==========================================
     // 8. CREATE TABLE CELL
     // ==========================================
     function createContributionCell(value) {
         const cell = document.createElement("td");
         cell.textContent = value ?? "N/A";
         return cell;
     }
     // ==========================================
     // 9. DISPLAY CONTRIBUTION HISTORY
     // ==========================================
     function displayContributions(records) {
         if (!contributionsHistory) {
             return;
         }
         contributionsHistory.innerHTML = "";
         if (records.length === 0) {
             displayContributionMessage(
                 "No contribution records found."
             );
             return;
         }
         for (let i = 0; i < records.length; i++) {
             const contribution = records[i];
             const row = document.createElement("tr");
             // Reference
             row.appendChild(
                 createContributionCell(
                     contribution.reference || contribution.id
                 )
             );
             // Date
             row.appendChild(
                 createContributionCell(
                     MASFA.formatDate(contribution.date)
                 )
             );
             // Description
             row.appendChild(
                 createContributionCell(
                     contribution.description || "No description"
                 )
             );
             // Amount
             row.appendChild(
                 createContributionCell(
                     MASFA.formatMoney(contribution.amount)
                 )
             );
             // Status
             const statusCell = document.createElement("td");
             const badge = document.createElement("span");
             const status = String(
                 contribution.status || "pending"
             ).toLowerCase();
             badge.className = status;
             badge.textContent =
                 status.charAt(0).toUpperCase() +
                 status.slice(1);
             statusCell.appendChild(badge);
             row.appendChild(statusCell);
             contributionsHistory.appendChild(row);
         }
     }
     // ==========================================
     // 10. SEARCH AND FILTER CONTRIBUTIONS
     // ==========================================
     function searchContributions() {
         const selectedStatus = contributionFilter
             ? contributionFilter.value.toLowerCase()
             : "all";
         const filteredRecords = [];
         for (let i = 0; i < contributions.length; i++) {
             const contribution = contributions[i];
             const status = String(
                 contribution.status || ""
             ).toLowerCase();
             const matchesStatus =
                 selectedStatus === "all" ||
                 status === selectedStatus;
             if (matchesStatus) {
                 filteredRecords.push(contribution);
             }
         }
         displayContributions(filteredRecords);
     }
     // ==========================================
     // 11. EVENT LISTENERS
     // ==========================================
     if (contributionFilter) {
         contributionFilter.addEventListener(
             "change",
             searchContributions
         );
     }
     // ==========================================
     // 12. INITIALIZE MEMBER CONTRIBUTIONS
     // ==========================================
     loadContributions();
 }
