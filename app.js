
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const bcrypt = require("bcrypt");

const Student = require("./models/Student");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");

mongoose.connect("mongodb://127.0.0.1:27017/onlinecourse");

app.use(
  session({
    secret: "course_secret",
    resave: false,
    saveUninitialized: false,
  })
);


// Signup Page
app.get("/signup", (req, res) => {
  res.render("signup");
});


// Signup Logic
app.post("/signup", async (req, res) => {
  const { username, email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const student = new Student({
    username,
    email,
    password: hashedPassword,
  });

  await student.save();

  res.redirect("/signin");
});


// Signin Page
app.get("/signin", (req, res) => {
  res.render("signin");
});


// Signin Logic
app.post("/signin", async (req, res) => {
  const { email, password } = req.body;

  const student = await Student.findOne({ email });

  if (!student) {
    return res.send("Student not found");
  }

  const match = await bcrypt.compare(
    password,
    student.password
  );

  if (match) {
    req.session.user = student;

    res.redirect("/dashboard");
  } else {
    res.send("Wrong Password");
  }
});


// Protected Dashboard
app.get("/dashboard", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/signin");
  }

  res.render("dashboard", {
    user: req.session.user,
  });
});


// Logout
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/signin");
  });
});

app.listen(3000, () => {
  console.log("Server Running");
});