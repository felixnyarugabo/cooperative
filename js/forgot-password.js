
// ==========================================
// MASFA FORGOT PASSWORD
// FRONTEND VALIDATION
// ==========================================


// 1. GET HTML ELEMENTS

const forgotPasswordForm = document.getElementById("forgotPasswordForm");

const emailInput = document.getElementById("email");

const forgotMessage = document.getElementById("forgotMessage");


// 2. DISPLAY MESSAGE

function showForgotMessage(message, type = "error") {

    forgotMessage.textContent = message;

    forgotMessage.className = `form-message ${type}`;

}


// 3. HANDLE FORM SUBMISSION

if (forgotPasswordForm) {

    forgotPasswordForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const email = emailInput.value.trim();


        // CHECK EMAIL

        if (!email) {

            showForgotMessage("Please enter your email address.");

            return;

        }


        // PASSWORD RECOVERY IS NOT YET CONNECTED

        showForgotMessage(
            "Password recovery is not available yet. Please contact the MASFA administrator for assistance.",
            "error"
        );

    });

}
