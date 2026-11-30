
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

// MODELS
const Player = require("../models/Player");
const Team = require("../models/Team");

// ==========================================
// HOME PAGE
// ==========================================

router.get("/", async (req, res) => {
    try {
        const [players, teams] = await Promise.all([
            Player.find()
                .sort({ createdAt: -1 })
                .limit(6)
                .lean(),

            Team.find()
                .sort({ createdAt: -1 })
                .limit(6)
                .lean()
        ]);

        const [playerCount, teamCount] = await Promise.all([
            Player.countDocuments(),
            Team.countDocuments()
        ]);

        res.render("index", {
            players,
            teams,
            playerCount,
            teamCount
        });

    } catch (error) {
        console.error("Homepage Error:", error);
        res.status(500).send("Unable to load homepage");
    }
});


// ==========================================
// PLAYERS PAGE
// ==========================================
router.get("/players", async (req, res) => {
    try {
        const search = String(req.query.search || "").trim();

        const filter = search
            ? {
                $or: [
                    { fullName: { $regex: search, $options: "i" } },
                    { city: { $regex: search, $options: "i" } },
                    { district: { $regex: search, $options: "i" } },
                    { teamName: { $regex: search, $options: "i" } }
                ]
            }
            : {};

        const [players, totalPlayers] = await Promise.all([
            Player.find(filter)
                .sort({ createdAt: -1 })
                .lean(),

            Player.countDocuments(filter)
        ]);

        res.render("players", {
            players,
            totalPlayers,
            search
        });

    } catch (error) {
        console.error("Players Error:", error);
        res.status(500).send("Unable to load players");
    }
});

// ==========================================
// TEAMS PAGE
// ==========================================
router.get("/teams", async (req, res) => {
    try {
        const teams = await Team.find()
            .sort({ createdAt: -1 })
            .lean();

        res.render("teams", { teams });

    } catch (error) {
        console.error("Teams Error:", error);
        res.status(500).send("Unable to load teams");
    }
});

// ==========================================
// ADD TEAM
// ==========================================
router.post("/teams", async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const logo = String(req.body.logo || "").trim();
        const captain = String(req.body.captain || "").trim();

        if (!name) {
            return res.status(400).send("Team name is required.");
        }

        await Team.create({
            name,
            logo,
            captain
        });

        return res.redirect("/teams");

    } catch (error) {
        console.error("Add Team Error:", error);
        return res.status(500).send("Unable to add team.");
    }
});

// ==========================================
// DELETE TEAM
// ==========================================
router.post("/teams/:id/delete", async (req, res) => {
    try {
        const teamId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(teamId)) {
            return res.status(400).send("Invalid Team ID");
        }

        const deletedTeam = await Team.findByIdAndDelete(teamId);

        if (!deletedTeam) {
            return res.status(404).send("Team not found");
        }

        return res.redirect("/teams");

    } catch (error) {
        console.error("Delete Team Error:", error);
        return res.status(500).send("Unable to delete team");
    }
});

// ==========================================
// NOTICES PAGE
// ==========================================
router.get("/notices", async (req, res) => {
    try {
        const notices = await TournamentNotice.find({
            active: true
        })
            .sort({ createdAt: -1 })
            .lean();

        res.render("notices", { notices });

    } catch (error) {
        console.error("Notices Error:", error);
        res.status(500).send("Unable to load notices");
    }
});

// ==========================================
// REGISTRATION PAGE
// ==========================================
router.get("/register", (req, res) => {
    res.render("register");
});

module.exports = router;
