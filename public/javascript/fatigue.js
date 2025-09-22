const jars = document.querySelectorAll(".jar");
const message = document.getElementById("message");
let gripActive = false;
let gameOver = false;

  // === Metrics tracking ===
  let slipCount = 0;
  let failCount = 0;
  let jarsOpened = 0;
  let startTime = null;
  let endTime = null;

  //initialise jar state
  jars.forEach(jar => {
    jar.progress = 0;
    jar.opened = false;
    jar.angle = 0;
  });

  //update lid rotation
  function updateLid(jar) {
    jar.querySelector(".jar-lid").style.transform = `rotate(${jar.angle}deg)`;
  }

  //show message text for short time 
  function showMessage(text, duration=1500) {
    if (!gameOver) {
      message.textContent = text;
      message.style.display = "block";
      setTimeout(() => { message.style.display = "none"; }, duration);
    }
  }

  //random fail check
  function randomFail(chance) {
    return Math.random() < chance;
  }

  //apply slip effect to increase difficultness
  function applySlip(jar, slipPower) {
    slipCount++; // track slips
    jar.angle -= slipPower;
    if (jar.angle < 0) jar.angle = 0;
    jar.progress = Math.max(0, jar.progress - slipPower / 2);
    jar.querySelector(".progress-fill").style.width = jar.progress + "%";
    jar.querySelector(".jar-lid").style.transform = `rotate(${jar.angle}deg) scale(1.05)`;
    setTimeout(() => updateLid(jar), 150);
  }

  //check if all jars are opened
  function checkWin() {
    if ([...jars].every(j => j.opened)) {
      gameOver = true;
      endTime = Date.now();
      const timeTaken = Math.round((endTime - startTime) / 1000); // seconds
      //save results to the backend
      fetch("/save-result", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taskName: "jarSimulation",
        slipCount,
        failCount,
        jarsOpened,
        timeTaken
  })
})
.then(res => {
  if (!res.ok) {
     console.error("Failed to save result");
  } 
})
.catch(err => console.error("Error:", err));


    message.textContent = "All jars opened! Now imagine the frustration felt daily.";
    message.style.display = "block";
    message.style.opacity = "1";
    setTimeout(() => { window.location.href = "summary.html"; }, 5000);
    }
}

  // Drag Mouse logic
  let dragging = false;
  let currentJar = null;

  document.addEventListener("mousedown", e => {
    if (gameOver) return;
    // start timer on first interaction
    if (!startTime) startTime = Date.now(); 
    const jar = e.target.closest(".jar");
    if (jar && !jar.opened) {
      dragging = true;
      currentJar = jar;
    }
  });

  document.addEventListener("mouseup", () => {
    dragging = false;
    currentJar = null;
  });

  document.addEventListener("mousemove", e => {
    if (dragging && currentJar && !currentJar.opened && gripActive && !gameOver) {
      let diff = currentJar.classList.contains("easy") ? "easy" : currentJar.classList.contains("medium") ? "medium" : "hard";
      //diffcult settings for each jars progressively
      let progressRate = diff === "easy" ? 1.6 : diff === "medium" ? 1.2 : 0.8;
      let slipChance   = diff === "easy" ? 0.08 : diff === "medium" ? 0.12 : 0.15;
      let failChance   = diff === "easy" ? 0.06: diff === "medium" ? 0.1 : 0.12;


      //fail event
      if (randomFail(failChance)) {
        failCount++; // track fails
        showMessage("Weak grip! Your left hand failed.");
        applySlip(currentJar, 15);
        return;
      }

      //slip event
      if (randomFail(slipChance)) {
        showMessage("The lid slipped!");
        applySlip(currentJar, 10);
        return;
      }

      //progress jar opening
      currentJar.angle += 5;
      currentJar.progress += progressRate;
      if (currentJar.progress >= 100) {
        currentJar.progress = 100;
        currentJar.opened = true;
        jarsOpened++; // track jars opened
        currentJar.angle = 0;
        showMessage("Jar opened!", 1200);

        const lid = currentJar.querySelector(".jar-lid");
        lid.classList.add("opened");

        checkWin();
      }
      updateLid(currentJar);
      currentJar.querySelector(".progress-fill").style.width = currentJar.progress + "%";
    }
  });

  //grip control using spacebar to simulate only one hand can work
  document.addEventListener("keydown", e => {
    if (e.code === "Space") gripActive = true;
  });
  document.addEventListener("keyup", e => {
    if (e.code === "Space") gripActive = false;
  });

