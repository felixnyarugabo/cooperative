
// ==========================================
// MASFA ADMIN PROFILE
// SAFE FRONTEND VERSION
// ==========================================


// 1. GET HTML ELEMENTS

const adminName = document.getElementById("adminName");

const profileInitials = document.getElementById("profileInitials");

const profileDisplayName = document.getElementById("profileDisplayName");

const profileRole = document.getElementById("profileRole");

const firstName = document.getElementById("firstName");

const lastName = document.getElementById("lastName");

const email = document.getElementById("email");

const phone = document.getElementById("phone");

const username = document.getElementById("username");

const adminId = document.getElementById("adminId");

const profileForm = document.getElementById("profileForm");

const passwordForm = document.getElementById("passwordForm");


// ==========================================
// 2. DISPLAY INITIAL ADMINISTRATOR INFORMATION
// ==========================================

// No administrator profile API exists yet.
// Do not invent or store administrator credentials here.

if (adminId) {

    adminId.value = "Not configured";

}


// ==========================================
// 3. DISPLAY PROFILE NAME
// ==========================================

function displayAdminProfile() {

    if (!firstName || !lastName) {
        return;
    }

    const fullName =
        `${firstName.value.trim()} ${lastName.value.trim()}`.trim();

    if (fullName) {

        if (adminName) {
            adminName.textContent = fullName;
        }

        if (profileDisplayName) {
            profileDisplayName.textContent = fullName;
        }

        if (profileInitials) {

            const initials = fullName
                .split(/\s+/)
                .map(part => part.charAt(0))
                .join("")
                .substring(0, 2);

            profileInitials.textContent = initials.toUpperCase();

        }

    }

}


// ==========================================
// 4. UPDATE ADMINISTRATOR PROFILE
// ==========================================

function updateAdminProfile(event) {

    event.preventDefault();

    const updatedFirstName = firstName.value.trim();

    const updatedLastName = lastName.value.trim();

    const updatedEmail = email.value.trim();

    const updatedPhone = phone.value.trim();

    const updatedUsername = username.value.trim();


    // VALIDATE REQUIRED FIELDS

    if (
        !updatedFirstName ||
        !updatedLastName ||
        !updatedEmail ||
        !updatedPhone ||
        !updatedUsername
    ) {

        alert("Please fill in all profile fields.");

        return;

    }


    // VALIDATE EMAIL

    if (!email.validity.valid) {

        alert("Please enter a valid email address.");

        return;

    }


    // BACKEND SUPPORT IS NOT AVAILABLE

    alert(
        "Your profile details have been validated, " +
        "but cannot be saved yet. Administrator profile " +
        "updates require backend support."
    );

}


// ==========================================
// 5. CONNECT PROFILE FORM
// ==========================================

if (profileForm) {

    profileForm.addEventListener(
        "submit",
        updateAdminProfile
    );

}


// ==========================================
// 6. UPDATE ADMINISTRATOR PASSWORD
// ==========================================

function updateAdminPassword(event) {

    event.preventDefault();

    const currentPassword =
        document.getElementById("currentPassword").value;

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;


    // CHECK CURRENT PASSWORD

    if (!currentPassword) {

        alert("Please enter your current password.");

        return;

    }


    // CHECK PASSWORD LENGTH

    if (newPassword.length < 8) {

        alert("New password must contain at least 8 characters.");

        return;

    }


    // CHECK PASSWORD MATCH

    if (newPassword !== confirmPassword) {

        alert("New passwords do not match.");

        return;

    }


    // BACKEND SUPPORT IS NOT AVAILABLE

    alert(
        "Your new password meets the basic requirements, " +
        "but cannot be changed yet. Secure administrator " +
        "password updates require backend support."
    );

}


// ==========================================
// 7. CONNECT PASSWORD FORM
// ==========================================

if (passwordForm) {

    passwordForm.addEventListener(
        "submit",
        updateAdminPassword
    );

}


// ==========================================
// 8. INITIALIZE PROFILE PAGE
// ==========================================

displayAdminProfile();
