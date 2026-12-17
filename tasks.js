const express = require("express")
const db = require("../db")

const router = express.Router()

router.get ("/", (req, res) => {
    res.json({message: "Succesful request"})
})

router.get("/", (req, res) => {
    const tasks = db.prepare("SELECT * FROM tasks ORDER BY id").all()
    res.json(tasks)
})

router.post("/", (req, res) => {
    const title = String(req.body?.title ?? "").trim()
    if (!title) {
        return res.status(400).json({ error: "title обязателен" })
    }
    const project_id = Number(req.body?.id)

    if (!Number.isInteger(project_id) || project_id <= 0) {
        return res
            .status(400)
            .json({ error: "id должно быть целым положительным числом" })
    }

    const project = db.prepare("SELECT * FROM projects WHERE id = ?").get(project_id)

    if (!project) {
        return res.status(404).json({ error: "Проект не найден" })
    }

    const result = db
        .prepare("INSERT INTO projects (title, project_id) values (?,?)")
        .run(title, project_id)

    const task = db
        .prepare("SELECT * FROM tasks WHERE id = ?")
        .get(result.lastInsertRowid)

    res.status(201).json(task)
})

router.get("/:id", (req, res) => {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
        return res
            .status(400)
            .json({ error: "id должно быть целым положительным числом" })
    }

    const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id)

    if (!task) return res.status(404).json({ error: "Задача не найден" })

    res.json(task)
})

router.delete("/:id", (req, res) => {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "id должен быть положительным" })
    }

    const results = db.prepare("DELETE FROM tasks WHERE id = ?").run(id)

    if (results.changes === 0) {
        return res.status(404).json({ error: "Задача не найден" })
    }

    res.status(204).end()
})

router.patch("/:id", (req, res) => {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "id должен быть положительным" })
    }
    
    
    const title = String(req.body?.title ?? "").trim()
    if (title) {
        db.prepare("UPDATE projects SET title = ? WHERE id = ?").run(id)
    }
    
    const done = Boolean(req.body?.done ?? "")
    if (done) {
        db.prepare("UPDATE projects SET done = ? WHERE id = ?").run(done)
    }
    
    const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id)
    res.status(200).json(task)
})

module.exports = router
