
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
    const previousBetsContainer = document.getElementById("previouse-top-list");
    let previousRoundBets = [];
    let previousCrashPoint = 0;
    let previousRenderToken = 0;
let previousLoadingBar = null;
    // =========================================
    // LIVE BET PROGRESS DOM
    // =========================================
    // =========================================
// ANDROID STYLE ROW CACHE
// =========================================

const liveBetRows = new Map();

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
    let overflowBets = [];
let fastProfileChange = false;
    let allPlayerList = [];
    let roundBets = [];
    let visibleBets = [];
    let pendingLiveBets = [];
let pendingCashoutPlayers = [];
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
let profileImages = [];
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

    if (profileImages.length !== 3 ||
        !profilesElement.contains(profileImages[0])) {

        profilesElement.innerHTML = `
            <img alt="">
            <img alt="">
            <img alt="">
        `;

        profileImages = Array.from(
            profilesElement.querySelectorAll("img")
        );
    }

    profileImages[0].src = `${AVATAR_PATH}${profileRes1}.png`;
    profileImages[1].src = `${AVATAR_PATH}${profileRes2}.png`;
    profileImages[2].src = `${AVATAR_PATH}${profileRes3}.png`;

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

const avatarCache = [];

function preloadAvatars() {

    for (let i = 1; i <= TOTAL_AVATARS; i++) {

        const img = new Image();

        img.src = `${AVATAR_PATH}${i}.png`;

        avatarCache[i] = img;
    }
}

preloadAvatars();


function profileChangeRunnable() {

    if (
        !profileRotationRunning ||
        !profilesElement ||
        profileImages.length !== 3
    ) {
        return;
    }

    const selected = randomInt(0, 2);

    const currentAvatars = [
        profileRes1,
        profileRes2,
        profileRes3
    ];

    const availableAvatars = [];

    for (let i = 1; i <= TOTAL_AVATARS; i++) {

        if (currentAvatars.includes(i)) continue;

        const cached = avatarCache[i];

        if (cached && cached.complete && cached.naturalWidth > 0) {
            availableAvatars.push(i);
        }
    }

    if (availableAvatars.length > 0) {

        const newAvatar = availableAvatars[
            randomInt(0, availableAvatars.length - 1)
        ];

        const target = profileImages[selected];
        const cachedImage = avatarCache[newAvatar];

        if (target && target.src !== cachedImage.src) {

            target.src = cachedImage.src;

            if (selected === 0) {
                profileRes1 = newAvatar;
            } else if (selected === 1) {
                profileRes2 = newAvatar;
            } else {
                profileRes3 = newAvatar;
            }
        }
    }

    const delay = fastProfileChange
        ? 800 + randomInt(0, 799)
        : 1500 + randomInt(0, 1499);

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
    profilesElement.style.display = "none";
    profilesElement.style.visibility = "hidden";
    profilesElement.style.opacity = "0";
}

profileImages = [];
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

// Auto Cashout Queue
pendingCashoutPlayers = roundBets.filter(
    player => !player.localPlayer && !player.cashedOut
);
    }

    // =========================================
    // LOCAL PLAYER
    // =========================================

    const localPlayers = {
        1: null,
        2: null
    };
    // Current round-এর Local Bet history
