 // ==========================================
 // MASFA COOPERATIVE MANAGEMENT SYSTEM
 // MEMBER SAVINGS MANAGEMENT
 // BACKEND CONNECTED
 // USES SHARED MAIN.JS FUNCTIONS
 // ==========================================
 // ==========================================
 // 1. HTML ELEMENTS
 // ==========================================
 const savingsBalance = document.getElementById("savingsBalance");
 const totalDeposits = document.getElementById("totalDeposits");
 const totalWithdrawals = document.getElementById("totalWithdrawals");
 const savingsHistory = document.getElementById("savingsHistory");
 const savingsFilter = document.getElementById("savingsFilter");
 const depositBtn = document.querySelector(".deposit-btn");
 const withdrawBtn = document.querySelector(".withdraw-btn");
 // ==========================================
 // 2. MEMBER INFORMATION
 // ==========================================
 let currentMember = null;
 let currentCooperativeId = null;
 let savingsTransactions = [];
 // ==========================================
 // 3. DISPLAY MESSAGE
 // ==========================================
 function showMessage(message) {
     alert(message);
 }
 // ==========================================
 // 4. LOAD LOGGED-IN MEMBER
 // ==========================================
 function loadMember() {
     currentMember = MASFA.getCurrentMember();
     if (!currentMember || !currentMember.id) {
         showMessage("Please log in before accessing your savings.");
         window.location.href = "login.html";
         return false;
     }
     return true;
 }
 // ==========================================
 // 5. LOAD MEMBER COOPERATIVE
 // ==========================================
 async function loadCooperative() {
     const data = await MASFA.apiRequest(
         `/members/${encodeURIComponent(currentMember.id)}/cooperatives`
     );
     const memberships = Array.isArray(data.memberships)
         ? data.memberships
         : [];
     let activeMembership = null;
     for (let i = 0; i < memberships.length; i++) {
         if (
             String(memberships[i].status).toLowerCase() === "active"
         ) {
             activeMembership = memberships[i];
             break;
         }
     }
     if (!activeMembership) {
         throw new Error(
             "You do not have an active cooperative membership."
         );
     }
     currentCooperativeId = activeMembership.cooperativeId;
 }
 // ==========================================
 // 6. LOAD SAVINGS FROM BACKEND
 // ==========================================
 async function loadSavings() {
     const data = await MASFA.apiRequest(
         `/members/${encodeURIComponent(currentMember.id)}/savings`
     );
     savingsTransactions = Array.isArray(data.savings)
         ? data.savings
         : [];
     calculateSavings(data);
     displaySavingsHistory();
 }
 // ==========================================
 // 7. CALCULATE SAVINGS
 // ==========================================
 function calculateSavings(data) {
     MASFA.displayText(
         "savingsBalance",
         MASFA.formatMoney(data.savingsBalance)
     );
     MASFA.displayText(
         "totalDeposits",
         MASFA.formatMoney(data.totalDeposits)
     );
     MASFA.displayText(
         "totalWithdrawals",
         MASFA.formatMoney(data.totalWithdrawals)
     );
 }
 // ==========================================
 // 8. DISPLAY SAVINGS HISTORY
 // ==========================================
 function displaySavingsHistory() {
     if (!savingsHistory) {
         return;
     }
     savingsHistory.innerHTML = "";
     const selectedFilter = savingsFilter
         ? savingsFilter.value
         : "all";
     const filteredTransactions = [];
     // Filter transactions using a manual loop.
     for (let i = 0; i < savingsTransactions.length; i++) {
         const transaction = savingsTransactions[i];
         if (
             selectedFilter === "all" ||
             transaction.type === selectedFilter
         ) {
             filteredTransactions.push(transaction);
         }
     }
     if (filteredTransactions.length === 0) {
         const row = document.createElement("tr");
         const cell = document.createElement("td");
         cell.colSpan = 5;
         cell.textContent = "No transactions found.";
         row.appendChild(cell);
         savingsHistory.appendChild(row);
         return;
     }
     // Display each transaction.
     for (let i = 0; i < filteredTransactions.length; i++) {
         const transaction = filteredTransactions[i];
         const row = document.createElement("tr");
         const description = document.createElement("td");
         description.textContent =
             transaction.description || "Savings transaction";
         const reference = document.createElement("td");
         reference.textContent = transaction.reference || "N/A";
         const date = document.createElement("td");
         date.textContent = MASFA.formatDate(transaction.date);
         const amount = document.createElement("td");
         if (transaction.type === "deposit") {
             amount.textContent =
                 "+ " + MASFA.formatMoney(transaction.amount);
             amount.className = "deposit-amount";
         } else {
             amount.textContent =
                 "- " + MASFA.formatMoney(transaction.amount);
             amount.className = "withdrawal-amount";
         }
         const status = document.createElement("td");
         const badge = document.createElement("span");
         const transactionStatus = String(
             transaction.status || "unknown"
         ).toLowerCase();
         badge.className = transactionStatus;
         badge.textContent =
             transactionStatus.charAt(0).toUpperCase() +
             transactionStatus.slice(1);
         status.appendChild(badge);
         row.append(
             description,
             reference,
             date,
             amount,
             status
         );
         savingsHistory.appendChild(row);
     }
 }
 // ==========================================
 // 9. VALIDATE TRANSACTION AMOUNT
 // ==========================================
 function getTransactionAmount(message) {
     const enteredAmount = prompt(message);
     if (enteredAmount === null) {
         return null;
     }
     const amount = Number(enteredAmount);
     if (
         !Number.isFinite(amount) ||
         amount <= 0 ||
         !Number.isSafeInteger(amount)
     ) {
         showMessage(
             "Please enter a valid positive whole-number amount."
         );
         return null;
     }
     return amount;
 }
 // ==========================================
 // 10. REQUEST SAVINGS DEPOSIT
 // ==========================================
 async function requestDeposit() {
     const amount = getTransactionAmount(
         "Enter deposit amount:"
     );
     if (amount === null) {
         return;
     }
     try {
         const data = await MASFA.apiRequest("/savings", {
             method: "POST",
             body: JSON.stringify({
                 memberId: currentMember.id,
                 cooperativeId: currentCooperativeId,
                 type: "deposit",
                 amount: amount,
                 description: "Savings Deposit"
             })
         });
         showMessage(
             data.message ||
             "Deposit request submitted. Awaiting approval."
         );
         await loadSavings();
     } catch (error) {
         console.error("Deposit request error:", error);
         showMessage(error.message);
     }
 }
 // ==========================================
 // 11. REQUEST SAVINGS WITHDRAWAL
 // ==========================================
 async function requestWithdrawal() {
     const amount = getTransactionAmount(
         "Enter withdrawal amount:"
     );
     if (amount === null) {
         return;
     }
     try {
         // Get the latest savings information from the backend.
         const balanceData = await MASFA.apiRequest(
             `/members/${encodeURIComponent(currentMember.id)}/savings`
         );
         const approvedBalance = Number(
             balanceData.savingsBalance || 0
         );
         const pendingWithdrawals = Number(
             balanceData.pendingWithdrawals || 0
         );
         // Pending withdrawals are not yet deducted from
         // the approved savings balance.
         const availableBalance =
             approvedBalance - pendingWithdrawals;
         if (amount > availableBalance) {
             showMessage(
                 "Insufficient available savings. Your approved balance is " +
                 MASFA.formatMoney(approvedBalance) +
                 " and pending withdrawals are " +
                 MASFA.formatMoney(pendingWithdrawals) +
                 "."
             );
             return;
         }
         // Submit withdrawal request.
         const data = await MASFA.apiRequest("/savings", {
             method: "POST",
             body: JSON.stringify({
                 memberId: currentMember.id,
                 cooperativeId: currentCooperativeId,
                 type: "withdrawal",
                 amount: amount,
                 description: "Savings Withdrawal"
             })
         });
         showMessage(
             data.message ||
             "Withdrawal request submitted. Awaiting approval."
         );
         await loadSavings();
     } catch (error) {
         console.error("Withdrawal request error:", error);
         showMessage(error.message);
     }
 }
 // ==========================================
 // 12. EVENT LISTENERS
 // ==========================================
 if (depositBtn) {
     depositBtn.addEventListener("click", function() {
         requestDeposit();
     });
 }
 if (withdrawBtn) {
     withdrawBtn.addEventListener("click", function() {
         requestWithdrawal();
     });
 }
 if (savingsFilter) {
     savingsFilter.addEventListener("change", function() {
         displaySavingsHistory();
     });
 }
 // ==========================================
 // 13. INITIALIZE SAVINGS SYSTEM
 // ==========================================
 async function initializeSavings() {
     if (!loadMember()) {
         return;
     }
     try {
         await loadCooperative();
         await loadSavings();
         console.log("Member savings loaded successfully.");
     } catch (error) {
         console.error("Savings initialization error:", error);
         showMessage(error.message);
     }
 }
 initializeSavings();
