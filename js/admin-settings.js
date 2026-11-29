
// ==========================================
// MASFA COOPERATIVE MANAGEMENT SYSTEM
// ADMIN SETTINGS
// FRONTEND LOCAL STORAGE VERSION
// ==========================================


// 1. DEFAULT SETTINGS

const defaultSettings = {

    organization: {
        name: "MASFA",
        email: "info@masfa.org",
        phone: "0712345678",
        location: "Umoja III, Nairobi",
        description:
            "Motivation, Artistry, Skills, Focus and Achievement. " +
            "A community organization promoting unity, accountability, " +
            "financial empowerment and community development."
    },

    notifications: {
        member: true,
        loan: true,
        contribution: true,
        repayment: true
    },

    systemPreferences: {
        name: "MASFA Cooperative Management System",
        currency: "KES",
        dateFormat: "DD/MM/YYYY"
    },

    securitySettings: {
        twoFactorAuth: false,
        loginNotifications: true
    }

};

const SETTINGS_KEY = "masfaAdminSettings";


// 2. LOAD SETTINGS FROM LOCAL STORAGE

function loadSavedSettings() {

    try {

        const savedSettings =
            localStorage.getItem(SETTINGS_KEY);

        if (!savedSettings) {

            return JSON.parse(
                JSON.stringify(defaultSettings)
            );

        }

        const parsedSettings = JSON.parse(savedSettings);

        return {

            organization: {
                ...defaultSettings.organization,
                ...parsedSettings.organization
            },

            notifications: {
                ...defaultSettings.notifications,
                ...parsedSettings.notifications
            },

            systemPreferences: {
                ...defaultSettings.systemPreferences,
                ...parsedSettings.systemPreferences
            },

            securitySettings: {
                ...defaultSettings.securitySettings,
                ...parsedSettings.securitySettings
            }

        };

    }

    catch (error) {

        console.error("Could not load saved settings:", error);

        return JSON.parse(
            JSON.stringify(defaultSettings)
        );

    }

}

let settings = loadSavedSettings();


// 3. HTML ELEMENTS

const adminName = document.getElementById("adminName");

const organizationForm =
    document.getElementById("organizationForm");

const organizationName =
    document.getElementById("organizationName");

const organizationEmail =
    document.getElementById("organizationEmail");

const organizationPhone =
    document.getElementById("organizationPhone");

const organizationLocation =
    document.getElementById("organizationLocation");

const organizationDescription =
    document.getElementById("organizationDescription");


const notificationForm =
    document.getElementById("notificationForm");

const memberNotifications =
    document.getElementById("memberNotifications");

const loanNotifications =
    document.getElementById("loanNotifications");

const contributionNotifications =
    document.getElementById("contributionNotifications");

const repaymentNotifications =
    document.getElementById("repaymentNotifications");


const systemForm =
    document.getElementById("systemForm");

const systemName =
    document.getElementById("systemName");

const currency =
    document.getElementById("currency");

const dateFormat =
    document.getElementById("dateFormat");


const securityForm =
    document.getElementById("securityForm");

const twoFactorAuth =
    document.getElementById("twoFactorAuth");

const loginNotifications =
    document.getElementById("loginNotifications");


// 4. DISPLAY ORGANIZATION SETTINGS

function displayOrganizationSettings() {

    if (organizationName) {
        organizationName.value = settings.organization.name;
    }

    if (organizationEmail) {
        organizationEmail.value = settings.organization.email;
    }

    if (organizationPhone) {
        organizationPhone.value = settings.organization.phone;
    }

    if (organizationLocation) {
        organizationLocation.value = settings.organization.location;
    }

    if (organizationDescription) {
        organizationDescription.value =
            settings.organization.description;
    }

}


// 5. DISPLAY NOTIFICATION SETTINGS

function displayNotificationSettings() {

    if (memberNotifications) {
        memberNotifications.checked =
            settings.notifications.member;
    }

    if (loanNotifications) {
        loanNotifications.checked =
            settings.notifications.loan;
    }

    if (contributionNotifications) {
        contributionNotifications.checked =
            settings.notifications.contribution;
    }

    if (repaymentNotifications) {
        repaymentNotifications.checked =
            settings.notifications.repayment;
    }

}


// 6. DISPLAY SYSTEM PREFERENCES

