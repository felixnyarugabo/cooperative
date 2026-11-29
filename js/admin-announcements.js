
 // ==========================================
 // 13. DISPLAY ANNOUNCEMENTS
 // ==========================================

function displayAnnouncements(records) {

    if (!announcementsTable) {
        return;
    }

    // Clear previous table records.

    announcementsTable.innerHTML = "";


    // Check whether announcements exist.

    if (records.length === 0) {

        showTableMessage("No announcements found.");

        return;

    }


    // Display each announcement.

    for (let i = 0; i < records.length; i++) {

        const announcement = records[i];

        const row = document.createElement("tr");

        const status = String(
            announcement.status || "published"
        ).toLowerCase();


        // Announcement ID.

        addCell(row, announcement.id);


        // Announcement title.

        addCell(row, announcement.title);


        // Announcement category.

        addCell(
            row,
            announcement.category || "general"
        );


        // Announcement audience.

        addCell(
            row,
            announcement.audience || "all"
        );


        // Date created.

        addCell(
            row,
            formatDate(announcement.createdAt)
        );


        // Status cell with CSS class.

        const statusCell = document.createElement("td");

        statusCell.textContent = status;

        statusCell.className = status;

        row.appendChild(statusCell);


        // ACTIONS CELL.

        const actionCell = document.createElement("td");


        // VIEW BUTTON.

        actionCell.appendChild(
            createActionButton(
                "View",
                "view-btn",
                announcement.id
            )
        );


        // EDIT BUTTON.

        actionCell.appendChild(
            createActionButton(
                "Edit",
                "edit-btn",
                announcement.id
            )
        );


        // ARCHIVE OR RESTORE BUTTON.

        if (status === "archived") {

            actionCell.appendChild(
                createActionButton(
                    "Restore",
                    "restore-btn",
                    announcement.id
                )
            );

        } else {

            actionCell.appendChild(
                createActionButton(
                    "Archive",
                    "archive-btn",
                    announcement.id
                )
            );

        }


        // PUBLISH BUTTON.

        if (status !== "published") {

            actionCell.appendChild(
                createActionButton(
                    "Publish",
                    "publish-btn",
                    announcement.id
                )
            );

        }


        // DELETE BUTTON.

        actionCell.appendChild(
            createActionButton(
                "Delete",
                "delete-btn",
                announcement.id
            )
        );


        // Add actions to row.

        row.appendChild(actionCell);


        // Add row to table.

        announcementsTable.appendChild(row);

    }

}
