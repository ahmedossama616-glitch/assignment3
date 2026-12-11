const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const FILE_PATH = path.join(__dirname, "users.json");

app.use(express.json());

const readUsers = () => {
  try {
    const data = fs.readFileSync(FILE_PATH, "utf-8");
    return data.trim() ? JSON.parse(data) : [];
  } catch (err) {
    return [];
  }
};

const writeUsers = (users) => {
  fs.writeFileSync(FILE_PATH, JSON.stringify(users, null, 2));
};

app.post("/user", (req, res) => {
  const { name, age, email } = req.body || {};

  if (!name || age === undefined || !email) {
    return res.status(400).json({ message: "name, age and email are required." });
  }

  const users = readUsers();
  const exists = users.some(
    (u) => u.email.toLowerCase() === String(email).toLowerCase()
  );
  if (exists) {
    return res.status(409).json({ message: "Email already exists." });
  }

  const id = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;
  users.push({ id, name, age, email });
  writeUsers(users);

  res.status(201).json({ message: "User added successfully." });
});

app.get("/user/getByName", (req, res) => {
  const { name } = req.query;
  const users = readUsers();
  const user = users.find(
    (u) => u.name.toLowerCase() === String(name || "").toLowerCase()
  );
  if (!user) {
    return res.status(404).json({ message: "User name not found." });
  }
  res.json(user);
});

app.get("/user/filter", (req, res) => {
  const minAge = Number(req.query.minAge);
  if (Number.isNaN(minAge)) {
    return res.status(400).json({ message: "minAge must be a number." });
  }
  const result = readUsers().filter((u) => u.age >= minAge);
  if (!result.length) {
    return res.status(404).json({ message: "no user found" });
  }
  res.json(result);
});

app.get("/user", (req, res) => {
  res.json(readUsers());
});

app.get("/user/:id", (req, res) => {
  const id = Number(req.params.id);
  const user = readUsers().find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }
  res.json(user);
});

app.patch("/user/:id", (req, res) => {
  const id = Number(req.params.id);
  const users = readUsers();
  const index = users.findIndex((u) => u.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "User ID not found." });
  }

  const allowed = ["name", "age", "email"];
  const updatedFields = allowed.filter(
    (f) => req.body && req.body[f] !== undefined
  );

  if (!updatedFields.length) {
    return res
      .status(400)
      .json({ message: "Provide at least one of: name, age, email." });
  }

  if (updatedFields.includes("email")) {
    const taken = users.some(
      (u) =>
        u.id !== id &&
        u.email.toLowerCase() === String(req.body.email).toLowerCase()
    );
    if (taken) {
      return res.status(409).json({ message: "Email already exists." });
    }
  }

  updatedFields.forEach((f) => (users[index][f] = req.body[f]));
  writeUsers(users);

  const label = updatedFields.length === 1 ? updatedFields[0] : updatedFields.join(", ");
  res.json({ message: `User ${label} updated successfully.` });
});

app.delete("/user{/:id}", (req, res) => {
  const id = Number(req.params.id ?? req.body?.id);
  const users = readUsers();
  const index = users.findIndex((u) => u.id === id);

  if (Number.isNaN(id) || index === -1) {
    return res.status(404).json({ message: "User ID not found." });
  }

  users.splice(index, 1);
  writeUsers(users);
  res.json({ message: "User deleted successfully." });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
