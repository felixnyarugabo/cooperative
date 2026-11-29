
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// MEMBER PROFILE MANAGEMENT
// BACKEND CONNECTED
// ==========================================


// 1. GET LOGGED-IN MEMBER

const currentMember = MASFA.getCurrentMember();


// 2. GET HTML ELEMENTS

const headerMemberName =
    document.getElementById("headerMemberName");

const headerProfileInitials =
    document.getElementById("headerProfileInitials");

const profileInitials =
    document.getElementById("profileInitials");

const profileName =
    document.getElementById("profileName");

const profileEmail =
    document.getElementById("profileEmail");

const profileStatus =
    document.getElementById("profileStatus");

const profileMembership =
    document.getElementById("profileMembership");

const fullName =
    document.getElementById("fullName");

const emailAddress =
    document.getElementById("emailAddress");

const phoneNumber =
    document.getElementById("phoneNumber");

const gender =
    document.getElementById("gender");

const dateOfBirth =
    document.getElementById("dateOfBirth");

const membershipDate =
    document.getElementById("membershipDate");

const county =
    document.getElementById("county");

const address =
    document.getElementById("address");

const editProfileBtn =
    document.getElementById("editProfileBtn");

const changePasswordBtn =
    document.getElementById("changePasswordBtn");


// 3. CHECK LOGIN

if (!currentMember) {

    window.location.href = "login.html";

}


// 4. GENERATE MEMBER INITIALS

function getMemberInitials(name) {

    const nameParts = String(name || "Member")
        .trim()
        .split(/\s+/);

    const firstInitial =
        nameParts[0]?.charAt(0).toUpperCase() || "M";

    const lastInitial =
        nameParts.length > 1
            ? nameParts[nameParts.length - 1]
                .charAt(0).toUpperCase()
            : "";

    return firstInitial + lastInitial;

}


// 5. DISPLAY MEMBER PROFILE

function displayProfile() {

    if (!currentMember) {
        return;
    }

    const memberName = currentMember.name || "Member";

    const initials = getMemberInitials(memberName);

    // Header information.

    MASFA.displayText(
        "headerMemberName",
        memberName
    );

    // Profile overview.

    MASFA.displayText(
        "profileName",
        memberName
    );

    MASFA.displayText(
        "profileEmail",
        currentMember.email || "Not provided"
    );

    MASFA.displayText(
        "profileStatus",
        currentMember.status || "Unknown"
    );

    MASFA.displayText(
        "profileMembership",
        currentMember.membershipNumber || "Not assigned"
    );

    // Personal information.

    MASFA.displayText(
        "fullName",
        memberName
    );

    MASFA.displayText(
        "emailAddress",
        currentMember.email || "Not provided"
    );

    MASFA.displayText(
        "phoneNumber",
        currentMember.phone || "Not provided"
    );

    // These fields are not supported by the current backend.

    MASFA.displayText("gender", "Not provided");

    MASFA.displayText("dateOfBirth", "Not provided");

    MASFA.displayText("county", "Not provided");

    MASFA.displayText("address", "Not provided");

    // Registration date.

    MASFA.displayText(
        "membershipDate",
        currentMember.createdAt
            ? MASFA.formatDate(currentMember.createdAt)
            : "Not available"
    );

    // Update both profile initials.

    if (profileInitials) {
        profileInitials.textContent = initials;
    }

    if (headerProfileInitials) {
        headerProfileInitials.textContent =
            initials.charAt(0);
    }

}


// 6. EDIT MEMBER PROFILE

async function editProfile() {

    if (!currentMember) {
        return;
    }

    const name = prompt(
        "Enter your full name:",
        currentMember.name || ""
    );

    if (name === null) {
        return;
    }

    if (name.trim().length < 3) {

        alert("Please enter a valid full name.");

        return;

    }

    const email = prompt(
        "Enter your email address:",
        currentMember.email || ""
    );

    if (email === null) {
        return;
    }

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {

        alert("Please enter a valid email address.");

        return;

    }

    const phone = prompt(
        "Enter your phone number:",
        currentMember.phone || ""
    );

    if (phone === null) {
        return;
    }

    const phonePattern =
        /^[0-9+\-\s()]{9,20}$/;

    if (!phonePattern.test(phone.trim())) {

        alert("Please enter a valid phone number.");

        return;

    }

    try {

        const result = await MASFA.apiRequest(
            `/members/${encodeURIComponent(currentMember.id)}`,
            {
                method: "PUT",

                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim(),
                    phone: phone.trim()
                })
            }
        );

        if (!result.member) {

            throw new Error(
                "The backend did not return updated member information."
            );

        }

        // Update the logged-in member.

        Object.assign(
            currentMember,
            result.member
        );

        MASFA.saveCurrentMember(currentMember);

        // Refresh the displayed information.

        displayProfile();

        alert(
            "Your profile has been updated successfully."
        );

    } catch (error) {

        console.error(
            "Profile update error:",
            error
        );

        alert(error.message);

    }

}


// 7. CHANGE PASSWORD

function changePassword() {

    alert(
        "Password changing is not available yet.\n\n" +
        "The backend needs a secure member password-change " +
        "endpoint before this feature can work."
    );

}


// 8. REGISTER BUTTON EVENTS

if (editProfileBtn) {

    editProfileBtn.addEventListener(
        "click",
        editProfile
    );

}

if (changePasswordBtn) {

    changePasswordBtn.addEventListener(
        "click",
        changePassword
    );

}


// 9. INITIALIZE PROFILE PAGE

if (currentMember) {

    displayProfile();

}
