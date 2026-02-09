// ============================================================
// Trusted Opportunities Hackathon - Main JavaScript
// This file keeps the logic small and heavily commented so that
// beginners can follow how each feature works.
// ============================================================

// Wait until the HTML is fully loaded before running any code.
document.addEventListener("DOMContentLoaded", function () {
  setupSmoothScroll();
  setupRevealOnScroll();
  setupValidationDemo();
  setupAiModal();
  setupStatsCounter();
  setupThemeToggle();
});

// ------------------------------------------------------------
// Smooth scrolling for navigation links and hero buttons
// ------------------------------------------------------------

/**
 * Adds smooth scrolling behavior when clicking on:
 * - any <a> link whose href starts with "#"
 * - any element with the attribute data-scroll-target="#section-id"
 */
function setupSmoothScroll() {
  // Handle standard navigation links with hashes.
  const hashLinks = document.querySelectorAll('a[href^="#"]');

  hashLinks.forEach((link) => {
    link.addEventListener("click", function (event) {
      const targetId = this.getAttribute("href");

      // Ignore links that are just "#"
      if (!targetId || targetId === "#") return;

      const section = document.querySelector(targetId);
      if (!section) return; // If the section does not exist, do nothing.

      event.preventDefault();
      section.scrollIntoView({ behavior: "smooth" });
    });
  });

  // Handle custom buttons that declare a data-scroll-target.
  const scrollButtons = document.querySelectorAll("[data-scroll-target]");

  scrollButtons.forEach((button) => {
    button.addEventListener("click", function () {
      const targetId = this.getAttribute("data-scroll-target");
      if (!targetId) return;

      const section = document.querySelector(targetId);
      if (!section) return;

      section.scrollIntoView({ behavior: "smooth" });
    });
  });
}

// ------------------------------------------------------------
// Simple reveal-on-scroll animation
// ------------------------------------------------------------

/**
 * When elements with the class "reveal" enter the viewport,
 * this function adds the class "is-visible" so CSS can fade and
 * slide them into place.
 */
function setupRevealOnScroll() {
  const revealElements = document.querySelectorAll(".reveal");
  if (!revealElements.length) return;

  // Use IntersectionObserver if the browser supports it.
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    // Fallback: just make everything visible immediately.
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }
}

// ------------------------------------------------------------
// Real-time Validation Demo
// ------------------------------------------------------------

// Small in-browser "dataset" of trusted employers and IDs.
// In a real application, this would live on a server or in a database.
const TRUSTED_EMPLOYERS = ["BrightFuture Labs", "BrightFuture Labs", "TrustHire Inc.", "CampusConnect Co."];
const TRUSTED_JOB_IDS = ["JOB-2026-TRUST", "JOB-123", "OPP-777-VERIFIED"];

/**
 * Wires up the demo validation form.
 * On submit:
 *  - prevent the page from reloading,
 *  - compare the input to our demo lists,
 *  - show a styled success or warning message.
 */
function setupValidationDemo() {
  const form = document.getElementById("validation-form");
  const input = document.getElementById("inputValue");
  const resultBox = document.getElementById("validation-result");

  if (!form || !input || !resultBox) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault(); // Stop the default form submit.

    const rawValue = input.value.trim();
    if (!rawValue) {
      showResultMessage(
        resultBox,
        "Please type an employer name or job ID to run the demo check.",
        "warning"
      );
      return;
    }

    // Check if the value is in one of our trusted lists.
    const isTrusted =
      TRUSTED_EMPLOYERS.some((name) => name.toLowerCase() === rawValue.toLowerCase()) ||
      TRUSTED_JOB_IDS.some((id) => id.toLowerCase() === rawValue.toLowerCase());

    if (isTrusted) {
      showResultMessage(
        resultBox,
        "Genuine opportunity detected in this demo list. In a real system, this would be backed by verification data.",
        "success"
      );
    } else {
      showResultMessage(
        resultBox,
        "Potential fraud or unknown listing. In a live platform, this would trigger deeper checks and possibly a warning banner.",
        "warning"
      );
    }
  });
}

