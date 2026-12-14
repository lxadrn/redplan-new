(() => {
    "use strict";

    // =========================================
    // LOCAL PLAYER SYSTEM
    // =========================================

    function connectLocalPlayer() {

        const manager = window.balanceManager;
        const liveBet = window.liveBetManager;

        if (!manager || !liveBet) {
            console.error("Local Player: System not found");
            return false;
        }

        if (manager.__localPlayerConnected) return true;

        // Save original methods
        const originalPlaceBet = manager.placeBet;
        const originalCashoutBet = manager.cashoutBet;
        const originalLoseBet = manager.loseBet;
        const originalCancelBet = manager.cancelBet;

        // =====================================
        // PLACE BET
        // =====================================

        manager.placeBet = function (slot, amount) {

            const result = originalPlaceBet.apply(this, arguments);

            if (result?.success) {

                const activeBet = this.getActiveBet(slot);
                const betAmount = Number(activeBet?.amount);

                if (Number.isFinite(betAmount) && betAmount > 0) {
                    liveBet.addLocalPlayer(slot, betAmount);
                }
            }

            return result;
        };

        // =====================================
        // CASHOUT
        // =====================================

        manager.cashoutBet = function (slot, payout) {

            const result = originalCashoutBet.apply(this, arguments);

            if (result?.success) {

                const winAmount = Number(result.payout);

                if (Number.isFinite(winAmount) && winAmount > 0) {
                    liveBet.localCashout(slot, winAmount);
                }
            }

            return result;
        };

        // =====================================
        // LOST
        // =====================================

        manager.loseBet = function (slot) {

            const result = originalLoseBet.apply(this, arguments);

            if (result?.success) {
                liveBet.localBetLost(slot);
            }

            return result;
        };

        // =====================================
        // CANCEL
        // =====================================

        manager.cancelBet = function (slot) {

            const result = originalCancelBet.apply(this, arguments);

            if (result?.success) {
                liveBet.removeLocalPlayer(slot);
            }

            return result;
        };

        manager.__localPlayerConnected = true;

        console.log("LOCAL PLAYER SYSTEM READY");

        return true;
    }

    // =========================================
    // INITIALIZE
    // =========================================

    connectLocalPlayer();

    window.localPlayerManager = {
        connect: connectLocalPlayer
    };

})();