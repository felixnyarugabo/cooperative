
// ==========================================
// MASFA RESET PASSWORD
// FRONTEND VALIDATION
// ==========================================


// 1. GET HTML ELEMENTS

const resetPasswordForm = document.getElementById("resetPasswordForm");

const passwordInput = document.getElementById("password");

const confirmPasswordInput = document.getElementById("confirmPassword");

const togglePassword = document.getElementById("togglePassword");

const toggleConfirmPassword = document.getElementById("toggleConfirmPassword");

const resetMessage = document.getElementById("resetMessage");


// 2. DISPLAY MESSAGE

function showResetMessage(message, type = "error") {

    resetMessage.textContent = message;

    resetMessage.className = `form-message ${type}`;

}


// 3. SHOW OR HIDE PASSWORD

function togglePasswordVisibility(button, input) {

    if (!button || !input) {
        return;
    }

    button.addEventListener("click", function() {

        if (input.type === "password") {

            input.type = "text";

            button.textContent = "Hide";

        } else {

            input.type = "password";

            button.textContent = "Show";

        }

    });

}


// 4. CONNECT PASSWORD TOGGLE BUTTONS

togglePasswordVisibility(togglePassword, passwordInput);

togglePasswordVisibility(toggleConfirmPassword, confirmPasswordInput);


// 5. HANDLE RESET FORM

if (resetPasswordForm) {

    resetPasswordForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const password = passwordInput.value;

        const confirmPassword = confirmPasswordInput.value;


        // CHECK PASSWORD LENGTH

        if (password.length < 8) {

            showResetMessage("Password must contain at least 8 characters.");

            return;

        }


        // CHECK PASSWORD MATCH

        if (password !== confirmPassword) {

            showResetMessage("Your passwords do not match.");

            return;

        }


        // BACKEND RESET ROUTE NOT YET AVAILABLE

        showResetMessage(
            "Password reset is not available yet. Please contact the MASFA administrator for assistance.",
            "error"
        );

    });

}
