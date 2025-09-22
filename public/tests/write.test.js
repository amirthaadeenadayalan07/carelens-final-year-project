/**
 * @jest-environment jsdom
 */

describe('Parkinson’s Typing Simulation Logic Tests', () => {

  // Mock DOM elements
  document.body.innerHTML = `
    <div id="writingArea"></div>
    <div id="timer"></div>
    <div id="popup"></div>
  `;

  const writingArea = document.getElementById("writingArea");
  const timerDisplay = document.getElementById("timer");
  const popup = document.getElementById("popup");
  const taskSentence = "Living with Parkinson’s is undoubtedly challenging but I keep moving forward with hope and perseverance.";

  // Metrics tracker 
  let metrics = {
    typedChars: 0,
    missedKeystrokes: 0,
    backspaces: 0,
    freezeEvents: 0,
    timeTaken: 0
  };

  //ensure timers are cleaned after each test
  afterEach(() =>{
    jest.clearAllTimers();
  })

  // === Functions extracted for testing ===

  // normalise inputs by removing non-letter characters and convert to lowercase
  function normalizeText(text) {
    return text.replace(/[^a-zA-Z]/g, "").toLowerCase();
  }

  // to check if the user has typed correctly
  function checkCompletion() {
    const currentText = normalizeText(writingArea.textContent || "");
    const targetText = normalizeText(taskSentence);
    return currentText === targetText;
  }

  // similuate a Parkinson hand freeze moment
  function triggerFreeze(duration) {
    let frozen = true;
    metrics.freezeEvents++;
    let freezeTime = duration;

    const interval = setInterval(() => {
      freezeTime--;
      if (freezeTime <= 0) {
        clearInterval(interval);
        frozen = false;
      }
    }, 1000);

    return interval;
  }

  //increment the specified metric
  function incrementMetrics(type) {
    if (metrics[type] !== undefined) {
      metrics[type]++;
    }
  }

  // === Logic Tests ===

  // test 1: should remove punctuation,numbers and convert the letters to lowercase
  test('normalizeText removes non-letter characters and lowercases the letters', () => {
    expect(normalizeText("Hello, World!")).toBe("helloworld");
    expect(normalizeText("456ABC!")).toBe("abc");
    expect(normalizeText("Non-Punctuation")).toBe("nonpunctuation");
  });

  //test 2: check if the function correctly works when exact sentence is typed(after normalisation)
  test('checkCompletion returns true only when sentence matches', () => {
    writingArea.textContent = "Living with Parkinson’s is undoubtedly challenging but I keep moving forward with hope and perseverance.";
    expect(checkCompletion()).toBe(true);

    //partial sentence should not match
    writingArea.textContent = "Living with Parkinson's";
    expect(checkCompletion()).toBe(false);
  });

  // test 3: check if the freeze works correctly 
  test('triggerFreeze increments freezeEvents and unfreezes after duration', () => {
    jest.useFakeTimers();
    const interval = triggerFreeze(3); //freeze for 3 seconds (shorter than original game for testing)
    expect(metrics.freezeEvents).toBe(1);
    
    // fast-forward 3 seconds
    jest.advanceTimersByTime(3000);
    jest.runOnlyPendingTimers(); 
    clearInterval(interval);
    jest.useRealTimers();
  });

  // test 4: increment each type of metric and check for updated values
  test('incrementMetrics updates correct metric type', () => {
    
    incrementMetrics('typedChars');
    expect(metrics.typedChars).toBe(1);

    incrementMetrics('backspaces');
    expect(metrics.backspaces).toBe(1);

    incrementMetrics('missedKeystrokes');
    expect(metrics.missedKeystrokes).toBe(1);

    // counted 1 from freeze test + 1 here
    incrementMetrics('freezeEvents');
    expect(metrics.freezeEvents).toBe(2); 
  });

  // test 5: sentence typed without punctuation should pass to ensure small variations don't block completion (part of inclusivity) 
  test('checkCompletion works with normalized input ignoring punctuation', () => {
    writingArea.textContent = "Living with Parkinsons is undoubtedly challenging but I keep moving forward with hope and perseverance";
    expect(checkCompletion()).toBe(true);
  });

});
