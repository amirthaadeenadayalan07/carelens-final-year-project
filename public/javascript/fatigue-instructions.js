//DOM elements
document.addEventListener("DOMContentLoaded", () => {
  const mouseUser = document.getElementById("mouseUser");
  const keyboardUser = document.getElementById("keyboardUser");
  const modal = document.getElementById("userModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const startGameBtn = document.getElementById("startGameBtn");

  let selectedUserType = null;

  function openModal(userType) {
    selectedUserType = userType;
    modal.hidden = false;
    closeModalBtn.focus();

    // Set modal content based on user type
    if (userType === "mouse") {
      modalTitle.textContent = "Mouse User Selected";
      modalDesc.textContent = "Click and drag the jar lids in a circular motion to simulate twisting them open.";
    } else if (userType === "keyboard") {
      modalTitle.textContent = "Keyboard User Selected";
      modalDesc.textContent = "Hold the spacebar to activate grip";
    }
  }

  // Assign click and keyboard listeners
  mouseUser.addEventListener("click", () => openModal("mouse"));
  keyboardUser.addEventListener("click", () => openModal("keyboard"));

  [mouseUser, keyboardUser].forEach((btn, index) => {
    btn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault(); // Prevent scrolling
        openModal(index === 0 ? "mouse" : "keyboard");
      }
    });
  });

  // Close modal
  closeModalBtn.addEventListener("click", () => {
    modal.hidden = true;
    if (selectedUserType === "keyboard") {
      keyboardUser.focus();
    } else {
      mouseUser.focus();
    }
  });

  // Allow closing with Esc
  modal.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      modal.hidden = true;
      if (selectedUserType === "keyboard") {
        keyboardUser.focus();
      } else {
        mouseUser.focus();
      }
    }
  });

  // Start simulation
  startGameBtn.addEventListener("click", () => {
    if (!selectedUserType) {
      alert("Please select a user type before starting.");
      return;
    }

    // Redirect or show activity
    window.location.href = "fatigue.html";
  });
});