/**
 * Updates the validation result box with a message and style.
 * @param {HTMLElement} container - element that holds the message
 * @param {string} message - text to display
 * @param {"success"|"warning"} type - style variant
 */
function showResultMessage(container, message, type) {
  container.textContent = ""; // Clear any previous content.

  // Remove any previous classes.
  container.classList.remove("validation-result--success", "validation-result--warning");

  const p = document.createElement("p");
  p.textContent = message;
  container.appendChild(p);

  if (type === "success") {
    container.classList.add("validation-result--success");
  } else {
    container.classList.add("validation-result--warning");
  }
}

// ------------------------------------------------------------
// Modal popup explaining AI fraud detection (optional enhancement)
// ------------------------------------------------------------

/**
 * Simple modal system:
 *  - clicking a button with data-open-ai-modal opens the modal
 *  - clicking the background or the close button closes it
 */
function setupAiModal() {
  const modal = document.getElementById("ai-modal");
  const openButtons = document.querySelectorAll("[data-open-ai-modal]");
  const closeElements = modal ? modal.querySelectorAll("[data-close-modal]") : [];

  if (!modal || !openButtons.length) return;

  function openModal() {
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  openButtons.forEach((button) => button.addEventListener("click", openModal));

  closeElements.forEach((el) => el.addEventListener("click", closeModal));

  // Optional: close on Escape key.
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });
}

// ------------------------------------------------------------
// Animated statistics strip (optional enhancement)
// ------------------------------------------------------------

/**
 * Counts numbers up from 0 to a target value when the stats strip
 * enters the viewport.
 */
function setupStatsCounter() {
  const statNumbers = document.querySelectorAll(".stat-number");
  if (!statNumbers.length) return;

  let hasStarted = false;

  function startCounting() {
    if (hasStarted) return;
    hasStarted = true;

    statNumbers.forEach((el) => {
      const target = Number(el.getAttribute("data-target")) || 0;
      animateCount(el, target, 1200);
    });
  }

  if ("IntersectionObserver" in window) {
    const statsSection = document.querySelector(".stats-strip");
    if (!statsSection) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startCounting();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(statsSection);
  } else {
    // Fallback: start immediately on older browsers.
    startCounting();
  }
}

/**
 * Animates a number from 0 to target over the given duration.
 */
function animateCount(element, target, duration) {
  const start = performance.now();

  function frame(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const currentValue = Math.floor(progress * target);
    element.textContent = currentValue.toString();

    if (progress < 1) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}

// ------------------------------------------------------------
// Light / Dark theme toggle (optional enhancement)
// ------------------------------------------------------------

/**
 * Toggles a "dark-mode" class on the <body> element.
 * The CSS file defines how colors change between modes.
 */
function setupThemeToggle() {
  const toggleButton = document.getElementById("theme-toggle");
  if (!toggleButton) return;

  toggleButton.addEventListener("click", function () {
    const isDark = document.body.classList.toggle("dark-mode");
    toggleButton.textContent = isDark ? "Light theme" : "Toggle theme";
  });
}

/*
  script.js
  ---------
  This file adds life to the page using plain JavaScript.
  The code is written in small, well-commented functions
  so that beginners can easily understand what is happening.
*/

// =============== SMOOTH SCROLL HANDLER ===============

/**
 * When a button or link has the attribute data-scroll-target,
 * this function scrolls smoothly to the element with that id.
 */
function setupSmoothScrollButtons() {
  const scrollButtons = document.querySelectorAll("[data-scroll-target]");

  scrollButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetSelector = btn.getAttribute("data-scroll-target");
      const targetElement = document.querySelector(targetSelector);

      if (targetElement) {
        targetElement.scrollIntoView({ behavior: "smooth" });
      }
    });
  });
}

// =============== SIMPLE REVEAL ON SCROLL ===============

