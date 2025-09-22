
document.addEventListener("DOMContentLoaded", async () => {
  const summaryList = document.getElementById("summaryList");
  const feedbackSection = document.getElementById("feedbackSection");
  const feedbackInput = document.getElementById("feedbackInput");
  const submitBtn = document.getElementById("submitFeedbackBtn");
  const responseMessage = document.getElementById("responseMessage");

  function generateInsights(taskName, metrics) {
  let insights = [];

  if (taskName === "blindPersonSimulation") {
  const totalTimeSec = metrics.timeTaken;

  insights.push(`You attempted to cross the street in <strong>${totalTimeSec}s</strong>.`);

  insights.push(`You bumped into obstacles <strong>${metrics.bumpCount}</strong> times, showing the hidden challenges of navigating without clear sight.`);

  if (metrics.falseCrossAttempts > 0) {
    insights.push(` You tried to cross incorrectly <strong>${metrics.falseCrossAttempts}</strong> time. This reflects the difficulty of interpreting signals without vision.`);  
  } else {
    insights.push(`You avoided false starts, showing careful listening and awareness.`);
  }

  insights.push(`You pressed SPACE <strong>${metrics.crossingKeyPresses}</strong> time while crossing.`);

  if (metrics.success) {
    insights.push(`You successfully crossed the street,but it still required heightened focus and effort.`);  
  } else {
    insights.push(`You didn’t make it across safely, which highlights how risky and stressful this task can feel for visually impaired individuals.`);  
  }
}


  else if (taskName === "pillPopping") {
    insights.push(`You finished in <strong>${metrics.totalTimeSec}s</strong>, interacting <strong>${metrics.globalClickCount}</strong> times.`);
    insights.push(`On average, it took <strong>${metrics.avgClicksPerPill}</strong> clicks per pill, which simulates the extra effort required for small, precise actions.`);
    if (metrics.painBreaks > 0) {
      insights.push(`You paused <strong>${metrics.painBreaks}</strong> times, highlighting how pain or fatigue can interrupt simple tasks.`);
    } else {
      insights.push(`No breaks taken,but patients often need rest due to strain or discomfort.`);
    }
  }

  else if (taskName === "jarSimulation") {
    insights.push(`You managed to open <strong>${metrics.jarsOpened}</strong> jars. Great persistence!`);
    if (metrics.slipCount > 20) {
      insights.push(`There were <strong>${metrics.slipCount}</strong> slips, which can simulate hand tremors or difficulty maintaining grip.`);
    } else {
      insights.push(`With only <strong>${metrics.slipCount}</strong> slips, your grip was fairly steady.`);
    }
    if (metrics.failCount > 10) {
      insights.push(`You had <strong>${metrics.failCount}</strong> failed attempts. This mirrors the frustration many patients feel when simple tasks take repeated effort.`);
    } else {
      insights.push(`Only <strong>${metrics.failCount}</strong> fails, showing quick adaptation to the task.`);
    }
    insights.push(`Total time: <strong>${metrics.timeTaken}s </strong>, reflecting the challenge of what seems like a simple daily task.`);
  }

else if (taskName === "dementia_buttoning") {
  insights.push(`You made <strong>${metrics.drags}</strong> drag attempts to align the buttons.`);
}

else if (taskName === "parkinsons_writing") {
  insights.push(`You typed <strong>${metrics.typedChars}</strong> characters in total.`);
  insights.push(` <strong>${metrics.missedKeystrokes}</strong> keystrokes were missed — simulating motor control issues.`);
  insights.push(`You pressed backspace <strong>${metrics.backspaces}</strong> times, showing the need to constantly correct mistakes.`);
  insights.push(`The writing froze <strong>${metrics.freezeEvents}</strong> times, representing sudden disruptions.`);
  insights.push(`It took you <strong>${metrics.timeTaken}s</strong> to complete the writing task.`); 
  insights.push(`This illustrates how writing, a routine task, can become slow and frustrating with Parkinson’s symptoms.`);
}

else if (taskName === "dementia_disorientation") {
  insights.push(`The task took you <strong>${metrics.timeTaken}s</strong> to complete.`);
  insights.push(`You faced <strong>${metrics.exitConfusions}</strong> exit confusions, reflecting difficulty remembering directions.`);
  insights.push(`You wandered off <strong>${metrics.wanderEvents}</strong> times, simulating how disorientation leads to aimless movement.`);
}

  else {
    // fallback for new activities
    insights = Object.entries(metrics).map(
      ([key, value]) => `${key}: ${value}`
    );
  }

  return insights;
}


  try {
    // Fetch results directly from backend
    const res = await fetch("/results");
    if (!res.ok) throw new Error("Failed to load results");

    const results = await res.json();
    if (!results || results.length === 0) {
      summaryList.innerHTML = "<li>No summary data found.</li>";
      if (feedbackSection) feedbackSection.style.display = "none";
      return;
    }

    // Get only the latest result
    const latestResult = results[results.length - 1];
    const { taskName, metrics } = latestResult;

    // Generate empathetic summary
    const insights = generateInsights(taskName, metrics);
    summaryList.innerHTML = insights.map((i, idx) => `<li>${i}</li>`).join("");
  } catch (err) {
    console.error(err);
    summaryList.innerHTML = "<li>Error loading summary.</li>";
  }

  // Auto-focus feedback for accessibility
  if (feedbackInput) feedbackInput.focus();

// Handle feedback submission
if (feedbackSection) {
  const feedbackForm = document.getElementById("feedbackForm");

  feedbackForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Collect all answers
    const formData = new FormData(feedbackForm);
    const feedback = {};
    formData.forEach((value, key) => {
      feedback[key] = value;
    });

    try {
      const res = await fetch("/saveFeedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedback })
      });

      if (!res.ok) throw new Error("Failed to save feedback");

      console.log("Feedback saved to backend");

      //UI updates
      feedbackSection.style.display = "none";
      responseMessage.hidden = false;
      responseMessage.focus();

      // Redirect to home after short delay
      setTimeout(() => {
        window.location.href = "home.html";
      }, 1500);

    } catch (err) {
      console.error("Error saving feedback:", err);
    }
  });
}
});
