document.addEventListener("DOMContentLoaded", () => {

    const tabs = document.querySelectorAll(".history-tab");

    const panels = {
        "all-bets": "liveBetProgressLayout",
        "previous": "previouseBetLayout",
        "top": "topBetLayout"
    };

    tabs.forEach(tab => {

        tab.addEventListener("click", () => {

            const selectedTab = tab.dataset.tab;

            // Update active tab
            tabs.forEach(item => {
                item.classList.remove("active");
            });

            tab.classList.add("active");

            // Hide all panels
            Object.values(panels).forEach(id => {
                document.getElementById(id).classList.remove("active");
            });

            // Show selected panel
            const panelId = panels[selectedTab];

            if (panelId) {
                document.getElementById(panelId).classList.add("active");
            }

        });

    });

});
document.getElementById("live-progress-fill").style.width = "75%";



