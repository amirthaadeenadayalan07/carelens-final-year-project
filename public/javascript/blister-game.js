// DOM elements and constants 
const pills = Array.from(document.querySelectorAll('.pill'));
const progressBar = document.getElementById('progressBar');
const statusText = document.getElementById('status');
const feedback = document.getElementById('feedback');
const logSummary = document.getElementById('logSummary');
const logList = document.getElementById('logList');

//total number of pills 
const PILL_COUNT = pills.length;

//state variables 
let progress = 0;
let poppedCount = 0;
let globalClickCount = 0;
let painBreaks = 0;
let isPainBreak = false;
let startTime = null;
let interactionTimes = [];

let usingKeyboard = false;

// Detect if user interacts with keyboard or mouse 
window.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') usingKeyboard = true;
});
window.addEventListener('mousedown', () => {
  usingKeyboard = false;
});

// Assign random click targets for each pill
pills.forEach((pill, index) => {
  pill.clicks = 0; //number of times the pill clicked
  pill.clickTarget = Math.floor(Math.random() * (20 - 10 + 1)) + 10; //random number of clicks to pop pill
  pill.slipInProgress = false;
  pill.setAttribute('tabindex', '0'); // make all pills Keyboard accessible
  pill.dataset.index = index; //store index for logging
});

// Create and animate custom cursor
const customCursor = document.createElement("div");
customCursor.classList.add("cursor");
document.body.appendChild(customCursor);
document.body.classList.add('hide-cursor');

//Move custom cursor with slight jitter to simulate arthrthis hand tremor 
document.addEventListener("mousemove", (e) => {
  if (!isPainBreak && !pills.some(p => p.slipInProgress)) {
    const xOffset = (Math.random() * 4) - 2;
    const yOffset = (Math.random() * 4) - 2;
    customCursor.style.left = `${e.clientX + xOffset}px`;
    customCursor.style.top = `${e.clientY + yOffset}px`;
  }
});

//Pill click handler 
pills.forEach(pill => {
  const handlePillClick = () => {
    if (isPainBreak || pill.classList.contains('popped') || pill.slipInProgress) return;

    //start timer at first click 
    if (!startTime) startTime = Date.now();

    // Simulate hand slip, works random chance 
    if (Math.random() < 0.08) {
      pill.slipInProgress = true;
      if (usingKeyboard) pill.classList.add('slip-highlight'); // red outline only for keyboard users 

      const slipX = (Math.random() * 40) + 30;
      const slipY = (Math.random() * 40) + 30;
      const rect = pill.getBoundingClientRect();
      customCursor.style.left = `${rect.left + rect.width / 2 + slipX}px`;
      customCursor.style.top = `${rect.top + rect.height / 2 + slipY}px`;

      statusText.textContent = "Hand slipped, try again...";

      setTimeout(() => {
        pill.slipInProgress = false;
        pill.classList.remove('slip-highlight');
        statusText.textContent = `Progress: ${poppedCount} / ${PILL_COUNT} pills popped`;
      }, 600);
      return;
    }

    //normal click processing
    globalClickCount++;
    pill.clicks++;

    //visual jitter upon clicking
    const slipOffset = (Math.random() * 8) - 4;
    pill.style.transform = `translateY(${slipOffset}px)`;

    //random chance to trigger pain break 
    if (Math.random() < 0.05) {
      triggerPainBreak();
      return;
    }

    //remove pain if there is no pain break 
    if (!isPainBreak) {
      pills.forEach(p => p.classList.remove('blur-4'));
    }

    //check if pain has reached requirec clicks 
    if (pill.clicks < pill.clickTarget) {
      statusText.textContent = `Keep going! Pop the pill out by pressing repeatedly.`;
      return;
    }

    //mark pill as popped 
    pill.classList.add('popped');
    pill.innerText = '';
    pill.style.transform = 'translateY(0)';
    poppedCount++;
    interactionTimes.push(Date.now() - startTime);
    updateProgress();

    //if all pills popped finish task 
    if (poppedCount === PILL_COUNT) finishTask();
  };

  pill.addEventListener('click', handlePillClick);

  //keyboard interaction using Enter or Space 
  pill.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handlePillClick();
    }
  });
});

//progress bar update 
function updateProgress() {
  progress = (poppedCount / PILL_COUNT) * 100;
  progressBar.style.width = `${progress}%`;
  statusText.textContent = `Progress: ${poppedCount} / ${PILL_COUNT} pills popped`;
}

// pain break function
function triggerPainBreak() {
  isPainBreak = true;
  painBreaks++;
  statusText.textContent = "Pain break! Movement Disabled,Please rest.";

  //blur non popped pills and disable interaction
  pills.forEach(pill => {
    if (!pill.classList.contains('popped')) pill.classList.add('blur-4');
    pill.style.pointerEvents = 'none';
    pill.style.transform = 'translateY(0)';
  });

  //stop cursor animation 
  customCursor.style.animation = 'none';

  setTimeout(() => {
    isPainBreak = false;
    statusText.textContent = `Progress: ${poppedCount} / ${PILL_COUNT} pills popped`;

    //restore pill interactions 
    pills.forEach(pill => {
      pill.classList.remove('blur-4');
      if (!pill.classList.contains('popped')) pill.style.pointerEvents = 'auto';
    });

    customCursor.style.animation = 'cursorTremor 0.15s infinite';
  }, 2500);
}

//finish task function 
function finishTask() {
  const totalTimeSec = Math.round((Date.now() - startTime) / 1000);
  statusText.textContent = `Task completed in ${totalTimeSec} seconds`;

  // send results to backend 
  fetch("/save-result", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      taskName: "pillPopping", 
      totalTimeSec,
      globalClickCount,
      painBreaks,
      avgClicksPerPill: (globalClickCount / PILL_COUNT).toFixed(1)
    })
  })
  .then(res => {
    if (res.ok) {
      customCursor.remove();
      document.body.classList.remove('hide-cursor');
      window.location.href = "summary.html";
    } else {
      console.error("Failed to save result");
    }
  })
  .catch(err => console.error("Error:", err));
}

