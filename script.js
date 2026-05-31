// ─── CONFIGURATION ─────────────────────────────────────────────────────────
// Paste your Google Apps Script Web App URL here after deploying
const SHEET_URL = "https://script.google.com/macros/s/AKfycbxW5tEAHGjIVU7i00MNmFgjMxgFe4KtSdH2TnlrBbaLqO6x2ylSl2ue9ewxmCuQLeSR/exec";

// ─── MOBILE MENU ───────────────────────────────────────────────────────────
const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");

if (menuBtn && navMenu) {
  menuBtn.addEventListener("click", () => {
    navMenu.classList.toggle("show");
  });

  document.querySelectorAll(".nav a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("show");
    });
  });
}

// ─── TOAST MESSAGE ─────────────────────────────────────────────────────────
function showToast(message, type = "success") {
  let toast = document.getElementById("toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.className = `toast show ${type}`;

  setTimeout(() => {
    toast.className = "toast";
  }, 4000);
}

// ─── LOADING STATE ─────────────────────────────────────────────────────────
function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);

  if (!btn) return;

  if (loading) {
    btn.classList.add("loading");
    btn.disabled = true;
    btn.dataset.originalText = btn.textContent;
    btn.textContent = "Submitting...";
  } else {
    btn.classList.remove("loading");
    btn.disabled = false;
    btn.textContent = btn.dataset.originalText || "Request Callback";
  }
}

// ─── ERROR HANDLING ────────────────────────────────────────────────────────
function showError(input, message) {
  const formGroup = input.parentElement;
  const error = formGroup.querySelector(".error");

  if (error) {
    error.textContent = message;
  }

  input.style.borderColor = "#ff6b6b";
}

function clearError(input) {
  const formGroup = input.parentElement;
  const error = formGroup.querySelector(".error");

  if (error) {
    error.textContent = "";
  }

  input.style.borderColor = "rgba(255, 255, 255, 0.16)";
}

// ─── VALIDATION ────────────────────────────────────────────────────────────
function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
}

function isValidPhone(phone) {
  const phonePattern = /^[6-9]\d{9}$/;
  return phonePattern.test(phone);
}

// ─── SEND DATA TO GOOGLE SHEET ─────────────────────────────────────────────
async function sendToSheet(payload) {
  if (!SHEET_URL) {
    throw new Error("Google Apps Script Web App URL is missing.");
  }

  const params = new URLSearchParams({
    ...payload,
    source: window.location.href
  });

  await fetch(SHEET_URL, {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: params.toString()
  });
}

// ─── LEAD FORM SUBMIT ──────────────────────────────────────────────────────
const leadForm = document.getElementById("leadForm");
const successMessage = document.getElementById("successMessage");

if (leadForm) {
  leadForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("name");
    const phone = document.getElementById("phone");
    const email = document.getElementById("email");
    const service = document.getElementById("service");

    let isValid = true;

    // Name validation
    if (!name.value.trim() || name.value.trim().length < 3) {
      showError(name, "Please enter a valid name.");
      isValid = false;
    } else {
      clearError(name);
    }

    // Phone validation
    if (!isValidPhone(phone.value.trim())) {
      showError(phone, "Please enter a valid 10-digit Indian phone number.");
      isValid = false;
    } else {
      clearError(phone);
    }

    // Email validation
    if (!isValidEmail(email.value.trim())) {
      showError(email, "Please enter a valid email address.");
      isValid = false;
    } else {
      clearError(email);
    }

    // Service validation
    if (!service.value) {
      showError(service, "Please select a service.");
      isValid = false;
    } else {
      clearError(service);
    }

    if (!isValid) {
      showToast("Please fix the errors in the form.", "error");
      return;
    }

    setLoading("leadSubmitBtn", true);

    try {
      await sendToSheet({
        formType: "Landing Page Lead",
        name: name.value.trim(),
        phone: phone.value.trim(),
        email: email.value.trim(),
        service: service.value,
        timestamp: new Date().toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata"
        })
      });

      leadForm.reset();

      if (successMessage) {
        successMessage.classList.add("show");

        setTimeout(() => {
          successMessage.classList.remove("show");
        }, 5000);
      }

      showToast("✅ Thank you! Your request has been submitted.", "success");

    } catch (error) {
      console.error("Form submission error:", error);
      showToast("Something went wrong. Please try again.", "error");
    } finally {
      setLoading("leadSubmitBtn", false);
    }
  });
}