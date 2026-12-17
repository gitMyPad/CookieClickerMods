Game.registerMod("hotkey buy sell", {
    init: function() {
        // ===================================
        //          Configuration Section
        // ===================================
        // 
        //  Change the hotkeys to whatever you
        //  like in here.
        //  Default values are:
        //      Buy - "Q"
        //      Sell - "W"
        let Config = {
            BUY_HOTKEY: 'q',
            SELL_HOTKEY: 'w',
        }
        // ===================================
        //       End Configuration Section
        // ===================================

        const MOD = this

        this.switch = function(toBuyKey) {
            let mode = (toBuyKey)? 0: 1
            let doSwitch = (toBuyKey == (Game.buyMode == -1))

            if (!doSwitch)
                return;

            Game.storeBulkButton(mode);
        }

        AddEvent(document, "keydown", function (ev) {
            if ((!Game.ready) || (!Game.visible))
                return;

            switch (ev.key)
            {
            case Config.BUY_HOTKEY:
                MOD.switch(true);
                break;
            case Config.SELL_HOTKEY:
                MOD.switch(false);
                break;
            }
        })
    }
})