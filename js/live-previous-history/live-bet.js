
(() => {
    "use strict";

    // =========================================
    // CONFIGURATION (ANDROID MATCH)
    // =========================================

    const TOTAL_PLAYERS = 4986;
    const VISIBLE_TOP_PLAYERS = 65;
    const REVEAL_INTERVAL = 50;

    const AVATAR_PATH = "assets/profile/av";
    const TOTAL_AVATARS = 9;

let fastProfileChange = false;
let profileRotationRunning = false;

let profileRotationTimer = null;

let profileRes1 = 1;
let profileRes2 = 2;
let profileRes3 = 3;

    const COLOR_BLUE = "rgb(52, 180, 255)";
    const COLOR_PURPLE = "rgb(145, 62, 248)";
    const COLOR_MAGENTA = "rgb(192, 23, 180)";

    const random = Math.random;

    // =========================================
    // DOM
    // =========================================

    const betsContainer = document.getElementById("bets-list");
    // =========================================
    // LIVE BET PROGRESS DOM
    // =========================================

    const downBetElement = document.getElementById("downBet");
    const totalBetElement = document.getElementById("totalBet");
    const totalCashoutElement = document.getElementById("live-progress-cashout");
    const progressFill = document.getElementById("live-progress-fill");
    const profilesElement = document.getElementById("live-progress-profiles");

    let cashedOutPlayers = new Set();
    let totalCashOutAmount = 0;
    let recentCashoutProfiles = [];

    if (!betsContainer) {
        console.error("Live Bet: #bets-list not found");
        return;
    }

    // =========================================
    // PLAYER DATA
    // =========================================

    let allPlayerList = [];
    let roundBets = [];
    let visibleBets = [];
    let pendingLiveBets = [];

    let highBetPlayers = new Set();
    let highBetRoundsRemaining = new Map();

    let highBetSlots = -1;

    let roundNumber = 0;
    let revealIndex = 0;
    let revealTimer = null;

    let currentMultiplier = 1;
    let roundRunning = false;
    let roundPrepared = false;

    let playerIdCounter = 0;
// =========================================
// BET COUNT ANIMATION
// =========================================

let countAnimationRunning = false;
let countAnimationFrame = null;

let countAnimationStartTime = 0;
let countAnimationDuration = 6500;

let targetBetCount = 0;
    // =========================================
    // HELPERS
    // =========================================

    // =========================================
// =========================================
// ANDROID MATCH PROFILE ROTATION
// =========================================

function updateProgressProfiles() {

    if (!profilesElement) return;

    profilesElement.innerHTML = `
        <img src="${AVATAR_PATH}${profileRes1}.png" alt="">
        <img src="${AVATAR_PATH}${profileRes2}.png" alt="">
        <img src="${AVATAR_PATH}${profileRes3}.png" alt="">
    `;

    profilesElement.style.display = "flex";
    profilesElement.style.visibility = "visible";
    profilesElement.style.opacity = "1";
}

// =========================================
// PROFILE ROTATION
// =========================================

function startProfileRotation() {

    if (profileRotationRunning) return;

    profileRotationRunning = true;

    profileChangeRunnable();
}

function stopProfileRotation() {

    profileRotationRunning = false;

    if (profileRotationTimer !== null) {
        clearTimeout(profileRotationTimer);
        profileRotationTimer = null;
    }
}

function profileChangeRunnable() {

    if (!profileRotationRunning || !profilesElement) {
        return;
    }

    // ৩টির মধ্যে একটি নির্বাচন
    const selected = randomInt(0, 2);

    // নতুন Avatar নির্বাচন
    let newAvatar;
    let attempts = 0;

    do {
        newAvatar = randomInt(1, TOTAL_AVATARS);
        attempts++;

    } while (
        attempts < 30 &&
        (
            newAvatar === profileRes1 ||
            newAvatar === profileRes2 ||
            newAvatar === profileRes3
        )
    );

    // Android-এর মতো একই slot পরিবর্তন
    if (selected === 0) {

        profileRes1 = newAvatar;

    } else if (selected === 1) {

        profileRes2 = newAvatar;

    } else {

        profileRes3 = newAvatar;
    }

    updateProgressProfiles();

    // Android-এর মতো Random delay
    let delay;

    if (fastProfileChange) {

        delay = 300 + randomInt(0, 599);

    } else {

        delay = 600 + randomInt(0, 1999);
    }

    profileRotationTimer = setTimeout(() => {

        profileRotationTimer = null;

        profileChangeRunnable();

    }, delay);
}
// UPDATE LIVE BET PROGRESS
// =========================================

function updateLiveProgress() {

    const localBetCount = [1, 2].filter(slot =>
        localPlayers[slot] !== null
    ).length;

    const totalBets = roundBets.length + localBetCount;

    const cashedOutCount = cashedOutPlayers.size;

    const remainingBets = Math.max(
        0,
        totalBets - cashedOutCount
    );

    // Bet count animation
    if (countAnimationRunning) {

        targetBetCount = totalBets;

    } else {

        if (downBetElement) {
            downBetElement.textContent = remainingBets;
        }

        if (totalBetElement) {
            totalBetElement.textContent = totalBets;
        }
    }

    // Total cashout amount
    if (totalCashoutElement) {
        totalCashoutElement.textContent =
            money(totalCashOutAmount);
    }

    // Progress percentage
    const progress = totalBets > 0
        ? (cashedOutCount / totalBets) * 100
        : 0;

    if (progressFill) {
        progressFill.style.width = progress + "%";
    }

    // Update 3 progress profiles
    updateProgressProfiles();
}

// =========================================
// START BET COUNT ANIMATION
// =========================================


function startBetCountAnimation(duration = 6000) {

    if (countAnimationFrame !== null) {
        cancelAnimationFrame(countAnimationFrame);
        countAnimationFrame = null;
    }

    const localBetCount = [1, 2].filter(slot =>
        localPlayers[slot] !== null
    ).length;

    targetBetCount = roundBets.length + localBetCount;

    const startTime = performance.now();

    let lastPlayers = 0;

    countAnimationRunning = true;

    function animateCount(now) {

        if (!countAnimationRunning) return;

        const elapsed = now - startTime;

        const progress = Math.min(
            1,
            elapsed / duration
        );

        // Smooth progress
        const eased =
            progress * progress * (3 - 2 * progress);

        const calculatedPlayers = Math.round(
            targetBetCount * eased
        );

        let step;

        if (lastPlayers < 100) {
            step = randomInt(6, 32);
        } else if (lastPlayers < 500) {
            step = randomInt(15, 62);
        } else if (lastPlayers < 1000) {
            step = randomInt(30, 107);
        } else if (lastPlayers < 2000) {
            step = randomInt(45, 152);
        } else if (lastPlayers < 3000) {
            step = randomInt(60, 182);
        } else {
            step = randomInt(75, 212);
        }

        let nextPlayers = Math.min(
            lastPlayers + step,
            calculatedPlayers
        );

        if (progress >= 1) {
            nextPlayers = targetBetCount;
        }

        lastPlayers = Math.max(
            lastPlayers,
            nextPlayers
        );

        if (totalBetElement) {
            totalBetElement.textContent = lastPlayers;
        }

        if (downBetElement) {
            downBetElement.textContent = lastPlayers;
        }

        if (progress < 1) {

            countAnimationFrame = setTimeout(() => {
                countAnimationFrame =
                    requestAnimationFrame(animateCount);
            }, 100);

        } else {

            countAnimationRunning = false;
            countAnimationFrame = null;

            updateLiveProgress();
        }
    }

    countAnimationFrame =
        requestAnimationFrame(animateCount);
}


// =========================================
// STOP BET COUNT ANIMATION
// =========================================

function stopBetCountAnimation() {

    countAnimationRunning = false;

    if (countAnimationFrame !== null) {

        cancelAnimationFrame(countAnimationFrame);

        countAnimationFrame = null;
    }

    updateLiveProgress();
}


// =========================================
// RESET LIVE BET PROGRESS
// =========================================

function resetLiveProgress() {

    cashedOutPlayers.clear();

    totalCashOutAmount = 0;

    recentCashoutProfiles = [];

    if (downBetElement) {
        downBetElement.textContent = "0";
    }

    if (totalBetElement) {
        totalBetElement.textContent = "0";
    }

    if (totalCashoutElement) {
        totalCashoutElement.textContent = "0.00";
    }

    if (progressFill) {
        progressFill.style.transition = "none";
        progressFill.style.width = "0%";

        progressFill.offsetWidth;

        progressFill.style.transition = "width .25s ease";
    }

    if (profilesElement) {
        profilesElement.innerHTML = "";
    }
}


// =========================================
// REGISTER CASHOUT
// =========================================

function registerLiveCashout(player) {

    if (cashedOutPlayers.has(player.id)) {
        return;
    }

    cashedOutPlayers.add(player.id);

    totalCashOutAmount += Number(player.winAmount);


    updateLiveProgress();
}

    function randomInt(min, max) {
        return Math.floor(random() * (max - min + 1)) + min;
    }

    function randomFloat(min, max) {
        return min + random() * (max - min);
    }

    function money(value) {
        return Number(value).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function round2(value) {
        return Number(Number(value).toFixed(2));
    }

    function getMultiplierColor(multiplier) {
        if (multiplier < 2) return COLOR_BLUE;
        if (multiplier < 10) return COLOR_PURPLE;
        return COLOR_MAGENTA;
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    // =========================================
    // GENERATE PLAYER BET AMOUNT
    // ANDROID generatePlayerBetAmount()
    // =========================================

    function generatePlayerBetAmount() {

        const pick = random() * 100;
        let cumulative = 0;

        const weights = [
            0.014 + random() * 0.196,
            0.0490 + random() * 0.0980,
            0.0490 + random() * 0.0980,
            0.0490 + random() * 0.1470,
            0.2940 + random() * 3.1360,
            0.3430 + random() * 4.0670,
            0.4900 + random() * 0.0980,
            2.4500 + random() * 2.4500,
            5.8800 + random() * 1.4700
        ];

        for (let i = 0; i < weights.length; i++) {

            cumulative += weights[i];

            if (pick < cumulative) {
                return generateAmountForRange(i);
            }
        }

        cumulative += 20;

        if (pick < cumulative) {
            return 20;
        }

        return 10;
    }

    function generateAmountForRange(range) {

        switch (range) {

            case 0:
                return round2(randomFloat(8000, 10000));

            case 1:
                return round2(randomFloat(6000, 8000));

            case 2:
                return round2(randomFloat(4000, 6000));

            case 3:
                return round2(randomFloat(2000, 4000));

            case 4:
                return round2(randomFloat(1000, 2000));

            case 5:
                return round2(randomFloat(500, 1000));

            case 6:
                return round2(randomFloat(100, 500));

            case 7:
                return round2(randomFloat(50, 100));

            case 8:
                return round2(randomFloat(30, 50));

            default:
                return 10;
        }
    }

    // =========================================
    // CREATE PLAYER
    // =========================================

    function createPlayer() {

        const first = randomInt(1, 9);
        const last = randomInt(0, 9);

        return {
            id: ++playerIdCounter,

            userId: `${first}***${last}`,

            avatar: ((allPlayerList.length) % 9) + 1,

            betAmount: generatePlayerBetAmount(),

            autoCashoutAt: randomFloat(1.10, 5.00),

            roundsUntilBetChange: randomInt(3, 5),

            cashedOut: false,

            cashoutMultiplier: 0,

            winAmount: 0,

            localPlayer: false,

            lost: false
        };
    }

    // =========================================
    // DUPLICATE PLAYER
    // ANDROID createDuplicateBet()
    // =========================================

    function createDuplicateBet(source) {

        return {
            id: ++playerIdCounter,

            userId: source.userId,

            avatar: source.avatar,

            betAmount: source.betAmount,

            autoCashoutAt: randomFloat(1.10, 5.00),

            roundsUntilBetChange: 3,

            cashedOut: false,

            cashoutMultiplier: 0,

            winAmount: 0,

            localPlayer: false,

            lost: false
        };
    }

    // =========================================
    // INITIAL PLAYER GENERATION
    // =========================================

    function generateAllPlayers() {

        if (allPlayerList.length > 0) return;

        for (let i = 0; i < TOTAL_PLAYERS; i++) {

            const player = createPlayer();

            player.avatar = (i % 9) + 1;

            allPlayerList.push(player);
        }

        console.log(
            "LIVE BET: PLAYERS CREATED",
            allPlayerList.length
        );
    }

    // =========================================
    // UPDATE PREVIOUS PLAYERS
    // =========================================

    function updatePreviousPlayers() {

        allPlayerList.forEach(player => {

            player.cashedOut = false;
            player.cashoutMultiplier = 0;
            player.winAmount = 0;
            player.lost = false;

            player.roundsUntilBetChange--;

            if (player.roundsUntilBetChange <= 0) {

                player.betAmount = generatePlayerBetAmount();

                player.roundsUntilBetChange = randomInt(3, 5);
            }

            player.autoCashoutAt = randomFloat(1.10, 5.00);
        });
    }

    // =========================================
    // HIGH BET ROTATION
    // ANDROID HIGH BET SYSTEM
    // =========================================

    function updateHighBetPlayers() {

        if (highBetSlots === -1) {
            highBetSlots = randomInt(2, 7);
        }

        const expiredHighBets = [];

        highBetPlayers.forEach(player => {

            const remaining = highBetRoundsRemaining.get(player);

            if (!remaining || remaining <= 1) {

                expiredHighBets.push(player);

            } else {

                highBetRoundsRemaining.set(
                    player,
                    remaining - 1
                );

                player.betAmount = 10000;
            }
        });

        // Expired players return to normal bet

        expiredHighBets.forEach(player => {

            highBetPlayers.delete(player);
            highBetRoundsRemaining.delete(player);

            player.betAmount = generatePlayerBetAmount();

            player.roundsUntilBetChange = randomInt(3, 5);
        });

        const requiredHighBetUsers = highBetSlots - 1;

        // Remove extra users

        while (highBetPlayers.size > requiredHighBetUsers) {

            const player = highBetPlayers.values().next().value;

            highBetPlayers.delete(player);
            highBetRoundsRemaining.delete(player);

            player.betAmount = generatePlayerBetAmount();
        }

        // Select new high bet users

        while (highBetPlayers.size < requiredHighBetUsers) {

            const candidates = allPlayerList.filter(player =>
                !highBetPlayers.has(player) &&
                !expiredHighBets.includes(player)
            );

            if (candidates.length === 0) break;

            const selected = candidates[
                randomInt(0, candidates.length - 1)
            ];

            selected.betAmount = 10000;

            highBetPlayers.add(selected);

            highBetRoundsRemaining.set(
                selected,
                randomInt(10, 20)
            );
        }
    }

    // =========================================
    // CREATE NEW ROUND PLAYERS
    // =========================================

    function generateLiveBets() {

        roundNumber++;

        generateAllPlayers();

        if (roundNumber > 1) {
            updatePreviousPlayers();
        }

        updateHighBetPlayers();

        // 43% - 53% participation

        const betPercent = randomInt(43, 53);

        const playersBetting = Math.floor(
            TOTAL_PLAYERS * betPercent / 100
        );

        const shuffledPlayers = [...allPlayerList];

        // Shuffle

        for (let i = shuffledPlayers.length - 1; i > 0; i--) {

            const j = randomInt(0, i);

            [shuffledPlayers[i], shuffledPlayers[j]] =
                [shuffledPlayers[j], shuffledPlayers[i]];
        }

        const placedBets = [];

        // All high bet players participate

        placedBets.push(...highBetPlayers);

        // Fill remaining participants

        for (const player of shuffledPlayers) {

            if (placedBets.length >= playersBetting) {
                break;
            }

            if (!highBetPlayers.has(player)) {
                placedBets.push(player);
            }
        }

        // One high bet duplicate

        let pairedHighBetUser = null;

        if (highBetPlayers.size > 0) {

            const highUsers = [...highBetPlayers];

            pairedHighBetUser =
                highUsers[randomInt(0, highUsers.length - 1)];

            placedBets.push(
                createDuplicateBet(pairedHighBetUser)
            );
        }

        // Approximately 20% duplicate entries

        const targetDoubleUsers = Math.round(
            playersBetting * 0.20
        );

        const additionalDoubleUsers = Math.max(
            0,
            targetDoubleUsers - (pairedHighBetUser ? 1 : 0)
        );

        const doubleCandidates = placedBets.filter(player =>
            !highBetPlayers.has(player) &&
            allPlayerList.includes(player)
        );

        // Shuffle duplicate candidates

        for (let i = doubleCandidates.length - 1; i > 0; i--) {

            const j = randomInt(0, i);

            [doubleCandidates[i], doubleCandidates[j]] =
                [doubleCandidates[j], doubleCandidates[i]];
        }

        const duplicateCount = Math.min(
            additionalDoubleUsers,
            doubleCandidates.length
        );

        for (let i = 0; i < duplicateCount; i++) {

            placedBets.push(
                createDuplicateBet(doubleCandidates[i])
            );
        }

        // Sort high bet first

        placedBets.sort((a, b) =>
            b.betAmount - a.betAmount
        );

        // Android displays only top 65

        roundBets = [...placedBets];

        pendingLiveBets = placedBets.slice(
            0,
            VISIBLE_TOP_PLAYERS
        );

        console.log("LIVE BET ROUND:", {
            round: roundNumber,
            participation: betPercent + "%",
            totalParticipants: placedBets.length,
            visiblePlayers: pendingLiveBets.length
        });
    }

    // =========================================
    // LOCAL PLAYER
    // =========================================

    const localPlayers = {
        1: null,
        2: null
    };

    function createLocalPlayer(slot, amount) {

        return {
            id: `local-${slot}`,

            userId: "You",

            avatar: slot,

            betAmount: Number(amount),

            autoCashoutAt: 0,

            roundsUntilBetChange: 0,

            cashedOut: false,

            cashoutMultiplier: 0,

            winAmount: 0,

            localPlayer: true,

            slot: slot,

            lost: false
        };
    }

function addLocalPlayer(slot, amount) {

    if (localPlayers[slot]) {
        return;
    }

    const player = createLocalPlayer(slot, amount);

    localPlayers[slot] = player;

    visibleBets.push(player);

    renderLiveBets();
// Bet Place হলে Profile পরিবর্তন

    // Update total bet count
    updateLiveProgress();
}
function removeLocalPlayer(slot) {

    const player = localPlayers[slot];

    if (!player) return;

    visibleBets = visibleBets.filter(item =>
        item !== player
    );

    localPlayers[slot] = null;

    renderLiveBets();

    // Update total bet count
    updateLiveProgress();
}

    function resetLocalPlayers() {

        [1, 2].forEach(slot => {

            const activeBet =
                window.balanceManager?.getActiveBet(slot);

            if (activeBet) {

                addLocalPlayer(slot, activeBet.amount);

            } else {

                localPlayers[slot] = null;
            }
        });
    }

    // =========================================
    // REVEAL NEXT PLAYER
    // ANDROID revealNextLiveBet()
    // =========================================

    function stopReveal() {

        if (revealTimer !== null) {

            clearTimeout(revealTimer);

            revealTimer = null;
        }
    }

    function revealNextLiveBet() {

        if (revealIndex >= pendingLiveBets.length) {

            stopReveal();

            return;
        }

const player = pendingLiveBets[revealIndex];

visibleBets.push(player);

// Bet Reveal হলে Profile পরিবর্তন
updateProgressProfiles(player.avatar);

revealIndex++;

renderLiveBets();

        revealTimer = setTimeout(
            revealNextLiveBet,
            REVEAL_INTERVAL
        );
    }

    // =========================================
    // RENDER LIVE BET
    // KEEP EXISTING HTML DESIGN
    // =========================================

    function renderLiveBets() {

        betsContainer.innerHTML = visibleBets.map(player => {

            const hasCashedOut = player.cashedOut;

            const rowClass = hasCashedOut
                ? "bet-list-item cashout"
                : "bet-list-item";

            const xHTML = hasCashedOut
                ? `
                    <span style="color:${getMultiplierColor(player.cashoutMultiplier)};">
                        ${player.cashoutMultiplier.toFixed(2)}x
                    </span>
                `
                : "";

            const winHTML = hasCashedOut
                ? money(player.winAmount)
                : "";

            return `
                <div class="${rowClass}" data-live-bet-id="${escapeHTML(player.id)}">

                    <div class="bet-list-item-column player">
                        <img
                            class="avatar"
                            src="${AVATAR_PATH}${player.avatar}.png"
                            alt=""
                        >
                        <div class="username">
                            ${escapeHTML(player.userId)}
                        </div>
                    </div>

                    <div class="bet-list-item-column bet">
                        ${money(player.betAmount)}
                    </div>

                    <div class="bet-list-item-column x">
                        ${xHTML}
                    </div>

                    <div class="bet-list-item-column win">
                        ${winHTML}
                    </div>

                </div>
            `;
        }).join("");
    }

    // =========================================
    // DEMO PLAYER CASHOUT
    // =========================================

function cashoutDemoPlayer(player, multiplier) {

    if (player.localPlayer || player.cashedOut) {
        return;
    }

    player.cashedOut = true;

    player.cashoutMultiplier = round2(multiplier);

    player.winAmount = round2(
        player.betAmount * player.cashoutMultiplier
    );

    registerLiveCashout(player);

    renderLiveBets();
}

    function updateDemoCashouts(multiplier) {

        currentMultiplier = Number(multiplier);

        if (!Number.isFinite(currentMultiplier)) {
            return;
        }

        roundBets.forEach(player => {

            if (player.cashedOut || player.localPlayer) {
                return;
            }

            if (currentMultiplier >= player.autoCashoutAt) {

                cashoutDemoPlayer(
                    player,
                    player.autoCashoutAt
                );
            }
        });
    }

    // =========================================
    // LOCAL CASHOUT UPDATE
    // =========================================

  function localCashout(slot, payout) {

    const player = localPlayers[slot];

    if (!player || player.cashedOut) {
        return;
    }

    const multiplier = payout / player.betAmount;

    player.cashedOut = true;

    player.cashoutMultiplier = round2(multiplier);

    player.winAmount = round2(payout);

    registerLiveCashout(player);

    renderLiveBets();
}

    function localBetLost(slot) {

        const player = localPlayers[slot];

        if (!player) return;

        player.lost = true;

        player.cashedOut = false;

        renderLiveBets();
    }

    // =========================================
    // CONNECT BALANCE MANAGER
    // Local Bet-এর balance logic পরিবর্তন হবে না
    // =========================================

    function connectBalanceManager() {

        const manager = window.balanceManager;

        if (!manager || manager.__liveBetConnected) {
            return;
        }

        manager.__liveBetConnected = true;

        // Original methods

        const originalPlaceBet = manager.placeBet;
        const originalCashoutBet = manager.cashoutBet;
        const originalLoseBet = manager.loseBet;
        const originalCancelBet = manager.cancelBet;

        // PLACE BET

        manager.placeBet = function (slot, amount) {

            const result = originalPlaceBet.apply(this, arguments);

            if (result && result.success) {
                addLocalPlayer(slot, amount);
            }

            return result;
        };

        // CASHOUT

        manager.cashoutBet = function (slot, payout) {

            const result = originalCashoutBet.apply(this, arguments);

            if (result && result.success) {
                localCashout(slot, result.payout);
            }

            return result;
        };

        // LOSE BET

        manager.loseBet = function (slot) {

            const result = originalLoseBet.apply(this, arguments);

            if (result && result.success) {
                localBetLost(slot);
            }

            return result;
        };

        // CANCEL BET

        manager.cancelBet = function (slot) {

            const result = originalCancelBet.apply(this, arguments);

            if (result && result.success) {
                removeLocalPlayer(slot);
            }

            return result;
        };
    }

    // =========================================
    // NEW ROUND
    // =========================================

// =========================================
// PREPARE NEW ROUND
// =========================================

function prepareNewRound() {

    stopReveal();

    roundRunning = false;
    currentMultiplier = 1;

    visibleBets = [];
    revealIndex = 0;

    // Reset progress
    resetLiveProgress();

// Generate new round bets
generateLiveBets();

// শুরুতেই ৩টি Player Profile দেখাবে
// আগের Rotation বন্ধ
stopProfileRotation();

// নতুন Round-এর প্রথম ৩টি Profile
profileRes1 = roundBets[0]?.avatar || 1;
profileRes2 = roundBets[1]?.avatar || 2;
profileRes3 = roundBets[2]?.avatar || 3;

updateProgressProfiles();

// নতুন Rotation শুরু
startProfileRotation();

// Add local active bets
resetLocalPlayers();


    // Update total bet count
    updateLiveProgress();

    // Reveal players
    revealNextLiveBet();

    renderLiveBets();

    roundPrepared = true;

    console.log("LIVE BET: NEW ROUND PREPARED");
}
// =========================================
// ROUND EVENTS
// =========================================

// FLEW AWAY চলে গিয়ে Preparation শুরু হলে
window.addEventListener("roundWaitingStart", function (event) {

    prepareNewRound();

    const duration = Number(
        event.detail?.duration
    ) || 6500;

    startBetCountAnimation(duration);

});

// Actual round start
window.addEventListener("roundStarted", function () {

    // First round-এর জন্য fallback
    if (!roundPrepared) {
        prepareNewRound();
    }
    stopBetCountAnimation();
    // এখানে আর Live Bet Reset হবে না
    roundPrepared = false;

    roundRunning = true;
    currentMultiplier = 1;

    console.log("LIVE BET: ROUND STARTED");
});

// Multiplier update
window.addEventListener("roundMultiplierUpdate", function (event) {

    if (!roundRunning) return;

    const multiplier = Number(
        event.detail?.multiplier
    );

    updateDemoCashouts(multiplier);
});

// Crash
window.addEventListener("roundCrashed", function () {

    roundRunning = false;

    // Crash হওয়ার পর নতুন Player Reveal বন্ধ
    stopReveal();

    // Remaining demo players lose
    roundBets.forEach(player => {

        if (!player.cashedOut) {
            player.lost = true;
        }
    });

    // Local players also lose visually
    [1, 2].forEach(slot => {

        if (window.balanceManager?.getActiveBet(slot)) {
            localBetLost(slot);
        }
    });

    renderLiveBets();

    console.log("LIVE BET: ROUND CRASHED");
});

    // =========================================
    // INITIALIZE
    // =========================================

    connectBalanceManager();

    console.log("LIVE BET SYSTEM READY");

    // Public methods for debugging

    window.liveBetManager = {
        generateLiveBets,
        renderLiveBets,
        getPlayers: () => allPlayerList,
        getRoundBets: () => roundBets,
        getVisibleBets: () => visibleBets
    };

})();
