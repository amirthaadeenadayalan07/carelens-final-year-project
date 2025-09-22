document.addEventListener('DOMContentLoaded', () => {
  //get the login form element
  const form = document.getElementById('loginForm');
  //get the element for showing status messages
  const msg = document.getElementById('msg');

  //attach submit event handler to the form
  form.onsubmit = async (e) => {
    //stop default form submission
    e.preventDefault();
    msg.textContent = '';
    msg.className = '';

    //collect form data and encode as URL parameters 
    const data = new URLSearchParams(new FormData(form));

    try {
      //send post request 
      const res = await fetch('/login', {
        method: 'POST',
        body: data,
      });

      const text = await res.text();

      if (res.ok) {
        //redirect based on server response 
        if (text === 'home') {
          //redirect to home page 
          window.location.href = '/home.html';
        } else if (text === 'profile') {
          //redirect to profile page 
          window.location.href = '/profile.html';
        } else {
          //displays error
          msg.textContent = text;
          msg.className = 'error';
        }
      } else {
        msg.textContent = text;
        msg.className = 'error';
      }
    } catch (error) {
      //handle network errors or unexpected issues
      msg.textContent = 'Login failed. Please try again.';
      msg.className = 'error';
      console.error('Login error:', error);
    }
  };
});