function displaySystemPreferences() {

    if (systemName) {
        systemName.value = settings.systemPreferences.name;
    }

    if (currency) {
        currency.value = settings.systemPreferences.currency;
    }

    if (dateFormat) {
        dateFormat.value = settings.systemPreferences.dateFormat;
    }

}


// 7. DISPLAY SECURITY SETTINGS

function displaySecuritySettings() {

    if (twoFactorAuth) {
        twoFactorAuth.checked =
            settings.securitySettings.twoFactorAuth;
    }

    if (loginNotifications) {
        loginNotifications.checked =
            settings.securitySettings.loginNotifications;
    }

}


// 8. DISPLAY ALL SETTINGS

function displayAllSettings() {

    displayOrganizationSettings();

    displayNotificationSettings();

    displaySystemPreferences();

    displaySecuritySettings();

}


// 9. SAVE SETTINGS TO LOCAL STORAGE

function saveSettings() {

    try {

        localStorage.setItem(
            SETTINGS_KEY,
            JSON.stringify(settings)
        );

        alert("Settings saved in this browser successfully.");

        return true;

    }

    catch (error) {

        console.error("Could not save settings:", error);

        alert(
            "Unable to save settings. Check your browser storage."
        );

        return false;

    }

}


// 10. SAVE ORGANIZATION SETTINGS

function saveOrganizationSettings(event) {

    event.preventDefault();

    const updatedOrganization = {

        name: organizationName.value.trim(),

        email: organizationEmail.value.trim(),

        phone: organizationPhone.value.trim(),

        location: organizationLocation.value.trim(),

        description: organizationDescription.value.trim()

    };


    if (
        !updatedOrganization.name ||
        !updatedOrganization.email ||
        !updatedOrganization.phone ||
        !updatedOrganization.location ||
        !updatedOrganization.description
    ) {

        alert("Please fill in all organization fields.");

        return;

    }


    if (!organizationEmail.validity.valid) {

        alert("Please enter a valid organization email.");

        return;

    }


    const previousOrganization = settings.organization;

    settings.organization = updatedOrganization;

    if (!saveSettings()) {

        settings.organization = previousOrganization;

        displayOrganizationSettings();

    }

}


// 11. SAVE NOTIFICATION SETTINGS

function saveNotificationSettings(event) {

    event.preventDefault();

    const previousNotifications = settings.notifications;

    settings.notifications = {

        member: memberNotifications.checked,

        loan: loanNotifications.checked,

        contribution: contributionNotifications.checked,

        repayment: repaymentNotifications.checked

    };


    if (!saveSettings()) {

        settings.notifications = previousNotifications;

        displayNotificationSettings();

    }

}


// 12. SAVE SYSTEM PREFERENCES

function saveSystemPreferences(event) {

    event.preventDefault();

    const updatedPreferences = {

        name: systemName.value.trim(),

        currency: currency.value,

        dateFormat: dateFormat.value

    };


    if (!updatedPreferences.name) {

        alert("Please enter a system name.");

        return;

    }


    const previousPreferences = settings.systemPreferences;

    settings.systemPreferences = updatedPreferences;

    if (!saveSettings()) {

        settings.systemPreferences = previousPreferences;

        displaySystemPreferences();

    }

}


// 13. SAVE SECURITY SETTINGS

function saveSecuritySettings(event) {

    event.preventDefault();

    const previousSecuritySettings = settings.securitySettings;

    settings.securitySettings = {

        twoFactorAuth: twoFactorAuth.checked,

        loginNotifications: loginNotifications.checked

    };


    if (!saveSettings()) {

        settings.securitySettings = previousSecuritySettings;

        displaySecuritySettings();

    }

}


// 14. CONNECT FORM EVENTS

if (organizationForm) {

    organizationForm.addEventListener(
        "submit",
        saveOrganizationSettings
    );

}


if (notificationForm) {

    notificationForm.addEventListener(
        "submit",
        saveNotificationSettings
    );

}


if (systemForm) {

    systemForm.addEventListener(
        "submit",
        saveSystemPreferences
    );

}


if (securityForm) {

    securityForm.addEventListener(
        "submit",
        saveSecuritySettings
    );

}


// 15. INITIALIZE SETTINGS PAGE

if (adminName) {

    adminName.textContent = "System Administrator";

}

displayAllSettings();