// Live list থেকে player সরালেও এখানে থাকবে।
const localRoundPlayers = new Map();

    function createLocalPlayer(slot, amount) {

        return {
            id: `local-${slot}`,

            userId: "4***8",
            avatar: 1,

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


function getAllRankedPlayers() {

    const allPlayers = [
        ...roundBets,
        ...localRoundPlayers.values()
    ];

    // Duplicate ID বাদ
    const uniquePlayers = [
        ...new Map(
            allPlayers.map(player => [player.id, player])
        ).values()
    ];

    // Highest Bet first
    uniquePlayers.sort((a, b) =>
        Number(b.betAmount) - Number(a.betAmount)
    );

    return uniquePlayers;
}

function refreshLiveRanking() {

    const rankedPlayers = getAllRankedPlayers();

    // শুধু Top 65 Live Chart-এ
    visibleBets = rankedPlayers.slice(
        0,
        VISIBLE_TOP_PLAYERS
    );

    // বাকি Player আলাদা তালিকায়
    overflowBets = rankedPlayers.slice(
        VISIBLE_TOP_PLAYERS
    );

    renderLiveBets();
}

function addLocalPlayer(slot, amount) {

    const betAmount = Number(amount);

    if (
        ![1, 2].includes(slot) ||
        !Number.isFinite(betAmount) ||
        betAmount <= 0
    ) {
        return;
    }

    if (localPlayers[slot]) {
        console.warn("LOCAL PLAYER ALREADY EXISTS:", slot);
        return;
    }

    const player = createLocalPlayer(slot, betAmount);

    localPlayers[slot] = player;
    localRoundPlayers.set(player.id, player);

    // সব Player নতুন করে Rank অনুযায়ী সাজাও
    refreshLiveRanking();

    updateLiveProgress();

    console.log("LOCAL BET ADDED:", {
        slot,
        amount: betAmount,
        position: getAllRankedPlayers().findIndex(
            item => item.id === player.id
        ) + 1
    });
}


function removeLocalPlayer(slot) {

    const player = localPlayers[slot];

    if (!player) return;

    localRoundPlayers.delete(player.id);

    visibleBets = visibleBets.filter(item =>
        item.id !== player.id
    );

    removeLiveBetRow(player);

    localPlayers[slot] = null;

    refreshLiveRanking();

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

    // Player visible list-এ যোগ করো
    if (!visibleBets.some(item => item.id === player.id)) {
        visibleBets.push(player);
    }

    // Amount অনুযায়ী সাজিয়ে Render
    renderLiveBets();

    revealIndex++;

    revealTimer = setTimeout(
        revealNextLiveBet,
        REVEAL_INTERVAL
    );
}

    // =========================================
    // RENDER LIVE BET
    // KEEP EXISTING HTML DESIGN
    // =========================================

// =========================================
// ANDROID STYLE LIVE BET RENDER
// NO FULL DOM REBUILD
// =========================================

function createLiveBetRow(player) {

    const row = document.createElement("div");

    row.className = "bet-list-item";
    row.dataset.liveBetId = player.id;

    row.innerHTML = `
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

        <div class="bet-list-item-column x"></div>

        <div class="bet-list-item-column win"></div>
    `;

    liveBetRows.set(player.id, row);

    updateLiveBetRow(player);

    return row;
}


// =========================================
// UPDATE ONLY ONE ROW
// =========================================

function updateLiveBetRow(player) {

    const row = liveBetRows.get(player.id);

    if (!row) return;

    const xElement = row.querySelector(".x");
    const winElement = row.querySelector(".win");

    if (!xElement || !winElement) return;

    if (player.cashedOut) {

        row.classList.add("cashout");
        row.classList.remove("lost");

        xElement.innerHTML = `
            <span style="color:${getMultiplierColor(
                player.cashoutMultiplier
            )};">
                ${player.cashoutMultiplier.toFixed(2)}x
            </span>
        `;

        winElement.textContent = money(player.winAmount);

    } else {

        // Lost বা Active — দুটো অবস্থাতেই ফাঁকা
        row.classList.remove("cashout", "lost");

        xElement.textContent = "";
        winElement.textContent = "";
    }
}

// =========================================
// PREVIOUS BET HISTORY
// ANDROID PreviousBetAdapter MATCH
// =========================================




function renderPreviousBets() {

    if (!previousBetsContainer) return;

    const previousPanel = document.getElementById("previouseBetLayout");
    const livePanel = document.getElementById("liveBetProgressLayout");
    const liveBetsList = document.getElementById("bets-list");

    const renderToken = ++previousRenderToken;

    const total = previousRoundBets.length;

    // প্রতি frame-এ অল্প সংখ্যক Row তৈরি হবে
    const BATCH_SIZE = 25;

    let index = 0;

    // =========================================
    // LAYOUT HIDE
    // =========================================

    if (previousPanel) previousPanel.style.display = "none";
    if (livePanel) livePanel.style.display = "none";
    if (liveBetsList) liveBetsList.style.display = "none";

    // =========================================
    // SPINNER STYLE
    // =========================================

    if (!document.getElementById("previous-spinner-style")) {

        const style = document.createElement("style");

        style.id = "previous-spinner-style";

        style.textContent = `
            @keyframes previousSpin {
                from {
                    transform: rotate(0deg);
                }
                to {
                    transform: rotate(360deg);
                }
            }

            #previous-loading svg {
                display: block;
                width: 30px;
                height: 30px;
                transform-origin: 50% 50%;
                animation: previousSpin 700ms linear infinite;
                will-change: transform;
                backface-visibility: hidden;
            }
        `;

        document.head.appendChild(style);
    }

    // =========================================
    // SPINNER CREATE
    // =========================================

    if (!previousLoadingBar) {

        previousLoadingBar = document.createElement("div");

        previousLoadingBar.id = "previous-loading";

        previousLoadingBar.style.cssText = `
            width: 100%;
            min-height: 100px;
            padding: 20px;
            box-sizing: border-box;
            display: none;
            align-items: center;
            justify-content: center;
        `;

        previousLoadingBar.innerHTML = `
            <svg viewBox="0 0 30 30">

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
                    stroke="#ffffff"
                    stroke-width="3"
                    stroke-linecap="round"
                    stroke-dasharray="19.635 78.54"
                />

            </svg>
        `;

        previousBetsContainer.parentElement.insertBefore(
            previousLoadingBar,
            previousBetsContainer
        );
    }

    previousLoadingBar.style.display = "flex";

    previousBetsContainer.style.visibility = "hidden";

    previousBetsContainer.replaceChildren();

    // =========================================
    // CREATE PREVIOUS ROW
    // =========================================

    function createPreviousRow(bet) {

        const row = document.createElement("div");

        row.className = "bet-list-item previous-bet-item";
        row.dataset.previousBetId = bet.id;

        const multiplier = Number(bet.cashoutMultiplier || 0);
        const cashedOut = bet.cashedOut === true;

        row.innerHTML = `
            <div class="bet-list-item-column player">
                <img
                    class="avatar"
                    src="${AVATAR_PATH}${Number(bet.avatar) || 1}.png"
                    alt=""
                >

                <div class="username">
                    ${escapeHTML(bet.userId)}
                </div>
            </div>

            <div class="bet-list-item-column bet">
                ${money(bet.betAmount)}
            </div>

            <div class="bet-list-item-column x"></div>

            <div class="bet-list-item-column win">
                0.00
            </div>
        `;

        if (cashedOut) {

            row.classList.add("cashout");

            row.querySelector(".x").innerHTML = `
                <span style="color:${getMultiplierColor(multiplier)}">
                    ${multiplier.toFixed(2)}x
                </span>
            `;

            row.querySelector(".win").textContent =
                money(bet.winAmount);

        } else {

            row.classList.add("lost");

        }

        return row;
    }

    // =========================================
    // BATCH RENDER
    // =========================================

    function renderBatch() {

        if (renderToken !== previousRenderToken) return;

        const fragment = document.createDocumentFragment();

        const end = Math.min(
            index + BATCH_SIZE,
            total
        );

        for (; index < end; index++) {

            fragment.appendChild(
                createPreviousRow(previousRoundBets[index])
            );

        }

        previousBetsContainer.appendChild(fragment);

        // আরও Row বাকি থাকলে পরবর্তী frame-এ render
        if (index < total) {

            requestAnimationFrame(renderBatch);

            return;
        }

        // =====================================
        // RENDER COMPLETE
        // =====================================

        if (renderToken !== previousRenderToken) return;

        previousBetsContainer.style.visibility = "visible";

        previousLoadingBar.style.display = "none";

        if (previousPanel) {
            previousPanel.style.display = "";
        }

        console.log("PREVIOUS BETS RENDERED:", total);
    }

    // =========================================
    // START AFTER SPINNER PAINT
    // =========================================

    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            if (renderToken !== previousRenderToken) return;

            renderBatch();

        });

    });

}





