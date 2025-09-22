/**
 * @jest-environment jsdom
 */

describe("Blind Child Simulation Task Logic Tests", () => {
  let phase, posX, posY, progress, bumpCount, crossingAllowed, crossingSuccess;

  // ---main logic extracted into test file ---
  function startGame() {
    phase = 1;
    posX = 230;
    posY = 230;
    progress = 0;
    bumpCount = 0;
    crossingAllowed = false;
    crossingSuccess = false;
  }

  function movePlayer(dx, dy) {
    posX += dx;
    posY += dy;
    progress += Math.floor((Math.abs(dx) + Math.abs(dy)) / 5);
  }

  function bumpPenalty() {
    bumpCount++;
    progress = Math.max(0, progress - 8);
  }

  function pressSpace() {
    if (crossingAllowed) {
      crossingSuccess = true;
      return true;
    }
    return false;
  }

  // --- Reset state before each test ---
  beforeEach(() => {
    startGame();
  });

  // --- Tests ---

  //Test 1: check if startGame works as expected 
  test("check if startGame sets initial values", () => {
    expect(phase).toBe(1);
    expect(posX).toBe(230);
    expect(posY).toBe(230);
    expect(progress).toBe(0);
    expect(bumpCount).toBe(0);
  });

  //Test 2: check if it can update the position and progress of users correctly 
  test("check if movePlayer updates position and progress", () => {
    movePlayer(10, 15);
    expect(posX).toBe(240);
    expect(posY).toBe(245);
    expect(progress).toBe(5);
  });

  //Test 3: check if the bumpPenalty works as expected 
  test("check if bumpPenalty increases bumpCount and reduces progress", () => {
    progress = 20;
    bumpPenalty();
    expect(bumpCount).toBe(1);
    expect(progress).toBe(12);
  });

  //check if space bar pressing works on the task as expected
  test("check if pressSpace works correctly", () => {
    crossingAllowed = true;
    expect(pressSpace()).toBe(true);
    expect(crossingSuccess).toBe(true);

    crossingAllowed = false;
    expect(pressSpace()).toBe(false);
  });
});

