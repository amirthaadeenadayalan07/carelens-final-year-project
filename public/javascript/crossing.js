// DOM elements
const player = document.getElementById("player");
const overlay = document.getElementById("overlay");
const resultBox = document.getElementById("result");
const progressContainer = document.getElementById("progressContainer");
const progressBar = document.getElementById("progressBar");

//===simulation variables====
//user initial position 
let posX = 230, posY = 230;
//user initial state
let phase = 0;
//flag for when Space can be used
let crossingAllowed = false;
//timer for crossing events 
let eventInterval, gameEnded = false;
let progress = 0;
// part of simulation to ensures first crossing event is fake beep
let firstEvent = true; 

  // === metrics ===
  let bumpCount = 0;
  let falseCrossAttempts = 0;
  let crossingKeyPresses = 0; 
  let crossingSuccess = false;
  let startTime = null;

  // sounds used
  const sounds = {
    bump: new Audio("assets/bump.mp3"),
    chair: new Audio("assets/chair.mp3"),
    trash: new Audio("assets/trash.mp3"),
    ambient: new Audio("assets/ambient.mp3"),
    voices: new Audio("assets/voices.mp3"),
    car: new Audio("assets/car.mp3"),
    beep: new Audio("assets/traffic.mp3"),
    success: new Audio("assets/success.mp3"),
    fail: new Audio("assets/fail.mp3")
  };
  //loop ambient and voices sound for background 
  sounds.ambient.loop = true;
  sounds.voices.loop = true;

  // start simulation function 
  function startGame() {
    overlay.style.display = "none";
    progressContainer.style.display = "block";
    phase = 1;
    gameEnded = false;
    //reset user position
    posX = 230; posY = 230;
    player.style.left = posX + "px";
    player.style.top = posY + "px";

    progress = 0;
    progressBar.style.width = "0%";

    // reset metrics at start
    bumpCount = 0;
    falseCrossAttempts = 0;
    crossingKeyPresses = 0;
    crossingSuccess = false;
    startTime = Date.now();

    //play background sound
    sounds.ambient.play();
  }

  //player movement function
  function movePlayer(dx, dy) {
    //only move if walking phase and game not ended
    if (gameEnded || phase !== 1) return;

    //update the position and inside the boundaries
    posX = Math.max(0, Math.min(460, posX + dx));
    posY = Math.max(0, Math.min(460, posY + dy));
    player.style.left = posX + "px";
    player.style.top = posY + "px";

    // progress grows only when moving
    progress += 3;
    if (progress > 100) progress = 100;
    progressBar.style.width = progress + "%";

    // random bump chance to make simulation interactive
    if (Math.random() < 0.3) {
      (Math.random() < 0.5 ? sounds.chair : sounds.trash).play();
      bumpPenalty();
    }

    //when the progress bar reached, start crossing phase
    if (progress >= 100 && phase === 1) {
      startCrossingPhase();
    }
  }

  //Bump Penalty function
  function bumpPenalty() {
    bumpCount++; // track bump
    sounds.bump.play();
    progress -= 8;
    if (progress < 0) progress = 0;
    progressBar.style.width = progress + "%";

    // shake animation to visualise penalty (accessibility feature to prevent colour-only cue)
    progressBar.classList.add("shake");
    setTimeout(() => progressBar.classList.remove("shake"), 400);
  }

  //Keyboard input handler
  document.addEventListener("keydown", e => {
    if (gameEnded) return;
    //walking the street phase
    if (phase === 1) { 
      if (e.code === "ArrowUp") movePlayer(0, -20);
      if (e.code === "ArrowDown") movePlayer(0, 20);
      if (e.code === "ArrowLeft") movePlayer(-20, 0);
      if (e.code === "ArrowRight") movePlayer(20, 0);
    } else if (phase === 2 && e.code === "Space") {
      //crossing the road phase
      crossingKeyPresses++;
      if (crossingAllowed) {
        crossingSuccess = true;
        endGame(true);
      } else {
        falseCrossAttempts++; // pressed when not safe
        endGame(false);
      }
    }
  });

  //crossing phase function 
  function startCrossingPhase() {
    phase = 2;
    sounds.voices.play();
    progressContainer.style.display = "none";
    showOverlay("You are at the crossing point.<br>Listen for only the beep.<br>Press SPACE when it is safe.");
    setTimeout(() => {
      overlay.style.display = "none";
      // delay before first fake beep
      setTimeout(() => {
        playEvent(); // play forced fake beep first
        eventInterval = setInterval(playEvent, 3000);
      }, 1500);
    }, 4000);
  }

  //crossing events 
  function playEvent() {
    if (gameEnded || phase !== 2) return;
    let random;

    //fake beep to confuse users 
    if (firstEvent) {
      random = "fakeBeep";
      firstEvent = false;
    } else {
      const events = ["car", "beep", "voices", "fakeBeep"];
      random = events[Math.floor(Math.random() * events.length)];
    }

    //default: cannot cross
    crossingAllowed = false;

    if (random === "beep") {
      crossingAllowed = true;
      sounds.beep.play();
    } else if (random === "fakeBeep") {
      const car = sounds.car.cloneNode();
      const beep = sounds.beep.cloneNode();
      car.play();
      beep.play();
      car.addEventListener("ended", () => {
        beep.pause();
        beep.currentTime = 0;
      });
    } else if (random === "car") {
      sounds.car.play();
    } else {
      sounds.voices.play();
    }
  }

  //end game function 
  function endGame(success) {
    gameEnded = true;
    clearInterval(eventInterval);
    sounds.ambient.pause();
    sounds.voices.pause();
    overlay.style.display = "flex";

    const timeTaken = Math.round((Date.now() - startTime) / 1000);

    // results shown
    if (success) {
      resultBox.innerHTML = "You crossed safely!";
      sounds.success.play();
    } else {
      resultBox.innerHTML = "You stepped too soon!<br>A blind child depends on caregivers for safety.";
      sounds.fail.play();
    }

    //save to backend
    fetch("/save-result", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taskName: "blindPersonSimulation",
        bumpCount,
        falseCrossAttempts,
        crossingKeyPresses,
        timeTaken,
        success
      })
    })
    .then(res => {
      // redirect to summary
      setTimeout(() => { window.location.href = "summary.html"; }, 1200);
    })
    .catch(() => {
      //fallback 
      setTimeout(() => { window.location.href = "summary.html"; }, 1200);
    });
  }

  //overlay message function
  function showOverlay(msg) {
    overlay.style.display = "flex";
    resultBox.innerHTML = msg;
    document.querySelector("button")?.remove();
  }

