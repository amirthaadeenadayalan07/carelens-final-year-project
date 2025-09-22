/**
 * @jest-environment jsdom
 */

describe("Pill Popping Game Logic", () => {
  // Mock DOM Elements 
  document.body.innerHTML = `
    <div class="pill"></div>
    <div class="pill"></div>
    <div id="progressBar"></div>
    <div id="status"></div>
  `;
  //group elements from DOM 
  const pills = Array.from(document.querySelectorAll(".pill"));
  const progressBar = document.getElementById("progressBar");
  const statusText = document.getElementById("status");
  // State variables
  let poppedCount = 0;
  let PILL_COUNT = pills.length;
  let isPainBreak = false;


  //=== Mock functions===

  //updates progress bar and status msg 
  function updateProgress() {
    const progress = (poppedCount / PILL_COUNT) * 100;
    progressBar.style.width = `${progress}%`;
    statusText.textContent = `Progress: ${poppedCount} / ${PILL_COUNT} pills popped`;
  }

  //simulate a pain break disabling all pills 
  function triggerPainBreak() {
    isPainBreak = true;
    pills.forEach(p => p.style.pointerEvents = 'none');
  }

  //mock finish task function 
  function finishTask() {

    // Mock fetch to avoid actual network call
    global.fetch = jest.fn(() => Promise.resolve({ ok: true }));
    return fetch("/save-result", {
      method: "POST",
      body: JSON.stringify({ taskName: "pillPopping" })
    });
  }


  // === Test Cases ===

  // Test 1: checking if the pill click works as expected 
  test("Clicking a pill increments clicks and updates progress", () => {
    pills[0].clicks = 0;
    pills[0].clickTarget = 1;

    // Simulate user click
    pills[0].clicks++;
    poppedCount++;
    updateProgress();

    //pill clicks and progress update regularly
    expect(pills[0].clicks).toBe(1);
    expect(progressBar.style.width).toBe("50%");
    expect(statusText.textContent).toBe("Progress: 1 / 2 pills popped");
  });

  //Test 2: checking pain break works as expected 
  test("Triggering a pain break sets correct state", () => {
    triggerPainBreak();
    expect(isPainBreak).toBe(true);
    expect(pills.every(p => p.style.pointerEvents === "none")).toBe(true);
  });

  // Test 3: check if fetch call with POST and correct URL 
  test("Finish task calls fetch API", async () => {
    await finishTask();
    expect(fetch).toHaveBeenCalledWith(
      "/save-result",
      expect.objectContaining({ method: "POST" })
    );
  });
});
