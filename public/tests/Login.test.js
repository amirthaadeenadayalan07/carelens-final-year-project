/**
 * @jest-environment jsdom
 */
describe('Login functionality logic', () => {
  let loginFormElement, messageContainer;

  //set the dom before each test
  beforeEach(() => {
    document.body.innerHTML = `
      <form id="loginForm">
        <input name="username" value="user1">
        <input name="password" value="pass1">
      </form>
      <div id="msg"></div>
    `;
    loginFormElement = document.getElementById('loginForm');
    messageContainer = document.getElementById('msg');
  });

  // Main login handler function (simplified)
  const loginHandler = async (formEl, msgEl, fetchFn) => {
    const formData = new URLSearchParams(new FormData(formEl));

    // clear previous messages and css classes
    msgEl.textContent = '';
    msgEl.className = '';

    try {
      // send POST request using the provided fetch function
      const response = await fetchFn('/login', { method: 'POST', body: formData });

      // extract server response text 
      const responseText = await response.text();

      //if the response is ok, check the returned page
      if (response.ok) {
        if (responseText === 'home') return 'home';
        if (responseText === 'profile') return 'profile';
        msgEl.textContent = responseText;
        msgEl.className = 'error';
        return null;
      } else {
        //handle non-ok responses 
        msgEl.textContent = responseText;
        msgEl.className = 'error';
        return null;
      }
    } catch (error) {
      //handle network or fetch errors 
      msgEl.textContent = 'Login failed. Please try again.';
      msgEl.className = 'error';
      return null;
    }
  };

  //Test: successful login redirects to home
  test('returns "home" when server responds with home', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () => 'home',
    });
    const result = await loginHandler(loginFormElement,messageContainer, mockFetch);
    expect(result).toBe('home');
  });

  //Test: successful login redirects to caregiver profile questionnaire page
  test('returns "profile" when server responds with profile', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () => 'profile',
    });
    const result = await loginHandler(loginFormElement, messageContainer, mockFetch);
    expect(result).toBe('profile');
  });

  // Test: network failure to show error message
  test('shows error when fetch fails', async () => {
    const mockFetch = jest.fn().mockRejectedValue(new Error('Network error'));
    const result = await loginHandler(loginFormElement, messageContainer, mockFetch);
    expect(result).toBeNull();
    expect(messageContainer.textContent).toBe('Login failed. Please try again.');
    expect(messageContainer.className).toBe('error');
  });
});