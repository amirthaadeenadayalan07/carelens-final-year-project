
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const { empathyScore, getCumulativeEmpathyPoints, getEmpathyLevel } = require('./utils/empathy');

const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.use(session({
  secret: 'mysecretkey',
  resave: false,
  saveUninitialized: false,
}));

const usersFile = path.join(__dirname, 'data', 'users.json');

function getUsers() {
  if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, '[]');
  const data = fs.readFileSync(usersFile);
  return JSON.parse(data);
}

function saveUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

// Register
app.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).send('All fields required.');

  const users = getUsers();

  if (users.find(u => u.email === email)) {
    return res.status(400).send('Email already registered. Please login.');
  }

  const hashed = await bcrypt.hash(password, 10);

  users.push({ username, email, password: hashed });
  saveUsers(users);

  res.status(200).send('Account created successfully! Redirecting to login...');
});

// Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).send('All fields required.');

  const users = getUsers();
  const user = users.find(u => u.username === username);
  if (!user) return res.status(401).send('Invalid credentials.');

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).send('Invalid credentials.');

  // Save user info in session
  req.session.user = {
  username: user.username,
  profile: user.profile || null  // Add profile to session if it exists
};

  // Check if profile exists
  if (user.profile) {
    res.status(200).send('home');   // send 'home' if profile exists
  } else {
    res.status(200).send('profile'); // send 'profile' if no profile yet
  }
});

// Auth middleware
function checkAuth(req, res, next) {
  if (req.session.user) next();
  else res.status(401).send('Unauthorized');
}

// Profile save
app.post('/profile', checkAuth, (req, res) => {
  const { caregiverType, years, careTypes } = req.body;
  if (!caregiverType || !years || !careTypes) return res.status(400).send('All profile fields required.');

  const users = getUsers();
  const user = users.find(u => u.username === req.session.user.username);

  if (!user) return res.status(401).send('User not found.');

  user.profile = { caregiverType, years, careTypes };
  saveUsers(users);

  // Save profile in session for fast access
  req.session.user.profile = user.profile;

  res.status(200).send('Profile saved');
});

// Session info
app.get('/session-info', (req, res) => {
  if (!req.session.user) return res.status(401).json({});
  res.json(req.session.user);
});

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login.html');
  });
});

// activities
const activities = [
  { name: "Experiencing Dementia: Disorientation Challenge", tags: ["dementia"] },
  { name: "Living with Arthritis: Everyday Joint Struggles", tags: ["arthritis"] },
  { name: "Parkinson's Perspective: Writing Task Simulation", tags: ["mobility"] },
  { name: "Understanding Stroke Recovery: Everyday Challenges", tags: ["general", "professional", "family", "mobility"] },
  { name: "Seeing through Darkness: Blind Child Road Crossing", tags: ["general"] },
  { name: "Daily Care with Dementia: Dressing and Shirt Orientation", tags: ["dementia"] }, 
];

app.get('/activities', checkAuth, (req, res) => {
  res.json(activities);
});

// Serve register page on root URL
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


// Save activity result
app.post("/save-result", checkAuth, (req, res) => {
  const { taskName, ...metrics } = req.body;
  const users = getUsers();
  const user = users.find(u => u.username === req.session.user.username);

  if (!user) return res.status(401).send("User not found");

  if (!user.results) user.results = [];
  user.results.push({
    taskName,
    metrics,
    timestamp: new Date().toISOString()
  });

  saveUsers(users);
  res.status(200).send("Result saved");
});

// Get user results
app.get("/results", checkAuth, (req, res) => {
  const users = getUsers();
  const user = users.find(u => u.username === req.session.user.username);

  if (!user) return res.status(401).send("User not found");

  res.json(user.results || []);
});

// Save feedback for the logged-in user
app.post("/saveFeedback", checkAuth, (req, res) => {
  const { feedback } = req.body;
  if (!feedback) {
    return res.status(400).json({ success: false, message: "No feedback provided" });
  }

  const users = getUsers();
  const user = users.find(u => u.username === req.session.user.username);

  if (!user) return res.status(401).send("User not found");

  // make sure feedback array exists
  if (!user.feedback) user.feedback = [];

  //calculate empathy score based on the text of the feedback 
  const score = empathyScore(feedback.q3);
  user.feedback.push({
    text: feedback,
    empathyScore: score,
    timestamp: new Date().toISOString()
  });

  saveUsers(users);

  //compute cumalative statistics 
  const totalPoints = getCumulativeEmpathyPoints(user);
  const level = getEmpathyLevel(totalPoints);

  console.log(`Feedback saved for ${user.username}:`, feedback);
  res.json({ 
    success: true,
    thisSessionScore: score,
    totalPoints: totalPoints,
    level: level 
  });
});

// Fetch feedback for the logged-in user
app.get("/getFeedback", checkAuth, (req, res) => {
  const users = getUsers();
  const user = users.find(u => u.username === req.session.user.username);

  if (!user) return res.status(401).send("User not found");

  res.json(user.feedback || []);
});



