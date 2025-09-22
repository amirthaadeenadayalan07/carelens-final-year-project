
//Number of buttons on the shirt 
const buttonCount = 8;
//misalignment mapping 
const misMap = {1:1, 2:3, 3:4, 4:null, 5:5, 6:6, 7:null, 8:8}; 
//button 5 loose tracking
let loosened = false;
//track repeated attempts for certain buttons 
let attempts = {}; 

// metrics tracking which check drags and snaps and time taken 
let metrics = {
  drags: 0,
  snaps: 0,
  timeTaken: 0
};

//DOM references 
const buttonsDiv = document.getElementById("buttons");
const shirt = document.getElementById("shirt");
const msgEl = document.getElementById("message");

// create buttons
for (let i=1;i<=buttonCount;i++){
  let b = document.createElement("div");
  b.className = "button";
  b.draggable = true;
  b.id = "btn"+i;
  b.dataset.index = i;
  b.textContent = i;

  //make buttons focusable and screen reader friendly
  b.setAttribute("role", "button");
  b.setAttribute("tabindex", "0");
  b.setAttribute("aria-label", "Shirt button number " + i);

  buttonsDiv.appendChild(b);
}

// create holes
for (let i=1;i<=buttonCount;i++){
  let h = document.createElement("div");
  h.className = "hole";
  h.id = "hole"+i;
  h.textContent = i;

  //make holes as drop areas with keyboard support 
  h.setAttribute("role", "button");
  h.setAttribute("tabindex", "0");
  h.setAttribute("aria-label","Shirt hole number " + i);

  shirt.appendChild(h);
}

// drag  and drop mouse logic
document.querySelectorAll(".button").forEach(btn=>{
  btn.addEventListener("dragstart", e=>{
    e.dataTransfer.setData("text/plain", btn.id);
    metrics.drags++; // count every drag
  });
});

document.querySelectorAll(".hole").forEach(hole=>{
  hole.addEventListener("dragover", e=>e.preventDefault());
  hole.addEventListener("drop", e=>{
    e.preventDefault();
    let btnId = e.dataTransfer.getData("text/plain");
    let btn = document.getElementById(btnId);
    let idx = parseInt(btn.dataset.index);
    let forcedTarget = misMap[idx];

    if (forcedTarget === null) {
      // snap back
      btn.classList.add("shake");
      setTimeout(()=>btn.classList.remove("shake"),400);
      showMessage(idx, "Even when the button looks aligned, it slips away, simulating disorientation.");
      cursorFrustration();
      metrics.snaps++; 
      return;
    }

    let targetHole = document.getElementById("hole"+forcedTarget);

    // misalignment highlight
    if (forcedTarget !== idx) {
      targetHole.classList.add("misaligned");
    } else {
      targetHole.classList.add("placed");
    }

    targetHole.textContent = idx;
    btn.style.visibility = "hidden";

    // explanations about the actions for different buttons 
    if (idx==2) showMessage(idx,"Skipped hole: Button 2 goes into hole 3 shows sequencing error.");
    if (idx==3) showMessage(idx,"Misjudgment: Button 3 slips into hole 4 instead.");
    
    if (idx==5 && !loosened) {
      setTimeout(()=>{
        targetHole.classList.remove("placed");
        targetHole.textContent = "5";
        btn.style.visibility="visible"; // reappear
        btn.classList.add("shake");
        setTimeout(()=>btn.classList.remove("shake"),400);
        showMessage(idx,"Even after fastening, button 5 comes undone showing the signs of forgetting or weak fastening.");
        metrics.snaps++;
      },3000);
      loosened = true;
    }

    if (idx==7){
      attempts[idx] = (attempts[idx]||0)+1;
      if (attempts[idx]==1){
        targetHole.classList.remove("placed");
        targetHole.textContent="7";
        btn.style.visibility="visible";
        btn.classList.add("shake");
        setTimeout(()=>btn.classList.remove("shake"),400);
        showMessage(idx,"Needs repeated tries to simulate slowed processing & motor difficulty.");
        cursorFrustration();
        metrics.snaps++; 
      } else {
        targetHole.classList.add("placed");
        targetHole.textContent="7";
        btn.style.visibility="hidden";
      }
    }
  });
});

function showMessage(idx,text){
  msgEl.textContent = "Button "+idx+": "+text;
}

//focus outlines for low-vision users (accessibility feature)
document.querySelectorAll(".button, .hole").forEach(el =>{
    el.addEventListener("focus", () => el.classList.add("focused"));
    el.addEventListener("blur", () => el.classList.remove("focused"));
})


// timer
let time = 45;
let timerEl = document.getElementById("timer");
let countdown = setInterval(()=>{
  time--;
  timerEl.textContent = "Time left: "+time+"s";
  if (time<=0){
    clearInterval(countdown);
    metrics.timeTaken = 45; // fixed task time
    msgEl.textContent = "Time is up. Despite many tries, the shirt looks misaligned, showing how dementia causes disorientation, errors, and frustration.";

    //sending the results to the backend
    fetch("/save-result", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taskName: "dementia_buttoning",
        drags: metrics.drags,
        snaps: metrics.snaps,
        timeTaken: metrics.timeTaken
      })
    }).then(() => {
      window.location.href = "/summary.html";
    });
  }
},1000);


//keyboard accessibility
document.querySelectorAll(".button").forEach(btn => {
    btn.addEventListener("keydown", (e) =>{
        if(e.key === "Enter" || e.key === " "){
            e.preventDefault();
            showMessage(btn.dataset.index, "Button " + btn.dataset.index + " activated via keyboard ");
            btn.classList.add("focused");
            setTimeout(()=>btn.classList.remove("focused"), 500);
        }
    });
});

