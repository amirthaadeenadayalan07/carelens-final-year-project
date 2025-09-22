
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('profileForm');
  const formSteps = document.querySelectorAll('.form-step');
  const steps = document.querySelectorAll('.step');
  const stepStatus = document.getElementById('stepStatus');
  const msg = document.getElementById('msg');
  const errorMsg = document.getElementById('errorMsg');


  let currentStep = 0;

  function updateFormSteps() {
    formSteps.forEach((step, index) => {
      step.classList.toggle('active', index === currentStep);
      if (index === currentStep){
        //move focus to the legend of the step
        const legend = step.querySelector('legend');
        if (legend) legend.focus();
      }
    });
    steps.forEach((step, index) => {
      step.classList.toggle('active', index <= currentStep);

      //mark only the current one
      if(index === currentStep){
        step.setAttribute('aria-current','step');
      } else{
        step.removeAttribute('aria-current');
      }
    });

    //announce step for screen readers 
    stepStatus.textContent = `Step ${currentStep + 1} of ${formSteps.length}`;
  }

  //go forward via keyboard 
  function goNext(){
    if(currentStep < formSteps.length -1){
      currentStep++;
      updateFormSteps();
    }
  }

  //Go Back via keyboard
  function goPrev(){
    if(currentStep > 0){
      currentStep--;
      updateFormSteps();
    }
  }

  // attach events to the prev buttons
  document.querySelectorAll('.next').forEach(btn => {
    btn.addEventListener('click', goNext);
  });

  document.querySelectorAll('.prev').forEach(btn => {
    btn.addEventListener('click', goPrev);
  });


  //handle form submit 
  form.onsubmit = async (e) => {
    e.preventDefault();
    msg.textContent = '';
    errorMsg.textContent = '';

    const formData = new FormData(form);
    const careTypes = formData.getAll('careTypes');

    const profile = {
      caregiverType: formData.get('caregiverType'),
      years: formData.get('years'),
      careTypes: careTypes
    };

    try {
      const res = await fetch('/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });

      if (res.ok) {
        msg.textContent = 'Success: Profile saved! Redirecting to home...';
        setTimeout(() => window.location.href = '/home.html', 1500);
      } else {
        errorMsg.textContent = await res.text();
        errorMsg.focus();
      }
    } catch (error) {
      errorMsg.textContent = 'Error: An error occurred while saving the profile.';
      errorMsg.focus();
      console.error('Profile submission error:', error);
    }
  };

  //initialise
  updateFormSteps();
});
