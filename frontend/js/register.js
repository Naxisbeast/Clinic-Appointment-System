// register.js
import { validateRegisterForm } from "./script.js";
import { apiRequest } from "./api.js";

// ✅ Toggle password visibility
document.querySelectorAll('.toggle-password').forEach(btn => {
  btn.addEventListener('click', function () {
    const input = this.previousElementSibling;
    if (input.type === "password") {
      input.type = "text";
      this.textContent = "Hide";
    } else {
      input.type = "password";
      this.textContent = "Show";
    }
  });
});

const form = document.querySelector("form");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!validateRegisterForm(form)) return;

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const role = document.getElementById("role").value;
  const password = document.getElementById("password").value.trim();
  const confirm = document.getElementById("confirm").value.trim();

  try {
    await apiRequest("/api/auth/register/", "POST", {
      name,
      email,
      role,
      password,
      password_confirmation: confirm,
    });

    alert("✅ Registration successful! Please log in.");
    window.location.href = "login.html";
  } catch (err) {
    alert("❌ Registration failed: " + err.message);
  }
});
