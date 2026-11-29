
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// SHARED FRONTEND FUNCTIONS
// ==========================================

// Use an IIFE to prevent shared variables from
// conflicting with variables in other JS files.

window.MASFA = (function () {

    // ==========================================
    // 1. API CONFIGURATION
    // ==========================================

    const API_URL = "http://localhost:5000/api";

    // ==========================================
    // 2. API REQUEST FUNCTION
    // ==========================================

    async function apiRequest(endpoint, options = {}) {

        let response;

        try {

            const headers = {
                ...options.headers
            };

            if (options.body && !headers["Content-Type"]) {
                headers["Content-Type"] = "application/json";
            }

            response = await fetch(`${API_URL}${endpoint}`, {
                ...options,
                headers
            });

        } catch (error) {

            throw new Error(
                "Cannot connect to the server. Please check that the backend is running."
            );

        }

        let data;

        try {

            data = await response.json();

        } catch (error) {

            throw new Error(
                "The server returned an invalid response."
            );

        }

        if (!response.ok) {

            throw new Error(
                data.message || "The request could not be completed."
            );

        }

        return data;
    }

    // ==========================================
    // 3. GET LOGGED-IN MEMBER
    // ==========================================

    function getCurrentMember() {

        try {

            const member = JSON.parse(
                localStorage.getItem("masfaMember") || "null"
            );

            if (!member || !member.id) {
                return null;
            }

            return member;

        } catch (error) {

            console.error(
                "Could not retrieve member information:",
                error
            );

            return null;
        }
    }

    // ==========================================
    // 4. SAVE MEMBER INFORMATION
    // ==========================================

    function saveCurrentMember(member) {

        if (!member || !member.id) {
            throw new Error("Valid member information is required.");
        }

        localStorage.setItem(
            "masfaMember",
            JSON.stringify(member)
        );
    }

    // ==========================================
    // 5. LOG OUT MEMBER
    // ==========================================

    function logout() {

        localStorage.removeItem("masfaMember");

        window.location.href = "login.html";
    }

    // ==========================================
    // 6. FORMAT MONEY
    // ==========================================

    function formatMoney(amount) {

        return new Intl.NumberFormat("en-KE", {
            style: "currency",
            currency: "KES",
            minimumFractionDigits: 2
        }).format(Number(amount) || 0);
    }

    // ==========================================
    // 7. FORMAT DATE
    // ==========================================

    function formatDate(dateValue) {

        if (!dateValue) {
            return "Not available";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Invalid date";
        }

        return date.toLocaleDateString("en-KE", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // ==========================================
    // 8. DISPLAY TEXT
    // ==========================================

    function displayText(elementId, value) {

        const element = document.getElementById(elementId);

        if (element) {
            element.textContent = value ?? "";
        }
    }

    // ==========================================
    // 9. CREATE HTML ELEMENT SAFELY
    // ==========================================

    function createElement(tagName, text, className) {

        const element = document.createElement(tagName);

        if (text !== undefined && text !== null) {
            element.textContent = text;
        }

        if (className) {
            element.className = className;
        }

        return element;
    }

    // ==========================================
    // 10. DISPLAY MESSAGE
    // ==========================================

    function showMessage(elementId, message, type = "error") {

        const element = document.getElementById(elementId);

        if (!element) return;

        element.textContent = message;
        element.className = type;
    }

    // ==========================================
    // 11. CLEAR FORM
    // ==========================================

    function clearForm(formId) {

        const form = document.getElementById(formId);

        if (form && typeof form.reset === "function") {
            form.reset();
        }
    }

    // ==========================================
    // 12. PUBLIC FUNCTIONS
    // ==========================================

    return Object.freeze({

        apiRequest,
        getCurrentMember,
        saveCurrentMember,
        logout,
        formatMoney,
        formatDate,
        displayText,
        createElement,
        showMessage,
        clearForm

    });

})();
