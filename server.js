const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
const verifyToken = require('./middleware');

const app = express();
app.use(cors());
app.use(express.json());

/* REGISTER */
app.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    db.query(
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
        [name, email, hashedPassword],
        (err) => {
            if (err) return res.status(500).json({message: "User already exists"});
            res.json({message: "User Registered Successfully"});
        }
    );
});

/* LOGIN */
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    db.query("SELECT * FROM users WHERE email = ?", [email], async (err, result) => {
        if (err || result.length === 0)
            return res.status(400).json({message: "User not found"});

        const user = result[0];
        const valid = await bcrypt.compare(password, user.password);

        if (!valid)
            return res.status(401).json({message: "Invalid Password"});

        const token = jwt.sign({ id: user.id }, "secretkey", { expiresIn: "1h" });

        res.json({ token });
    });
});

/* CREATE TASK */
app.post('/tasks', verifyToken, (req, res) => {
    const { title, description } = req.body;

    db.query(
        "INSERT INTO tasks (user_id, title, description) VALUES (?, ?, ?)",
        [req.user.id, title, description],
        (err) => {
            if (err) return res.status(500).json(err);
            res.json({message: "Task Created"});
        }
    );
});

/* GET TASKS */
app.get('/tasks', verifyToken, (req, res) => {
    db.query(
        "SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC",
        [req.user.id],
        (err, result) => {
            if (err) return res.status(500).json(err);
            res.json(result);
        }
    );
});

/* UPDATE TASK */
app.put('/tasks/:id', verifyToken, (req, res) => {
    const { status } = req.body;

    db.query(
        "UPDATE tasks SET status = ? WHERE id = ?",
        [status, req.params.id],
        (err) => {
            if (err) return res.status(500).json(err);
            res.json({message: "Task Updated"});
        }
    );
});

/* DELETE TASK */
app.delete('/tasks/:id', verifyToken, (req, res) => {
    db.query(
        "DELETE FROM tasks WHERE id = ?",
        [req.params.id],
        (err) => {
            if (err) return res.status(500).json(err);
            res.json({message: "Task Deleted"});
        }
    );
});

app.listen(5000, () => console.log("Server running on port 5000"));