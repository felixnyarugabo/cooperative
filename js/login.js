
// ==========================================
// MASFA MEMBER LOGIN
// BACKEND CONNECTED
// USES SHARED MAIN.JS FUNCTIONS
// ==========================================

const loginForm = document.getElementById("loginForm");
const passwordField = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginMessage = document.getElementById("loginMessage");

function showLoginMessage(message, success = false) {
    if (!loginMessage) return;

    loginMessage.textContent = message;
    loginMessage.style.color = success ? "#087A50" : "#B42318";
}

// SHOW / HIDE PASSWORD

if (togglePassword && passwordField) {
    togglePassword.addEventListener("click", function () {
        const isHidden = passwordField.type === "password";

        passwordField.type = isHidden ? "text" : "password";
        togglePassword.textContent = isHidden ? "Hide" : "Show";

        togglePassword.setAttribute(
            "aria-label",
            isHidden ? "Hide password" : "Show password"
        );
    });
}

// MEMBER LOGIN

async function loginMember(event) {
    event.preventDefault();

    const emailField = document.getElementById("email");

    if (!emailField || !passwordField) {
        showLoginMessage("Login form fields could not be found.");
        return;
    }

    const email = emailField.value.trim();
    const password = passwordField.value;

    if (!email || !password) {
        showLoginMessage("Please enter your email and password.");
        return;
    }

    const submitButton = loginForm.querySelector(
        'button[type="submit"], input[type="submit"]'
    );

    const originalButtonText = submitButton
        ? submitButton.textContent
        : "";

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Logging in...";
    }

    showLoginMessage("Checking your login details...", true);

    try {
        const data = await MASFA.apiRequest("/login", {
            method: "POST",
            body: JSON.stringify({ email, password })
        });

        if (!data.member || !data.member.id) {
            throw new Error("The server returned invalid member information.");
        }

        MASFA.saveCurrentMember(data.member);

        showLoginMessage("Login successful. Redirecting...", true);

        window.location.href = "dashboard.html";

    } catch (error) {
        console.error("Login error:", error);
        showLoginMessage(error.message);

        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
        }
    }
}

// START LOGIN FORM

if (loginForm) {
    loginForm.addEventListener("submit", loginMember);
}
