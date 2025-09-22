// --- route handlers ---

function loginRoute(user) {
  if (!user.name) return "login";       
  if (!user.profile) return "profile";      
  return "home";                          
}

function registerRoute(user) {
  if (!user.name || !user.email || !user.password) return "register";
  return "login"; 
}

function activitiesRoute(user) {
  if (!user.name) return "unauthorised";
  return ["Activity 1", "Activity 2", "Activity 3"];
}

function saveResultRoute(user) {
  if (!user.name) return "unauthorised";
  if (!user.taskName) return "error: task missing";
  return "result saved";
}

// --- Tests on the navigation handling logic ---
describe("Backend Navigation Simulation", () => {

  test("Navigate to login page if user not logged in", () => {
    const req = {};
    expect(loginRoute(req)).toBe("login");
  });

  test("Navigate to profile page if user has no profile", () => {
    const newUser = { name: "tom", profile: null };
    expect(loginRoute(newUser)).toBe("profile");
  });

  test("Navigate to home page if user has profile", () => {
    const existingUser = { name: "bob", profile: { caregiverType: "family" } };
    expect(loginRoute(existingUser)).toBe("home");
  });

  test("Redirect to login after successful registration", () => {
    const newSignUp = { name: "James", email: "j@test.com", password: "9876" };
    expect(registerRoute(newSignUp)).toBe("login");
  });

  test("Stay on register page if registration info incomplete", () => {
    const incomplete = { name: "james" }; // missing email and password to show incomplete
    expect(registerRoute(incomplete)).toBe("register");
  });

  test("Access activities route when logged in", () => {
    const loggedInUser = { name: "bob" };
    expect(activitiesRoute(loggedInUser)).toEqual(["Activity 1", "Activity 2", "Activity 3"]);
  });

  test("Unauthorised access to activities route if not logged in", () => {
    const guest = {};
    expect(activitiesRoute(guest)).toBe("unauthorised");
  });

  test("Save result successfully", () => {
    const activeUser = { name: "bob", taskName: "jarSimulation" };
    expect(saveResultRoute(activeUser)).toBe("result saved");
  });

  test("Fail to save result if task missing", () => {
    const activeUser = { name: "bob" };
    expect(saveResultRoute(activeUser)).toBe("error: task missing");
  });
});

