 
 //constants and DOM elements
 const taskSentence = "Living with Parkinson’s is undoubtedly challenging but I keep moving forward with hope and perseverance.";
  const writingArea = document.getElementById("writingArea");
  const timerDisplay = document.getElementById("timer");
  const popup = document.getElementById("popup");

  let microFont = 24; //starting font size for typing effect
  let frozen = false; //check for typing is temporarily frozen
  let timeLeft = 180; // 3 minutes

  //flags to trigger freeze
  let freezeMidDone = false;
  let freezeEndDone = false;

  // Track start time
  const startTime = Date.now();

  //METRICS
  let metrics = {
    typedChars: 0,
    missedKeystrokes: 0,
    backspaces: 0,
    freezeEvents: 0,
    timeTaken: 0 
  };

  // Countdown timer
  const countdown = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      timerDisplay.textContent = `Time left: ${timeLeft}s`;
    } else {
      clearInterval(countdown); //stop timer when times run out
      saveAndRedirect(); // save progress on timeout
    }
  }, 1000);

  // Freeze function with popup + countdown
  function triggerFreeze(duration) {
    frozen = true; //prevents typing during freeze
    metrics.freezeEvents++;
    let freezeTime = duration;
    popup.style.display = "block";
    popup.textContent = `Hand froze. Please wait... ${freezeTime}s`;

    //countdown for freeze duration
    const freezeInterval = setInterval(() => {
      freezeTime--;
      popup.textContent = `Hand froze. Please wait... ${freezeTime}s`;
      if (freezeTime <= 0) {
        clearInterval(freezeInterval); //stop freeze countdown
        popup.style.display = "none";
        frozen = false; //allow typing again
      }
    }, 1000);
  }

  // Normalize text to show only letters and lowercase for comparison 
  function normalizeText(text) {
    return text.replace(/[^a-zA-Z]/g, "").toLowerCase();
  }

  // Check completion
  function checkCompletion() {
    const currentText = normalizeText(writingArea.innerText);
    const targetText = normalizeText(taskSentence);

    if (currentText === targetText) {
      clearInterval(countdown);
      saveAndRedirect(); //save metrics and go to summary
    }
  }

  // Save results + redirect
  function saveAndRedirect() {
    // Calculate total time taken
    metrics.timeTaken = Math.floor((Date.now() - startTime) / 1000);

    fetch("/save-result", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taskName: "parkinsons_writing",
        ...metrics
      })
    }).then(() => {
      //redirect after saving
      window.location.href = "summary.html";
    });
  }

  // Typing simulation
  document.addEventListener("keydown", (e) => {
    if (frozen) return; 

    if (e.key.length === 1) { //only process character keys
      if (Math.random() < 0.1) { //random simulation to show missed keystrokes
        metrics.missedKeystrokes++;
        return; 
      }

      const char = e.key;
      const delay = 200 + Math.random() * 600; //random delay for simulation effect

      setTimeout(() => {
        if (microFont > 12) microFont -= 0.05; //shrink the font slightly 

        //span created for the typed character with slight jitter 
        const span = document.createElement("span");
        span.textContent = char;
        span.style.display = "inline-block";
        span.style.position = "relative";
        
        // apply slight jitter to show tremor and CSS handles reduce motions for motion sensitive  users
        function applyJitter(span){
        span.style.left = (Math.random() * 6 - 3) + "px";
        span.style.top = (Math.random() * 6 - 3) + "px";
        }
        applyJitter(span);

        span.style.fontSize = microFont + "px";
        // add character to writing area
        writingArea.appendChild(span);
        //track typed characters 
        metrics.typedChars++;

        // Trigger freeze mid-sentence (about 50%)
        if (!freezeMidDone && writingArea.innerText.length >= taskSentence.length / 2) {
          freezeMidDone = true;
          triggerFreeze(10); 
        }

        // Trigger freeze near end ( about 90%)
        if (!freezeEndDone && writingArea.innerText.length >= taskSentence.length * 0.9) {
          freezeEndDone = true;
          triggerFreeze(5); 
        }
        //check if the sentence is typed fully 
        checkCompletion();
      }, delay);
    }

    // backspace support
    if (e.key === "Backspace") {
      if (writingArea.lastChild) {
        writingArea.removeChild(writingArea.lastChild);
        metrics.backspaces++;
      }
    }
  });