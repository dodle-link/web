"use strict";

window.noeInitialModel = {
    createState() {
        return {
            energy: 72,
            curiosity: 50,
            confidence: 50,
            stability: 80,
            cycle: 0,
            lastAction: null,
            lastReward: 0,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
    },

    createGoals() {
        return [
            { id: "survive", priority: 100, target: { energyMin: 20 } },
            { id: "explore", priority: 50, target: { curiosityMin: 60 } },
            { id: "learn", priority: 40, target: { confidenceMin: 50 } }
        ];
    },

    createRules() {
        return [
            {
                id: "rest-low-energy",
                condition: { type: "less-than", variable: "energy", value: 20 },
                action: { type: "rest" },
                priority: 100,
                enabled: true,
                success: 0,
                failure: 0
            },
            {
                id: "explore-high-curiosity",
                condition: { type: "greater-than", variable: "curiosity", value: 70 },
                action: { type: "explore" },
                priority: 60,
                enabled: true,
                success: 0,
                failure: 0
            },
            {
                id: "observe-default",
                condition: { type: "always" },
                action: { type: "observe" },
                priority: 10,
                enabled: true,
                success: 0,
                failure: 0
            }
        ];
    },

    createBehavior() {
        return [
            ["READ", "energy"],
            ["LESS_THAN", 20],
            ["IF"],
            ["ACTION", "rest"],
            ["ELSE"],
            ["READ", "curiosity"],
            ["GREATER_THAN", 70],
            ["IF"],
            ["ACTION", "explore"],
            ["ELSE"],
            ["ACTION", "observe"],
            ["END"],
            ["END"]
        ];
    }
};