// =========================================
// SAVE COMPLETED ROUND
// =========================================

function savePreviousRound() {

    const completedPlayers = [
        ...roundBets,
        ...localRoundPlayers.values()
    ];

    // সব player-এর final state copy করা
    previousRoundBets = completedPlayers.map(player => ({

        id: player.id,

        userId: player.userId,

        avatar: player.avatar,

        betAmount: Number(player.betAmount),

        cashedOut: player.cashedOut === true,

        cashoutMultiplier: Number(
            player.cashoutMultiplier || 0
        ),

        winAmount: Number(
            player.winAmount || 0
        ),

        lost: player.lost === true,

        localPlayer: player.localPlayer === true

    }));

    // Highest bet first
    previousRoundBets.sort((a, b) =>
        b.betAmount - a.betAmount
    );


    console.log(
        "PREVIOUS ROUND SAVED:",
        previousRoundBets.length
    );
}

// =========================================
// APPEND ONE PLAYER
// =========================================

function appendLiveBetRow(player) {

    if (liveBetRows.has(player.id)) return;

    const row = createLiveBetRow(player);

    betsContainer.appendChild(row);
}


// =========================================
// REMOVE ONE PLAYER
// =========================================

function removeLiveBetRow(player) {

    const row = liveBetRows.get(player.id);

    if (!row) return;

    row.remove();

    liveBetRows.delete(player.id);
}


