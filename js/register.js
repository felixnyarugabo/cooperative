
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// MEMBER REGISTRATION
// BACKEND CONNECTED
// USES SHARED MAIN.JS FUNCTIONS
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("registerForm");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirmPassword");
    const message = document.getElementById("registerMessage");

    if (!registerForm || !password || !confirmPassword || !message) {
        console.error("Registration form elements are missing.");
        return;
    }

    // DISPLAY MESSAGES
    function showMessage(text, success = false) {
        message.textContent = text;
        message.style.color = success ? "#087A50" : "#B42318";
    }

    // SHOW / HIDE PASSWORD
    const passwordButtons = document.querySelectorAll(".password-toggle");

    for (let i = 0; i < passwordButtons.length; i++) {

        const button = passwordButtons[i];

        button.addEventListener("click", function () {

            const field = document.getElementById(this.dataset.target);

            if (!field) return;

            const isHidden = field.type === "password";

            field.type = isHidden ? "text" : "password";

            this.textContent = isHidden ? "Hide" : "Show";

            this.setAttribute(
                "aria-label",
                isHidden ? "Hide password" : "Show password"
            );

        });

    }

    // REGISTER MEMBER
    async function registerMember(event) {

        event.preventDefault();

        const fullName = document.getElementById("fullName")?.value.trim();
        const email = document.getElementById("email")?.value.trim();
        const phone = document.getElementById("phone")?.value.trim();

        const passwordValue = password.value;
        const confirmPasswordValue = confirmPassword.value;

        const terms = document.getElementById("terms");

        // VALIDATE REQUIRED FIELDS
        if (
            !fullName ||
            !email ||
            !phone ||
            !passwordValue ||
            !confirmPasswordValue
        ) {
            showMessage("Please complete all required fields.");
            return;
        }

        if (fullName.length < 3) {
            showMessage("Please enter your full name.");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            showMessage("Please enter a valid email address.");
            return;
        }

        if (!/^[0-9+\-\s()]{9,20}$/.test(phone)) {
            showMessage("Please enter a valid phone number.");
            return;
        }

        if (passwordValue.length < 8) {
            showMessage("Password must contain at least 8 characters.");
            return;
        }

        if (passwordValue !== confirmPasswordValue) {
            showMessage("Passwords do not match.");
            confirmPassword.focus();
            return;
        }

        if (!terms || !terms.checked) {
            showMessage("Please accept the Terms and Conditions.");
            return;
        }

        // PREPARE SUBMIT BUTTON
        const submitButton = registerForm.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        const originalText = submitButton
            ? (submitButton.textContent || submitButton.value)
            : "";

        if (submitButton) {
            submitButton.disabled = true;

            if (submitButton.tagName === "INPUT") {
                submitButton.value = "Creating account...";
            } else {
                submitButton.textContent = "Creating account...";
            }
        }

        showMessage("Submitting your registration...", true);

        try {

            // SEND REGISTRATION DATA TO BACKEND
            const data = await MASFA.apiRequest("/register", {
                method: "POST",

                body: JSON.stringify({
                    name: fullName,
                    email: email,
                    phone: phone,
                    password: passwordValue
                })
            });

            if (!data.member || !data.member.id) {
                throw new Error(
                    "Registration response did not contain valid member information."
                );
            }

            // REGISTRATION SUCCESS
            showMessage(
                data.message ||
                "Registration successful. Your account is pending approval.",
                true
            );

            registerForm.reset();

        } catch (error) {

            console.error("Registration error:", error);

            showMessage(error.message || "Registration failed.");

        } finally {

            // RESTORE SUBMIT BUTTON
            if (submitButton) {
                submitButton.disabled = false;

                if (submitButton.tagName === "INPUT") {
                    submitButton.value = originalText;
                } else {
                    submitButton.textContent = originalText;
                }
            }

        }

    }

    // LISTEN FOR FORM SUBMISSION
    registerForm.addEventListener("submit", registerMember);

});
