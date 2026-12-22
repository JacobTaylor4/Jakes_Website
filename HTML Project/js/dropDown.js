document.addEventListener("click", function (event) {

    const button = event.target.closest(".dropdown-button");
    const currentDropdown = event.target.closest(".dropDownElement");

    // If a dropdown button was clicked
    if (button) {

        const dropdown = button.closest(".dropDownElement");
        const content = dropdown.querySelector(".dropdown-content");

        // Close all other dropdowns
        document.querySelectorAll(".dropDownElement").forEach(item => {
            const otherContent = item.querySelector(".dropdown-content");

            if (otherContent !== content) {
                otherContent.hidden = true;
            }
        });

        // Toggle the selected dropdown
        content.hidden = !content.hidden;

        return;
    }

    // Close dropdowns when clicking outside them
    document.querySelectorAll(".dropDownElement").forEach(item => {

        if (item !== currentDropdown) {
            item.querySelector(".dropdown-content").hidden = true;
        }

    });

});