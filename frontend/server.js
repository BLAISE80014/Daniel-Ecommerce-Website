const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const port = 5000;

/* ===== MIDDLEWARES (HEJURU CYANE) ===== */
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(__dirname));

/* ===== DATABASE ===== */
mongoose.connect('mongodb://127.0.0.1:27017/signup');
const db = mongoose.connection;
db.once('open', () => {
  console.log("MongoDB connected successfully");
});

/* ===== SCHEMA ===== */
const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: Number
});

const Users = mongoose.model("Users", userSchema);

/* ===== ROUTES ===== */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/signup.html'));
});

app.post('/post', async (req, res) => {
  console.log(req.body);

  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).send("All fields are required");
  }

  const user = new Users({ username, email, password });
  await user.save();

  console.log(user);
  res.send("Signup form submission successful");
});

/* ===== SERVER ===== */
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