// =========================================
// RECONCILE VISIBLE ROWS
// NO INNERHTML REBUILD
// =========================================

function renderLiveBets() {

    // সব Player-এর Ranking
    const rankedPlayers = getAllRankedPlayers();

    // Top 65
    const topPlayers = rankedPlayers.slice(
        0,
        VISIBLE_TOP_PLAYERS
    );

    // Top 65-এর বাইরে থাকা Player
    overflowBets = rankedPlayers.slice(
        VISIBLE_TOP_PLAYERS
    );

    // আগে থেকে Reveal হওয়া Player-দেরই দেখাবে
    const visibleIds = new Set(
        visibleBets.map(player => player.id)
    );

    visibleBets = topPlayers.filter(player =>
        visibleIds.has(player.id) || player.localPlayer
    );

    // Highest bet first
    visibleBets.sort((a, b) =>
        Number(b.betAmount) - Number(a.betAmount)
    );

    const currentVisibleIds = new Set();

    visibleBets.forEach(player => {

        currentVisibleIds.add(player.id);

        let row = liveBetRows.get(player.id);

        if (!row) {
            row = createLiveBetRow(player);
        } else {
            updateLiveBetRow(player);
        }

        // আগের মতো DOM reposition
        betsContainer.appendChild(row);
    });

    // Top 65-এর বাইরে গেলে Row সরবে
    for (const [id, row] of liveBetRows) {

        if (!currentVisibleIds.has(id)) {

            row.remove();
            liveBetRows.delete(id);
        }
    }
}

    // =========================================
    // DEMO PLAYER CASHOUT
    // =========================================

function cashoutDemoPlayer(player, multiplier) {

    if (player.localPlayer || player.cashedOut) {
        return false;
    }

    player.cashedOut = true;

    player.cashoutMultiplier = round2(multiplier);

    player.winAmount = round2(
        player.betAmount * player.cashoutMultiplier
    );

    registerLiveCashout(player);

    // Android notifyItemChanged()
    updateLiveBetRow(player);

    return true;
}

