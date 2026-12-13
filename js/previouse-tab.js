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







const demoBets = [
    { avatar: 4, username: "5***4", bet: "100.00", x: "1.17x", win: "117.00" },
    { avatar: 9, username: "8***2", bet: "250.00", x: "2.50x", win: "625.00" },
    { avatar: 1, username: "3***7", bet: "50.00", x: "1.45x", win: "72.50" },
    { avatar: 4, username: "6***1", bet: "500.00", x: "3.20x", win: "1600.00" },
    { avatar: 9, username: "2***9", bet: "100.00", x: "1.05x", win: "105.00" },
    { avatar: 1, username: "7***5", bet: "200.00", x: "5.40x", win: "1080.00" },
    { avatar: 4, username: "9***3", bet: "150.00", x: "1.80x", win: "270.00" },
    { avatar: 9, username: "4***6", bet: "300.00", x: "2.10x", win: "630.00" },
    { avatar: 1, username: "1***8", bet: "75.00", x: "1.25x", win: "93.75" },
    { avatar: 4, username: "6***2", bet: "1000.00", x: "4.50x", win: "4500.00" },
    { avatar: 9, username: "3***5", bet: "120.00", x: "1.60x", win: "192.00" },
    { avatar: 1, username: "8***4", bet: "400.00", x: "2.75x", win: "1100.00" },
    { avatar: 4, username: "5***9", bet: "50.00", x: "1.10x", win: "55.00" },
    { avatar: 9, username: "2***1", bet: "600.00", x: "3.80x", win: "2280.00" },
    { avatar: 1, username: "7***3", bet: "250.00", x: "1.90x", win: "475.00" },
    { avatar: 4, username: "9***6", bet: "800.00", x: "6.20x", win: "4960.00" },
    { avatar: 9, username: "4***2", bet: "100.00", x: "1.35x", win: "135.00" },
    { avatar: 1, username: "3***8", bet: "350.00", x: "2.30x", win: "805.00" },
    { avatar: 4, username: "6***7", bet: "150.00", x: "1.15x", win: "172.50" },
    { avatar: 9, username: "1***5", bet: "500.00", x: "3.50x", win: "1750.00" }
];

const betsContainer = document.getElementById("bets-list-container");

betsContainer.innerHTML = demoBets.map(bet => `
    <div class="bet-list-item cashout">

        <div class="bet-list-item-column player">
            <img class="avatar"
                 src="assets/profile/av${bet.avatar}.png"
                 alt="">
            <div class="username">${bet.username}</div>
        </div>

        <div class="bet-list-item-column bet">
            ${bet.bet}
        </div>

        <div class="bet-list-item-column x">
            <span style="color: rgb(52, 180, 255);">
                ${bet.x}
            </span>
        </div>

        <div class="bet-list-item-column win">
            ${bet.win}
        </div>

    </div>
`).join("");
