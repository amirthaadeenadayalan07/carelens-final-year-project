// Auto running carousel slides
const track = document.querySelector('.carousel-track');
const slides = document.querySelectorAll('.carousel-track img');
// track the current slide index
let index = 0;

//function to move to the next slide automaticallt 
function moveCarousel() {
  //loop back to the first slide after the last slide
  index = (index + 1) % slides.length;
  //shift carousel
  track.style.transform = `translateX(-${index * 100}%)`;
}

//Automatically move the slide every 5 seconds
setInterval(moveCarousel, 5000);

// Registration form submission logic
const form = document.getElementById('registerForm');
const msg = document.getElementById('msg');

//Handle form submission with async fetch
form.onsubmit = async (e) => {
  e.preventDefault();
  msg.textContent = '';
  msg.className = '';

  //collect form data
  const data = new URLSearchParams(new FormData(form));

  try {
    //send data to the server 
    const res = await fetch('/register', {
      method: 'POST',
      body: data,
    });

    const text = await res.text();

    if (res.ok) {
      // show success message
      msg.textContent = text;
      msg.className = 'success';
      setTimeout(() => {
        //redirect to login in after 2 seconds to show registration is successful
        window.location.href = '/login.html';
      }, 2000);
    } else {
      //Show Error message from server
      msg.textContent = text;
      msg.className = 'error';
    }
  } catch (error) {
    //handle network or server error
    msg.textContent = 'Something went wrong. Please try again.';
    msg.className = 'error';
    console.error('Registration error:', error);
  }
};

//password help logic handling
const password = document.getElementById('password');
const passwordHelp = document.getElementById('passwordHelp');

// Show hint when password field is focused
password.addEventListener('focus', () => {
  passwordHelp.style.display = 'block';
});

// Hide hint when password field is not focused.
password.addEventListener('blur', () => {
  passwordHelp.style.display = 'none';
});