Game.registerMod("manapool notify", {
    init: function() {
        // =======================================================
        //              Configuration Section
        // =======================================================
        //  The following fields below can be configured by the
        //  user.
        // 
        //  TIME_BEFORE_NEXT_SOUND
        //      - The amount of time that will pass before the
        //        notification sound will play again.
        //  SOUND_PATH
        //      - The relative path to the sound file.
        //  NOTIFY_IN_IDLE_PLAYSTYLE_ONLY
        //      - Determines whether the notification sound will
        //        play (upon reaching max mana capacity) while in
        //        the Grandmapocalypse.
        //      - If false, this will play the notification sound
        //        for active playstyles as well.
        //  VOLUME
        //      - How load the sound will play. The jingle is
        //        quite loud compared to the rest of the sound clips.
        //  REPEAT_NOTIFY
        //      - Indicates whether the notification sound will
        //        repeat itself every TIME_BEFORE_NEXT_SOUND seconds
        //        as long as the mana pool is still full.
        //
        //  If downloading from the repository directly, don't forget to
        //  set the SOUND_PATH field to the relative directory of a desired
        //  sound file. The Steam version has the SOUND_PATH field set by
        //  default.
        // =======================================================
        let Config = {
            // The amount of time that must pass before the sound can play again.
            TIME_BEFORE_NEXT_SOUND: 300,
            SOUND_PATH: "",
            NOTIFY_IN_IDLE_PLAYSTYLE_ONLY: true,
            REPEAT_NOTIFY: false,
            VOLUME: 1.0,
        };
        // =======================================================
        //              End Configuration Section
        // =======================================================

        let GameState = {
            LOADING: 0,
            PLAYING: 1,
            ASCENSION: 2,
        }

        // =======================================================
        //                  Important mod data.
        // =======================================================
        this.data = {
            remainingTime: 0,
            isManaFull: false,
            alreadyNotified: false,
        };
        this.gameState = GameState.PLAYING
        this.requestUpdate = false;
        
        // =======================================================
        //                      Functions
        // =======================================================
        const soundPath = this.dir + "/" + Config.SOUND_PATH;
        let RequestSound = function()
        {
            PlaySound(soundPath, 1.5 * Config.VOLUME);
        }

        let IsGrandmApocalypse = function()
        {
            return (Game.Has('One mind')) && (!Game.Has('Elder Covenant')) && (!Game.Has('Elder Pledge'));
        }
        
        // =======================================================
        //                Final preparations...
        // =======================================================
        let MOD = this;
        let saveData = this.data;
        this.GameState = GameState;
        
        // =======================================================
        //                      Game Hooks
        // =======================================================
        Game.Notify("Mana Pool Notifier", "Mod successfully loaded.", Game.GetIcon("Factory",4), 3, false);
        Game.registerHook('logic', function() {
            if (MOD.requestUpdate)
                saveData = MOD.data;

            if ((!Game.ready) || (!Game.Objects['Wizard tower']) ||
                (!Game.Objects['Wizard tower'].minigame) || (MOD.gameState != GameState.PLAYING))
            {
                return;
            }

            let grimoire = Game.Objects['Wizard tower'].minigame;
            let isManaFull = ((grimoire.magic >= grimoire.magicM) && (grimoire.magicM > 0));
            let doDecrement = (saveData.remainingTime > 0.0);
            if (doDecrement)
            {
                saveData.remainingTime--;
                saveData.remainingTime = (saveData.remainingTime <= 0)? 0 : saveData.remainingTime;
            }

            if (isManaFull != saveData.isManaFull)
            {
                saveData.isManaFull = isManaFull;
                saveData.alreadyNotified = (isManaFull)? false : saveData.alreadyNotified;
            }

            let doNotif = (saveData.remainingTime <= 0);
            let doSound = false;
            if ((doNotif) && (saveData.isManaFull) && (!saveData.alreadyNotified))
            {
                if (!Config.REPEAT_NOTIFY)
                    saveData.alreadyNotified = true;

                saveData.remainingTime = Config.TIME_BEFORE_NEXT_SOUND*Game.fps;
                Game.Notify("Mana Pool Notifier", "Mana pool is full.", Game.GetIcon("Wizard tower",1), 3, false);
                doSound = true;
            }

            if ((Config.NOTIFY_IN_IDLE_PLAYSTYLE_ONLY) && (!IsGrandmApocalypse()))
            {
                doSound = false;
                return;
            }

            if (!doSound)
                return;
            
            RequestSound();
        })

        Game.registerHook('reset', function(isReset) {
            this.gameState = GameState.ASCENSION;
        })

        Game.registerHook('reincarnate', function(isReset) {
            this.gameState = GameState.PLAYING;
            this.data.remainingTime = 0;
            this.data.isManaFull = false;
            this.data.alreadyNotified = false;
        })
    },
    save: function() {
        return JSON.stringify(this.data);
    },
    load: function(str) {
        if (!str)
        {
            this.data = {
                remainingTime: 0,
                isManaFull: false,
                alreadyNotified: false,
            };
            this.requestUpdate = true;
            this.gameState = this.GameState.PLAYING;
            return;
        }

        try {
            const data = JSON.parse(str);
            this.data = Object.assign({
                remainingTime: 0,
                isManaFull: false,
                alreadyNotified: false
            }, data);
        }
        catch (e) {
            console.log("manapool notify >> Failed to load saved mod data.");
            this.data = {
                remainingTime: 0,
                isManaFull: false,
                alreadyNotified: false,
            };
        }
        this.requestUpdate = true;
        this.gameState = this.GameState.PLAYING;
    }
})
