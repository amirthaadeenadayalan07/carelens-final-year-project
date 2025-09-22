//Get DOM elements 
const maze = document.getElementById("maze");
const statusEl = document.getElementById("status");

//Maze Setup
const size = 10;
let grid = [];

//player and exit door setup 
let player = { x: 0, y: 0, img: "/assets/old-person.png", alt: "Player" };
let exit = { x: 9, y: 9, img: "/assets/door.png", alt: "Exit Door" };

//room images to represent rooms 
const rooms = [
  { x: 2, y: 2, img: "/assets/sofa.png", alt: "Living Room Sofa" },
  { x: 7, y: 1, img: "/assets/kitchen.png", alt: "Kitchen" },
  { x: 1, y: 7, img: "/assets/bedroom.png", alt: "Bedroom" },
  { x: 8, y: 6, img: "/assets/shower.png", alt: "Bathroom" }
];

//Question mark image to represent confusion
const questionMark = { img: "/assets/question_mark.png", alt: "Confusion" };

//game variables 
let exitConfusions = 0;
const maxExitConfusions = 3;
let bubbleEl = null;
let bubbleTimeout = null;
let gameOver = false;
let wanderEvents = 0;
let startTime = Date.now();

//initialise the grid 
function initGrid() {
  grid = Array.from({ length: size }, () => Array(size).fill(null));

  //random  walls 
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (Math.random() < 0.2 && !(x === 0 && y === 0) && !(x === exit.x && y === exit.y)) {
        grid[y][x] = { type: "wall" };
      }
    }
  }

  //place exit and rooms 
  grid[exit.y][exit.x] = exit;
  rooms.forEach(r => grid[r.y][r.x] = r);
}

//draw the maze 
function drawMaze() {
  maze.innerHTML = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      
      //player image
      if (x === player.x && y === player.y) {
        const img = document.createElement("img");
        img.src = player.img;
        img.alt = player.alt;
        cell.appendChild(img);
      } else if (grid[y][x]) { //walls or rooms 
        if (grid[y][x].type === "wall") {
          cell.classList.add("wall");
        } else {
          const img = document.createElement("img");
          img.src = grid[y][x].img;
          img.alt = grid[y][x].alt || "";
          cell.appendChild(img);
        }
      }

      maze.appendChild(cell);
    }
  }
}

//check if player is near the exit 
function isNearExit() {
  return Math.abs(player.x - exit.x) + Math.abs(player.y - exit.y) === 1;
}

//show modal popup 
function showModal(msg) {
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.setAttribute("role","dialog");
  modal.setAttribute("aria-model","true");

  modal.innerHTML = `
    <div class="modal-content">
      <p>${msg}</p>
      <button id="modal-ok">OK</button>
    </div>`;
  document.body.appendChild(modal);
  const okButton = modal.querySelector("#modal-ok");
  okButton.focus();

  //Trap focus inside modal 
  modal.addEventListener("keydown", (e) => {
    if(e.key === "Tab"){
        e.preventDefault();
        okButton.focus();
    }
    if(e.key === "Enter" || e.key === " "){
        okButton.click();
    }
  });

  okButton.onclick = () => modal.remove();
}

//show bubble message above player 
function showBubble(msg) {
  if (bubbleEl) bubbleEl.remove();
  bubbleEl = document.createElement("div");
  bubbleEl.className = "bubble";
  bubbleEl.textContent = msg;
  maze.appendChild(bubbleEl);
  const playerCell = maze.children[player.y * size + player.x];
  const rect = playerCell.getBoundingClientRect();
  const mazeRect = maze.getBoundingClientRect();
  bubbleEl.style.left = (rect.left - mazeRect.left + 10) + "px";
  bubbleEl.style.top = (rect.top - mazeRect.top - 30) + "px";
}

//clear bubble message
function clearBubble() {
  if (bubbleEl) { bubbleEl.remove(); bubbleEl = null; }
}

//save metrics to backend
async function saveMetrics() {
  const timeTaken = Math.round((Date.now() - startTime) / 1000);
  const metrics = { taskName: "dementia_disorientation", timeTaken, exitConfusions, wanderEvents };

  try {
    await fetch("/save-result", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(metrics)
    });
    window.location.href = "summary.html";
  } catch (err) {
    console.error("Error saving metrics:", err);
    window.location.href = "summary.html";
  }
}

//handle keyboard input and WASD keys (accessibility feature)
document.addEventListener("keydown", e => {
  if (gameOver) return;

  let dx = 0, dy = 0;
  switch(e.key){
    case "ArrowUp": case "w": case "W": dy = -1; break;
    case "ArrowDown": case "s": case "S": dy = 1; break;
    case "ArrowLeft": case "a": case "A": dx = -1; break;
    case "ArrowRight": case "d": case "D": dx = 1; break;
  }

  const newX = player.x + dx, newY = player.y + dy;
  if (newX < 0 || newX >= size || newY < 0 || newY >= size) return;
  if (grid[newY][newX]?.type === "wall") return;

  player.x = newX;
  player.y = newY;

  // Chance to wander into a random room to show dementia 
  if (Math.random() < 0.1 && !gameOver) {
    const r = rooms[Math.floor(Math.random() * rooms.length)];
    player.x = r.x; player.y = r.y;
    wanderEvents++;
    showModal(" The person got distracted and wandered into another room.");
  }

  // Exit confusion logic 
  if (isNearExit() && exitConfusions < maxExitConfusions) {
    showBubble(["Why am I here?","Did I come for something", "Maybe I should go back..."][Math.floor(Math.random()*3)]);
    exitConfusions++;
    bubbleTimeout = setTimeout(() => {
      clearBubble();
      grid[exit.y][exit.x] = questionMark;
      const r = rooms[Math.floor(Math.random() * rooms.length)];
      player.x = r.x; player.y = r.y;
      showModal("The person forgot why they came to the door and turned away.");
      drawMaze();
    }, 4000);
    drawMaze();
    return;
  }

  // Win condition
  if (player.x === exit.x && player.y === exit.y && exitConfusions >= maxExitConfusions) {
    gameOver = true;
    showModal("You finally found the exit. Sometimes it takes a few tries.");
    setTimeout(saveMetrics, 1200);
  }

  drawMaze();
});

// Shift walls every 8s randomly 
setInterval(() => {
  if (gameOver) return;
  initGrid();
  drawMaze();
  statusEl.textContent = "The house layout seems confusing... walls shifted!";
  statusEl.style.visibility = "visible";
  setTimeout(() => { statusEl.style.visibility = "hidden"; }, 2000);
}, 8000);

//initialise maze on page load
initGrid();
drawMaze();
