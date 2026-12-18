
document.addEventListener("DOMContentLoaded", () => {

    const tabs = document.querySelectorAll(".history-tab");

    const panels = {
        "all-bets": "liveBetProgressLayout",
        "previous": "previouseBetLayout",
        "top": "topBetLayout"
    };

    const lists = {
        "all-bets": "bets-list",
        "previous": "previouse-top-list",
        "top": "previouse-bets-list"
    };

    const headers = {
        "all-bets": "all-bets",
        "previous": "all-bets"
    };

    let currentTab = null;
    let allBetsLoadingToken = 0;

    // =========================================
    // ALL BETS LOADING
    // =========================================

    function showAllBetsWithLoading() {

        const token = ++allBetsLoadingToken;

        const listContainer = document.getElementById("bets-list");
        const headerContainer = document.getElementById("bets-list-headers");

        if (!listContainer || !headerContainer) return;

        // শুধু Bets List hide হবে
        listContainer.style.setProperty("display", "none", "important");

        // Spinner animation CSS
        if (!document.getElementById("all-bets-spinner-style")) {

            const style = document.createElement("style");

            style.id = "all-bets-spinner-style";

            style.textContent = `
                @keyframes allBetsSpin {
                    from {
                        transform: rotate(0deg);
                    }
                    to {
                        transform: rotate(360deg);
                    }
                }

                #all-bets-loading svg {
                    width: 30px;
                    height: 30px;
                    display: block;
                    animation: allBetsSpin 1000ms linear infinite;
                    transform-origin: center;
                }
            `;

            document.head.appendChild(style);
        }

        // Spinner তৈরি
        let spinner = document.getElementById("all-bets-loading");

        if (!spinner) {

            spinner = document.createElement("div");
            spinner.id = "all-bets-loading";

            spinner.style.cssText = `
                width: 100%;
                min-height: 100px;
                padding: 20px;
                box-sizing: border-box;
                display: none;
                align-items: center;
                justify-content: center;
            `;

            spinner.innerHTML = `
                <svg viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">

                    <circle
                        cx="15"
                        cy="15"
                        r="12.5"
                        fill="none"
                        stroke="rgba(85,85,85,0.333)"
                        stroke-width="3"
                    />

                    <circle
                        cx="15"
                        cy="15"
                        r="12.5"
                        fill="none"
                        stroke="#FFFFFF"
                        stroke-width="3"
                        stroke-linecap="round"
                        stroke-dasharray="19.635 78.54"
                    />

                </svg>
            `;

            // Header-এর নিচে Spinner
            headerContainer.insertAdjacentElement("afterend", spinner);
        }

        spinner.style.display = "flex";

        const startTime = Date.now();

        // Live Bets render
        window.liveBetManager?.renderLiveBets?.();

        // Minimum 2 seconds loading
        const remaining = Math.max(
            0,
            1000 - (Date.now() - startTime)
        );

        setTimeout(() => {

            if (token !== allBetsLoadingToken) return;
            if (currentTab !== "all-bets") return;

            // Spinner hide
            spinner.style.display = "none";

            // শুধু Bets List visible
            listContainer.style.removeProperty("display");

        }, remaining);
    }


    // =========================================
    // TAB SWITCHING
    // =========================================

    function switchHistoryTab(selectedTab) {

        if (currentTab === selectedTab) return;

        currentTab = selectedTab;

        // পুরোনো All Bets Loading বাতিল
        if (selectedTab !== "all-bets") {

            allBetsLoadingToken++;

            const spinner = document.getElementById("all-bets-loading");

            if (spinner) {
                spinner.style.display = "none";
            }
        }


        // =====================================
        // TAB ACTIVE
        // =====================================

        tabs.forEach(item => {

            item.classList.toggle(
                "active",
                item.dataset.tab === selectedTab
            );

        });


        // =====================================
        // PANEL SWITCHING
        // =====================================

   // =====================================
// PANEL SWITCHING
// =====================================

Object.entries(panels).forEach(([key, id]) => {

    const panel = document.getElementById(id);

    if (!panel) return;

    const isSelected = key === selectedTab;

    panel.classList.toggle("active", isSelected);

    panel.style.setProperty(
        "display",
        isSelected ? "block" : "none",
        "important"
    );

});


        // =====================================
        // LIST SWITCHING
        // =====================================

        Object.entries(lists).forEach(([key, id]) => {

            const list = document.getElementById(id);

            if (!list) return;

            const isSelected = key === selectedTab;

            list.classList.toggle("active", isSelected);

            if (key === "all-bets") {

                // All Bets list Loading function নিয়ন্ত্রণ করবে
                return;
            }

            list.style.setProperty(
                "display",
                isSelected ? "" : "none",
                "important"
            );

        });


        // =====================================
        // HEADER SWITCHING
        // =====================================

        document.querySelectorAll(
            "#bets-list-headers .bets-list-header"
        ).forEach(header => {

            header.classList.remove("active");

        });

        const headerName = headers[selectedTab];

        if (headerName) {

            document.querySelector(
                `#bets-list-headers .bets-list-header[data-header="${headerName}"]`
            )?.classList.add("active");

        }


        // =====================================
        // ALL BETS
        // =====================================

        if (selectedTab === "all-bets") {

            showAllBetsWithLoading();

        }


        // =====================================
        // PREVIOUS HISTORY
        // =====================================

        if (selectedTab === "previous") {

            const manager = window.liveBetManager;

            // Previous Bets render
            manager?.renderPreviousBets?.();

            // Crash Point update
            const crashValue = document.querySelector(
                "#previouseBetLayout .previous-result-value"
            );

            const crashPoint =
                manager?.getPreviousCrashPoint?.() || 0;

            if (crashValue && crashPoint > 0) {

                crashValue.textContent =
                    crashPoint.toFixed(2) + "x";

            }

        }

    }


    // =========================================
    // TAB CLICK
    // =========================================

    tabs.forEach(tab => {

        tab.addEventListener("click", () => {

            if (tab.dataset.tab === currentTab) return;

            switchHistoryTab(tab.dataset.tab);

        });

    });


    // =========================================
    // DEFAULT TAB
    // =========================================

    switchHistoryTab("all-bets");


    // =========================================
    // PROGRESS BAR
    // =========================================

    const progressFill = document.getElementById(
        "live-progress-fill"
    );

    if (progressFill) {
        progressFill.style.width = "75%";
    }

});







/* =================================
   TOP BET TAB SWITCHING
================================= */

document.addEventListener("DOMContentLoaded", () => {

    const topBetTabs = document.querySelectorAll(".top-bet-tab");

    topBetTabs.forEach(tab => {

        tab.addEventListener("click", () => {

            const group = tab.dataset.tabGroup;

            // একই গ্রুপের আগের Active সরানো
            document.querySelectorAll(
                `.top-bet-tab[data-tab-group="${group}"]`
            ).forEach(item => {
                item.classList.remove("active");
            });

            // ক্লিক করা Tab Active করা
            tab.classList.add("active");

        });

    });

});