 // ==========================================
 // MASFA COOPERATIVE MANAGEMENT SYSTEM
 // ADMIN SAVINGS MANAGEMENT
 // BACKEND CONNECTED
 // USES SHARED MAIN.JS FUNCTIONS
 // ==========================================
 // ==========================================
 // 1. HTML ELEMENTS
 // ==========================================
 const totalSavings = document.getElementById("totalSavings");
 const activeAccounts = document.getElementById("activeAccounts");
 const membersSaving = document.getElementById("membersSaving");
 const pendingWithdrawalsElement = document.getElementById("pendingWithdrawals");
 const savingsTable = document.getElementById("savingsTable");
 const savingsSearch = document.getElementById("savingsSearch");
 const savingsStatusFilter = document.getElementById("savingsStatusFilter");
 // ==========================================
 // 2. DATA
 // ==========================================
 let members = [];
 let savingsTransactions = [];
 let savingsAccounts = [];
 // ==========================================
 // 3. FIND MEMBER
 // ==========================================
 function findMember(id) {
     for (let i = 0; i < members.length; i++) {
         if (String(members[i].id) === String(id)) {
             return members[i];
         }
     }
     return null;
 }
 // ==========================================
 // 4. FIND SAVINGS ACCOUNT
 // ==========================================
 function findSavingsAccount(id) {
     for (let i = 0; i < savingsAccounts.length; i++) {
         if (String(savingsAccounts[i].memberId) === String(id)) {
             return savingsAccounts[i];
         }
     }
     return null;
 }
 // ==========================================
 // 5. LOAD MEMBERS AND SAVINGS
 // ==========================================
 async function loadSavingsData() {
     try {
         displaySavingsMessage("Loading savings records...");
         const results = await Promise.all([
             MASFA.apiRequest("/members"),
             MASFA.apiRequest("/savings")
         ]);
         const memberData = results[0];
         const savingsData = results[1];
         members = Array.isArray(memberData.members)
             ? memberData.members
             : [];
         savingsTransactions = Array.isArray(savingsData.savings)
             ? savingsData.savings
             : [];
         calculateMemberSavings();
         calculateSavingsStatistics();
         searchSavings();
         console.log("Admin savings records loaded successfully.");
     } catch (error) {
         console.error("Admin savings loading error:", error);
         members = [];
         savingsTransactions = [];
         savingsAccounts = [];
         displaySavingsMessage(
             "Unable to load savings records: " + error.message
         );
         calculateSavingsStatistics();
     }
 }
 // ==========================================
 // 6. CALCULATE EACH MEMBER'S SAVINGS
 // ==========================================
 function calculateMemberSavings() {
     savingsAccounts = [];
     for (let i = 0; i < members.length; i++) {
         const member = members[i];
         let balance = 0;
         let totalDeposits = 0;
         let totalWithdrawals = 0;
         let pendingDeposits = 0;
         let pendingWithdrawals = 0;
         let firstTransactionDate = null;
         let transactionCount = 0;
         const memberTransactions = [];
         // Find this member's savings transactions.
         for (let j = 0; j < savingsTransactions.length; j++) {
             const transaction = savingsTransactions[j];
             if (String(transaction.memberId) !== String(member.id)) {
                 continue;
             }
             memberTransactions.push(transaction);
             transactionCount++;
             // Find the earliest transaction date.
             if (transaction.date) {
                 const transactionDate = new Date(transaction.date);
                 if (!Number.isNaN(transactionDate.getTime())) {
                     if (
                         !firstTransactionDate ||
                         transactionDate < firstTransactionDate
                     ) {
                         firstTransactionDate = transactionDate;
                     }
                 }
             }
             const amount = Number(transaction.amount || 0);
             const status = String(
                 transaction.status || ""
             ).toLowerCase();
             const type = String(
                 transaction.type || ""
             ).toLowerCase();
             // Only approved transactions affect the balance.
             if (status === "approved") {
                 if (type === "deposit") {
                     totalDeposits += amount;
                 } else if (type === "withdrawal") {
                     totalWithdrawals += amount;
                 }
             }
             // Track pending transactions separately.
             if (status === "pending") {
                 if (type === "deposit") {
                     pendingDeposits += amount;
                 } else if (type === "withdrawal") {
                     pendingWithdrawals += amount;
                 }
             }
         }
         balance = totalDeposits - totalWithdrawals;
         // Create a calculated account record.
         savingsAccounts.push({
             memberId: member.id,
             memberName: member.name || "Unknown member",
             membershipNumber: member.membershipNumber || "N/A",
             accountNumber: "Not assigned",
             balance: balance,
             totalDeposits: totalDeposits,
             totalWithdrawals: totalWithdrawals,
             pendingDeposits: pendingDeposits,
             pendingWithdrawals: pendingWithdrawals,
             dateOpened: firstTransactionDate,
             status: member.status || "unknown",
             transactionCount: transactionCount,
             transactions: memberTransactions
         });
     }
 }
 // ==========================================
 // 7. CALCULATE SAVINGS STATISTICS
 // ==========================================
 function calculateSavingsStatistics() {
     let total = 0;
     let active = 0;
     let membersWithSavings = 0;
     let pendingWithdrawalCount = 0;
     for (let i = 0; i < savingsAccounts.length; i++) {
         const account = savingsAccounts[i];
         total += account.balance;
         if (
             account.status === "active" &&
             account.transactionCount > 0
         ) {
             active++;
         }
         if (account.balance > 0) {
             membersWithSavings++;
         }
     }
     // Count pending withdrawal requests.
     for (let i = 0; i < savingsTransactions.length; i++) {
         const transaction = savingsTransactions[i];
         if (
             transaction.type === "withdrawal" &&
             transaction.status === "pending"
         ) {
             pendingWithdrawalCount++;
         }
     }
     MASFA.displayText(
         "totalSavings",
         MASFA.formatMoney(total)
     );
     MASFA.displayText(
         "activeAccounts",
         active
     );
     MASFA.displayText(
         "membersSaving",
         membersWithSavings
     );
     MASFA.displayText(
         "pendingWithdrawals",
         pendingWithdrawalCount
     );
 }
 // ==========================================
 // 8. CREATE TABLE MESSAGE
 // ==========================================
 function displaySavingsMessage(message) {
     if (!savingsTable) {
         return;
     }
     savingsTable.innerHTML = "";
     const row = document.createElement("tr");
     const cell = document.createElement("td");
     cell.colSpan = 8;
     cell.textContent = message;
     row.appendChild(cell);
     savingsTable.appendChild(row);
 }
 // ==========================================
 // 9. CREATE TABLE CELL
 // ==========================================
 function createSavingsCell(value) {
     const cell = document.createElement("td");
     cell.textContent = value ?? "N/A";
     return cell;
 }
 // ==========================================
 // 10. DISPLAY SAVINGS RECORDS
 // ==========================================
 function displaySavings(records) {
     if (!savingsTable) {
         return;
     }
     savingsTable.innerHTML = "";
     if (records.length === 0) {
         displaySavingsMessage("No savings records found.");
         return;
     }
     for (let i = 0; i < records.length; i++) {
         const saving = records[i];
         const row = document.createElement("tr");
         row.appendChild(
             createSavingsCell(saving.memberId)
         );
         row.appendChild(
             createSavingsCell(saving.memberName)
         );
         row.appendChild(
             createSavingsCell(saving.membershipNumber)
         );
         row.appendChild(
             createSavingsCell(saving.accountNumber)
         );
         row.appendChild(
             createSavingsCell(
                 MASFA.formatMoney(saving.balance)
             )
         );
         row.appendChild(
             createSavingsCell(
                 saving.dateOpened
                     ? MASFA.formatDate(saving.dateOpened)
                     : "No transactions"
             )
         );
         const statusCell = document.createElement("td");
         const badge = document.createElement("span");
         const status = String(
             saving.status || "unknown"
         ).toLowerCase();
         badge.className = status;
         badge.textContent =
             status.charAt(0).toUpperCase() +
             status.slice(1);
         statusCell.appendChild(badge);
         row.appendChild(statusCell);
         const actionsCell = document.createElement("td");
         const viewButton = document.createElement("button");
         viewButton.type = "button";
         viewButton.textContent = "View";
         viewButton.className = "view-saving-btn";
         viewButton.dataset.id = saving.memberId;
         actionsCell.appendChild(viewButton);
         row.appendChild(actionsCell);
         savingsTable.appendChild(row);
     }
 }
 // ==========================================
 // 11. SEARCH SAVINGS RECORDS
 // ==========================================
 function searchSavings() {
     const searchValue = savingsSearch
         ? savingsSearch.value.toLowerCase().trim()
         : "";
     const selectedStatus = savingsStatusFilter
         ? savingsStatusFilter.value.toLowerCase()
         : "all";
     const filteredSavings = [];
     for (let i = 0; i < savingsAccounts.length; i++) {
         const saving = savingsAccounts[i];
         const memberName = String(
             saving.memberName || ""
         ).toLowerCase();
         const membershipNumber = String(
             saving.membershipNumber || ""
         ).toLowerCase();
         const memberId = String(
             saving.memberId || ""
         ).toLowerCase();
         const matchesSearch =
             memberName.includes(searchValue) ||
             membershipNumber.includes(searchValue) ||
             memberId.includes(searchValue);
         const status = String(
             saving.status || ""
         ).toLowerCase();
         const matchesStatus =
             selectedStatus === "all" ||
             status === selectedStatus;
         if (matchesSearch && matchesStatus) {
             filteredSavings.push(saving);
         }
     }
     displaySavings(filteredSavings);
 }
 // ==========================================
 // 12. VIEW SAVINGS DETAILS
 // ==========================================
 function viewSavings(id) {
     const saving = findSavingsAccount(id);
     if (!saving) {
         alert("Savings record not found.");
         return;
     }
     let transactionDetails = "";
     if (saving.transactions.length === 0) {
         transactionDetails = "No savings transactions.";
     } else {
         for (let i = 0; i < saving.transactions.length; i++) {
             const transaction = saving.transactions[i];
             transactionDetails +=
                 "\n" +
                 (i + 1) + ". " +
                 String(transaction.type || "Transaction").toUpperCase() +
                 " - " +
                 MASFA.formatMoney(transaction.amount) +
                 " - " +
                 String(transaction.status || "unknown").toUpperCase() +
                 " - " +
                 MASFA.formatDate(transaction.date);
         }
     }
     alert(
         "MEMBER SAVINGS DETAILS\n\n" +
         "Member: " + saving.memberName + "\n" +
         "Member ID: " + saving.memberId + "\n" +
         "Membership Number: " + saving.membershipNumber + "\n" +
         "Account Number: " + saving.accountNumber + "\n" +
         "Approved Deposits: " +
         MASFA.formatMoney(saving.totalDeposits) + "\n" +
         "Approved Withdrawals: " +
         MASFA.formatMoney(saving.totalWithdrawals) + "\n" +
         "Current Balance: " +
         MASFA.formatMoney(saving.balance) + "\n" +
         "Pending Deposits: " +
         MASFA.formatMoney(saving.pendingDeposits) + "\n" +
         "Pending Withdrawals: " +
         MASFA.formatMoney(saving.pendingWithdrawals) + "\n" +
         "Member Status: " + saving.status + "\n" +
         "Transactions: " + saving.transactionCount + "\n\n" +
         "TRANSACTION HISTORY\n" +
         transactionDetails
     );
 }
 // ==========================================
 // 13. EVENT LISTENERS
 // ==========================================
 if (savingsSearch) {
     savingsSearch.addEventListener(
         "input",
         searchSavings
     );
 }
 if (savingsStatusFilter) {
     savingsStatusFilter.addEventListener(
         "change",
         searchSavings
     );
 }
 if (savingsTable) {
     savingsTable.addEventListener("click", function(event) {
         const button = event.target.closest(".view-saving-btn");
         if (!button || !savingsTable.contains(button)) {
             return;
         }
         const id = button.dataset.id;
         if (id) {
             viewSavings(id);
         }
     });
 }
 // ==========================================
 // 14. INITIALIZE ADMIN SAVINGS
 // ==========================================
 loadSavingsData();
