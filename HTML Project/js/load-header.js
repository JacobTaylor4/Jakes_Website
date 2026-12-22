const headerContainer = document.getElementById("header");

fetch("../components/header.html")
    .then(response => {
        if (!response.ok) {
            throw new Error("Failed to load header");
        }

        return response.text();
    })
    .then(html => {
        headerContainer.innerHTML = html;

        // Tell other JavaScript that the header is ready
        document.dispatchEvent(new Event("headerLoaded"));

    })
    .catch(error => console.error(error));