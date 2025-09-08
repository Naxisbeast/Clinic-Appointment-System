// script.js
// ✅ Handles form validation for login & registration

export function validateRegisterForm(form) {
  const name = form.querySelector("#name");
  const email = form.querySelector("#email");
  const role = form.querySelector("#role");
  const password = form.querySelector("#password");
  const confirm = form.querySelector("#confirm");

  if (!name.value.trim()) {
    alert("Full name is required.");
    return false;
  }

  if (!validateEmail(email.value)) {
    alert("Please enter a valid email address.");
    return false;
  }

  if (!role.value) {
    alert("Please select a role.");
    return false;
  }

  if (password.value.length < 6) {
    alert("Password must be at least 6 characters long.");
    return false;
  }

  if (password.value !== confirm.value) {
    alert("Passwords do not match.");
    return false;
  }

  return true;
}

export function validateLoginForm(form) {
  const email = form.querySelector("#email");
  const password = form.querySelector("#password");

  if (!validateEmail(email.value)) {
    alert("Please enter a valid email address.");
    return false;
  }

  if (password.value.length < 6) {
    alert("Password must be at least 6 characters long.");
    return false;
  }

  return true;
}

function validateEmail(email) {
  // Simple regex check
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}
