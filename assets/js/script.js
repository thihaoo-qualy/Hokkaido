const acc = document.querySelectorAll(".accord-btn");

acc.forEach((item) => {

    const button = item.querySelector(".accordion");

    button.addEventListener("click", function() {

        // Get the panel immediately after accord-btn
        const panel = item.nextElementSibling;

        // Check whether the selected panel is already open
        const isExpanded = this.getAttribute("aria-expanded") === "true";

        // Close all panels and reset their buttons
        acc.forEach((otherItem) => {

            const otherButton = otherItem.querySelector(".accordion");

            otherButton.classList.remove("active");

            otherButton.setAttribute("aria-expanded", "false");

            otherItem.nextElementSibling.style.display = "none";

        });

        // Open the selected panel if it was previously closed
        if (!isExpanded) {

            this.classList.add("active");

            this.setAttribute("aria-expanded", "true");

            panel.style.display = "block";

        }

    });

});


const menuCheckbox = document.getElementById("menuCheckbox");

document.querySelectorAll(".menu-links a").forEach((link) => {
    link.addEventListener("click", () => {
        menuCheckbox.checked = false;
    });
});
