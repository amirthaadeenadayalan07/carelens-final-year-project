// Maps activity names to their respective instruction pages 
const activityPages = {
  "Living with Arthritis: Everyday Joint Struggles": "blister-instructions.html",
  "Experiencing Dementia: Disorientation Challenge": "memory-instructions.html",
  "Understanding Stroke Recovery: Everyday Challenges": "fatigue-instructions.html",
  "Parkinson's Perspective: Writing Task Simulation": "write-instructions.html",
  "Seeing through Darkness: Blind Child Road Crossing": "crossing-instructions.html",
  "Daily Care with Dementia: Dressing and Shirt Orientation": "task6-instructions.html"
};

// Fetch profile from the server 
async function fetchProfile() {
  const res = await fetch('/session-info');
  if (res.status === 401) {
    window.location.href = '/login.html';
    return null;
  }
  return await res.json();
}

//Fetch activities from the server 
async function fetchActivities() {
  const res = await fetch('/activities');
  return await res.json();
}

//Fetch feedback from the server 
async function fetchFeedback() {
  const res = await fetch('/getFeedback');
  if (!res.ok) return [];
  return await res.json();
}

// Render feedback and empathy score summary 
function renderFeedback(feedbacks) {
  const feedbackList = document.getElementById("feedbackList");
  //clear previous feedback
  feedbackList.innerHTML = "";

  if (!feedbacks || feedbacks.length === 0) {
    //show placeholder if no feedback exists
    feedbackList.innerHTML = "<li>No feedback submitted yet.</li>";
    document.getElementById("feedback-text").innerText = "";
    document.getElementById("empathy-score").innerText = "";
    document.getElementById("cumulative-score").innerText = "";
    document.getElementById("empathy-level").innerText = "";
    return;
  }

  //render feedback as table for clear layout
  feedbacks.forEach(fb => {
    const li = document.createElement("li");
    const answers = fb.text;
    li.innerHTML = `
      <table class="qa-table">
    <tr>
        <td><strong>Q1:Was the simulation easy to follow and understand?</strong></td>
        <td>${answers.q1}</td>
    </tr>
    <tr>
        <td><strong>Q2: How challenging did you find the activity (1-5)?</strong></td>
        <td>${answers.q2}</td>
    </tr>
    <tr>
        <td><strong>Q3: How did this activity make you feel and what did it help you realise about the experiences of care recipients?</strong></td>
        <td>${answers.q3}</td>
    </tr>
    <tr>
        <td><strong>Q4: Would you recommend this simulation to others as a way to build empathy?</strong></td>
        <td>${answers.q4}</td>
    </tr>
    <tr>
        <td><strong>Q5:How realistic did the simulation feel compared to what a person with this condition might experience?</strong></td>
        <td>${answers.q5}</td>
    </tr>
    <tr>
        <td colspan="2"><small>Submitted at: ${new Date(fb.timestamp).toLocaleString()}</small></td>
    </tr>
    </table>

    `;
    feedbackList.appendChild(li);
  });

  // update empathy summary for latest feedback
  const latest = feedbacks[feedbacks.length - 1];
  document.getElementById("feedback-text").innerText = latest.text.q3 || "";

  // render stars for empathy score
  const starContainer = document.getElementById("empathy-score");
  starContainer.innerHTML = "";

  //filled stars 
  for(let i = 0; i < latest.empathyScore; i++){
    const img = document.createElement("img");
    img.src = "/assets/fill-star.png";
    img.alt = "Filled Star";
    img.className = "star-icon";
    starContainer.appendChild(img);
  }

  //empty stars 
  for (let i = latest.empathyScore; i < 5; i++){
    const img = document.createElement("img");
      img.src = "/assets/empty-star.png";
    img.alt = "Empty Star";
    img.className = "star-icon";
    starContainer.appendChild(img);

  }

  //calculate cumulative empathy points 
  const totalPoints = feedbacks.reduce((sum, f) => sum + f.empathyScore, 0);
  document.getElementById("cumulative-score").innerText = totalPoints;

  // Compute level based on cumulative points 
  let level = "Beginner Empath";
  if (totalPoints > 10) level = "Growing Empath";
  if (totalPoints > 25) level = "Compassionate Empath";
  if (totalPoints > 50) level = "Master Empath";
  document.getElementById("empathy-level").innerText = level;
}

//Create clickable activity element 
function createTopicElement(activity) {
  const div = document.createElement('div');
  div.className = 'topic';
  div.textContent = activity.name;
  div.tabIndex = 0;
  div.setAttribute('role', 'button');

  //filled the map instruction page
  const targetPage = activityPages[activity.name];

  //click handler 
  div.onclick = () => {
    if (targetPage) {
      window.location.href = targetPage;
    } else {
      alert(`No instruction page mapped for: ${activity.name}`);
    }
  };

  //keyboard handler using 'Enter' or 'Space'
  div.onkeydown = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && targetPage) {
      e.preventDefault();
      window.location.href = targetPage;
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      alert(`No instruction page mapped for: ${activity.name}`);
    }
  };

  return div;
}

//runs automatically when the page loads 
(async () => {
  const profile = await fetchProfile();
  if (!profile) return;

  //display username
  document.getElementById('username').textContent = profile.username;

  //get activities from the server 
  const activities = await fetchActivities();

  //match activities with user's caretypes for "Top Picks"
  const topPicks = activities.filter(act =>
    profile.profile && profile.profile.careTypes &&
    act.tags.some(t => profile.profile.careTypes.includes(t))
  );

  //remaining activities go into "other activities"
  const other = activities.filter(act => !topPicks.includes(act));

  //render top picks  and other activities 
  const topPicksDiv = document.getElementById('topPicks');
  const otherDiv = document.getElementById('otherActivities');

  if (topPicks.length === 0) {
    topPicksDiv.textContent = 'No recommendations available.';
  } else {
    topPicks.forEach(act => {
      topPicksDiv.appendChild(createTopicElement(act));
    });
  }
  other.forEach(act => {
    otherDiv.appendChild(createTopicElement(act));
  });

  //Fetch and display feedback and empathy summary
  const feedbacks = await fetchFeedback();
  renderFeedback(feedbacks);

})();