
// --- Simulation Activity Core Logic Functions ---
// Initialise grid
function initGrid(size, player, exit, rooms) {
  const grid = Array.from({ length: size }, () => Array(size).fill(null));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (Math.random() < 0.2 && !(x === player.x && y === player.y) && !(x === exit.x && y === exit.y)) {
        grid[y][x] = { type: "wall" };
      }
    }
  }
  grid[exit.y][exit.x] = exit;
  rooms.forEach(r => (grid[r.y][r.x] = r));
  return grid;
}

// Check if player can move
function canMove(grid, x, y) {
  return x >= 0 && y >= 0 && y < grid.length && x < grid[0].length && grid[y][x]?.type !== "wall";
}

// Check if player is near exit
function isNearExit(player, exit) {
  return Math.abs(player.x - exit.x) + Math.abs(player.y - exit.y) === 1;
}

// Wandering/confusion logic (10% chance to move to random room)
function wander(player, rooms) {
  const rand = Math.random();
  if (rand < 0.1 && rooms.length > 0) {
    const r = rooms[Math.floor(Math.random() * rooms.length)];
    player.x = r.x;
    player.y = r.y;
    return true;
  }
  return false; 
}

// --- Unit Tests ---
describe("Dementia Disorientation Logic", () => {
  const user = { x: 0, y: 0 };
  const exit = { x: 2, y: 2 };
  const rooms = [{ x: 1, y: 1 }, { x: 2, y: 0 }];

  test("Grid sets up correctly with exit and confusion rooms", () => {
    const grid = initGrid(3, user, exit, rooms);
    expect(grid[exit.y][exit.x]).toEqual(exit);
    expect(grid[1][1]).toEqual(rooms[0]);
    expect(grid[0][0]).not.toBe("type", "wall");
  });

  test("User cannot walk through outside the maze boundaries", () => {
    const grid = [
      [{}, {}, {}],
      [{}, { type: "wall" }, {}],
      [{}, {}, {}],
    ];
    expect(canMove(grid, 1, 1)).toBe(false); // wall
    expect(canMove(grid, -1, 0)).toBe(false); // outside
    expect(canMove(grid, 0, 0)).toBe(true); // valid
  });

  test("person detected when standing on the exit door cell", () => {
    const nearExit = { x: 1, y: 2 };
    const farExit = { x: 0, y: 0 };
    expect(isNearExit(nearExit, exit)).toBe(true);
    expect(isNearExit(farExit, exit)).toBe(false);
  });

  test("Wandering logic moves users randomly 10% of the time", () => {
    let wanderCount = 0;
    const startPos = { x: 0, y: 0 };
    for (let i = 0; i < 1000; i++) {
      const pos = { ...startPos };
      if (wander(pos, rooms)) wanderCount++;
    }
    // Approximately 10% of the trials should trigger wandering
    expect(wanderCount).toBeGreaterThan(50);
    expect(wanderCount).toBeLessThan(200);
  });
});