function updateDemoCashouts(multiplier) {

    currentMultiplier = Number(multiplier);

    if (!Number.isFinite(currentMultiplier)) {
        return;
    }

    let cashoutChanged = false;

    // শুধু যাদের Auto Cashout বাকি আছে
    for (let i = pendingCashoutPlayers.length - 1; i >= 0; i--) {

        const player = pendingCashoutPlayers[i];

        // ইতোমধ্যে Cashout হলে সরিয়ে দাও
        if (player.cashedOut || player.localPlayer) {

            pendingCashoutPlayers.splice(i, 1);
            continue;
        }

        // Auto Cashout হয়েছে
        if (currentMultiplier >= player.autoCashoutAt) {

            const changed = cashoutDemoPlayer(
                player,
                player.autoCashoutAt
            );

            pendingCashoutPlayers.splice(i, 1);

            if (changed) {
                cashoutChanged = true;
            }
        }
    }

    // একবারই Progress Update
    if (cashoutChanged) {
        updateLiveProgress();
    }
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

updateLiveBetRow(player);

updateLiveProgress();
}

function localBetLost(slot) {

    const player = localPlayers[slot];

    if (!player) return;

    player.lost = true;
    player.cashedOut = false;

    updateLiveBetRow(player);
    updateLiveProgress();
}


// =========================================
// PREPARE NEW ROUND
// =========================================

function prepareNewRound() {

    stopReveal();

    roundRunning = false;
    currentMultiplier = 1;

visibleBets = [];
revealIndex = 0;
pendingCashoutPlayers = [];
    // Android notifyDataSetChanged() equivalent
liveBetRows.clear();
betsContainer.replaceChildren();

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
// নতুন round-এর Local history শুরু
localRoundPlayers.clear();
// Add local active bets
// Reset previous local player references
localPlayers[1] = null;
localPlayers[2] = null;


// Restore active local bets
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

// =========================================
// ROUND CRASHED
// =========================================
window.addEventListener("roundCrashed", function (event) {
// Save actual crash point
const crashMultiplier =
    event.detail?.crashPoint ??
    event.detail?.multiplier;

if (Number.isFinite(Number(crashMultiplier)) &&
    crashMultiplier !== undefined &&
    crashMultiplier !== null) {

    previousCrashPoint = Number(crashMultiplier);

} else {

    const multiplierElement = document.getElementById("multiplier");

    const displayedMultiplier = parseFloat(
        multiplierElement?.textContent || ""
    );

    if (Number.isFinite(displayedMultiplier)) {
        previousCrashPoint = displayedMultiplier;
    }
}
    roundRunning = false;

    // নতুন Player Reveal বন্ধ
    stopReveal();

    // Profile rotation বন্ধ
    stopProfileRotation();

    // সব Demo player-এর final result
    roundBets.forEach(player => {

        if (!player.cashedOut) {
            player.lost = true;
        }

    });

    // নিজের Local Bet-এর final result
    localRoundPlayers.forEach(player => {

        if (!player.cashedOut) {
            player.lost = true;
        }

    });

    // Previous history সংরক্ষণ
    savePreviousRound();
    // Live Bet update
    renderLiveBets();

    updateLiveProgress();

    console.log("LIVE BET: ROUND CRASHED");
});
    // =========================================
    // INITIALIZE
    // =========================================

console.log("LIVE BET SYSTEM READY");


// =========================================
// PREVIOUS TAB - REFRESH ONLY ON SELECTION
// =========================================
window.liveBetManager = {

    generateLiveBets,
    renderLiveBets,
    renderPreviousBets,

    // Local Player API
    addLocalPlayer,
    localCashout,
    localBetLost,
    removeLocalPlayer,

    getLocalPlayer: (slot) => localPlayers[slot],

    // Bet Data API
    getPlayers: () => allPlayerList,
    getRoundBets: () => roundBets,
    getVisibleBets: () => visibleBets,

    // Previous History API
    getPreviousCrashPoint: () => previousCrashPoint
};

})();













