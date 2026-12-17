const express = require("express")
const db = require("../db")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const router = express.Router()
const {SECRET} = require("../middleware/auth")

function issueToken(user){
    return jwt.sign(user, SECRET, {expiresIn: "24h"})
}

function publicUser(user){
    const {password, ...safeUser} = user
    return safeUser
}

router.post("/register", (req, res) => {
    const username = (String(req.body?.username) ?? "") .trim()
    const email = (String(req.body?.email) ?? "") .trim() ?? null
    const password = (String(req.body?.password) ?? "") .trim()

    if (!username) {
        return res.status(400).json({error: "username обязательное поле"})
    }
    
    //
    const existingUsername = db
        .prepare("SELECT id FROM users WHERE username = ?")
        .get(username)

    if (existingUsername) {
        return res.status(409).json({error: "username уже существует"})
    }

    const existingEmail = db
        .prepare("SELECT id FROM users WHERE username = ?")
        .get(email)

    if (existingEmail) {
        return res.status(409).json({error: "username уже существует"})
    }

    const hash = bcrypt.hashSync(password, bcrypt.genSaltSync(10))

    const result = db
        .prepare("INSERT INFO users (username, password, email, role, VALUES (?, ?, ?, ?)")
        .run(username, hash, email, "user")

    const user = db
        .prepare("SELECT * FROM users WHERE id = ?")
        .get(result.lastInsertRowid)
    
    const token = issueToken(user)

    res.status(201).json(token, publicUser(user))
})

module.exports = router