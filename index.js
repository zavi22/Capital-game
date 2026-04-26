import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import dotenv from "dotenv";
dotenv.config();

const db = new pg.Client({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT),
})
// You send this because it tells your Node.js app how to connect to your PostgreSQL database.

const app = express();
const port = 3000;

db.connect();

let quiz = [];
// over here in quiz all db data gets stored

db.query("SELECT * FROM capitals", (err, res) => {
  if (err) {
    console.error("Error executing query", err.stack);
  } else {
    quiz = res.rows;
  }
  db.end();
});

let totalCorrect = 0;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let currentQuestion = {};
// over here all db data will get randomized.

// GET home page
app.get("/", async (req, res) => {
  totalCorrect = 0;
  await nextQuestion();
  res.render("index.ejs", { question: currentQuestion });
});

// POST a new post
app.post("/submit", (req, res) => {
  let answer = req.body.answer.trim();
  let isCorrect = false;

  //   ⚠️ Problem with this approach
  // Because isCorrect is now global (shared state):
  // ❌ Issues:
  // It will remember old values
  // It can affect other users (if multiple requests happen)
  // It won’t reset automatically per request
  // Example bug:
  // User A gets isCorrect = true
  // User B submits wrong answer
  // It might still show true if not reset properly

  if (currentQuestion.capital.toLowerCase() === answer.toLowerCase()) {
    totalCorrect++;
    console.log(totalCorrect);
    isCorrect = true;
  }

  nextQuestion();

  res.render("index.ejs", {
    question: currentQuestion,
    wasCorrect: isCorrect,
    totalScore: totalCorrect,
  });
});

async function nextQuestion() {
  const randomCountry = quiz[Math.floor(Math.random() * quiz.length)];

  currentQuestion = randomCountry;
}
// chooses the next question.

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