/**
 * This uses the Intersection Observer API to add a "visible" class
 * when a .reveal element enters the viewport.
 *
 * If this looks advanced, don't worry:
 * - observer.observe(element) tells the browser to "watch" it
 * - the callback adds .visible when at least 20% of the element is visible
 */
function setupScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal");

  // If the browser does not support IntersectionObserver, simply make all visible
  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target); // We do this once per element
        }
      });
    },
    { threshold: 0.2 }
  );

  revealElements.forEach((el) => observer.observe(el));
}

// =============== REAL-TIME VALIDATION DEMO ===============

// Example "trusted" data. In a real system, this would come from a database or AI model.
const TRUSTED_EMPLOYERS = [
  "BrightFuture Labs",
  "SafeHire Solutions",
  "CampusGuard Careers",
  "Verified Talent Hub",
];

const TRUSTED_IDS = ["JOB-2026-TRUST", "INT-SECURE-01", "ROLE-VERIFIED-99"];

/**
 * Checks how "safe" a value looks using simple, beginner-friendly rules.
 * This is NOT real security, just a fun demo for the hackathon.
 */
function evaluateTrust(inputValue) {
  const value = inputValue.trim();

  // If nothing was entered, we simply say it is not valid
  if (!value) {
    return {
      status: "empty",
      message: "Please type an employer name or opportunity ID to run the check.",
    };
  }

  // 1) Check if the value is exactly in our trusted lists
  const isTrustedEmployer = TRUSTED_EMPLOYERS.some(
    (name) => name.toLowerCase() === value.toLowerCase()
  );
  const isTrustedId = TRUSTED_IDS.some(
    (id) => id.toLowerCase() === value.toLowerCase()
  );

  if (isTrustedEmployer || isTrustedId) {
    return {
      status: "ok",
      message:
        "This matches one of our trusted examples. In a real system, this would show a verified badge and trust score.",
    };
  }

  // 2) Very naive "suspicious pattern" check
  const suspiciousPatterns = ["quick money", "upfront fee", "crypto only", "!!!"];
  const lower = value.toLowerCase();
  const looksSuspicious = suspiciousPatterns.some((pattern) =>
    lower.includes(pattern)
  );

  if (looksSuspicious) {
    return {
      status: "suspicious",
      message:
        "This looks suspicious based on simple pattern checks. In a real platform, AI would run deeper analysis before allowing this listing.",
    };
  }

  // 3) Neutral / unknown result
  return {
    status: "unknown",
    message:
      "We do not recognize this example, but nothing obviously dangerous was found. The platform would now send this to AI and rule-based checks.",
  };
}

/**
 * Outputs a result message into the #validation-result box.
 */
function showResultMessage(result) {
  const resultBox = document.getElementById("validation-result");
  if (!resultBox) return;

  // Clear old classes
  resultBox.classList.remove("result-ok", "result-suspicious");

  // Create a new paragraph with the message
  resultBox.innerHTML = "";
  const p = document.createElement("p");
  p.textContent = result.message;
  resultBox.appendChild(p);

  // Add color based on status
  if (result.status === "ok") {
    resultBox.classList.add("result-ok");
  } else if (result.status === "suspicious") {
    resultBox.classList.add("result-suspicious");
  }
}

/**
 * Sets up the small form so we can simulate "real-time"
 * validation when the user submits an employer or ID.
 */
function setupValidationForm() {
  const form = document.getElementById("validation-form");
  const input = document.getElementById("inputValue");

  if (!form || !input) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault(); // Prevents the page from reloading

    // Simulate a short network delay to feel more "real-time"
    const userValue = input.value;

    // Optional: simple loading text while "checking"
    showResultMessage({
      status: "checking",
      message: "Running quick trust checks...",
    });

    setTimeout(() => {
      const result = evaluateTrust(userValue);
      showResultMessage(result);
    }, 600);
  });
}

// =============== INITIALIZE EVERYTHING WHEN PAGE LOADS ===============

document.addEventListener("DOMContentLoaded", () => {
  setupSmoothScrollButtons();
  setupScrollReveal();
  setupValidationForm();
});

