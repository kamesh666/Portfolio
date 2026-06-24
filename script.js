/* ==========================================================================
   script.js
   Handles: mobile menu toggle, hero typing animation, scroll-reveal,
   contact form validation, and footer year.
   No external dependencies — vanilla JS only.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  setFooterYear();
  initMobileMenu();
  initHeroTyping();
  initScrollReveal();
  initContactForm();
});

/* -------------------- Footer year -------------------- */
function setFooterYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* -------------------- Mobile menu -------------------- */
function initMobileMenu() {
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const iconOpen = document.getElementById('menuIconOpen');
  const iconClose = document.getElementById('menuIconClose');

  if (!menuBtn || !mobileMenu) return;

  menuBtn.addEventListener('click', () => {
    const isOpen = !mobileMenu.classList.contains('hidden');
    mobileMenu.classList.toggle('hidden');
    iconOpen.classList.toggle('hidden');
    iconClose.classList.toggle('hidden');
    menuBtn.setAttribute('aria-expanded', String(!isOpen));
  });

  // Close menu when a link is clicked (mobile UX nicety)
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      iconOpen.classList.remove('hidden');
      iconClose.classList.add('hidden');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------- Hero typing animation --------------------
   Types out the bio comment inside the mock IDE window.
   Purely decorative — a static sr-only version exists in the HTML
   for screen reader users, and this is skipped entirely if the
   user has prefers-reduced-motion enabled. */
function initHeroTyping() {
  const target = document.getElementById('typedBio');
  const caret = document.getElementById('caret');
  if (!target) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const bioText = "Backend dev who likes systems that hold up under real load.";

  if (prefersReducedMotion) {
    // Skip animation entirely; just show the full text immediately.
    target.textContent = bioText;
    if (caret) caret.style.display = 'none';
    return;
  }

  let i = 0;
  const typingSpeedMs = 45;

  function typeNextChar() {
    if (i <= bioText.length) {
      target.textContent = bioText.slice(0, i);
      i++;
      setTimeout(typeNextChar, typingSpeedMs);
    } else if (caret) {
      // Done typing — let the caret keep blinking at the end of the line.
      caret.style.display = 'inline-block';
    }
  }

  // Small delay before typing starts, so the page settles first.
  setTimeout(typeNextChar, 500);
}

/* -------------------- Scroll reveal --------------------
   Adds a subtle fade/rise-in to major sections as they enter the
   viewport. Uses IntersectionObserver; falls back gracefully if
   unsupported (content is visible by default either way). */
function initScrollReveal() {
  const revealTargets = document.querySelectorAll(
    '#about, #skills .ide-window, #projects .project-card, #testimonials .testimonial-card, #contact'
  );

  revealTargets.forEach((el) => el.classList.add('reveal'));

  if (!('IntersectionObserver' in window)) {
    // No observer support — just show everything.
    revealTargets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  revealTargets.forEach((el) => observer.observe(el));
}

/* -------------------- Contact form --------------------
   Client-side validation + simulated submit.
   NOTE: This form does not currently send data anywhere — there is
   no backend wired up. Replace the `simulateSubmit` function with a
   real fetch() call to your form-handling endpoint (e.g. Formspree,
   a custom API route, or an email service) before going live. */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const statusEl = document.getElementById('formStatus');
  const submitText = document.getElementById('submitText');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const isValid = validateForm();
    if (!isValid) return;

    submitText.textContent = 'Sending...';
    statusEl.textContent = '';
    statusEl.className = 'text-sm font-mono text-center text-muted';

    try {
      await simulateSubmit({
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        message: messageInput.value.trim(),
      });

      statusEl.textContent = '✓ Message sent. I\'ll get back to you soon.';
      statusEl.className = 'text-sm font-mono text-center text-accentGreen';
      form.reset();
    } catch (err) {
      statusEl.textContent = '✗ Something went wrong. Please try emailing directly instead.';
      statusEl.className = 'text-sm font-mono text-center text-[#ff7b72]';
    } finally {
      submitText.textContent = 'Send message';
    }
  });

  function validateForm() {
    let valid = true;

    if (!nameInput.value.trim()) {
      showError(nameInput, 'nameError');
      valid = false;
    }

    const emailVal = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailVal || !emailPattern.test(emailVal)) {
      showError(emailInput, 'emailError');
      valid = false;
    }

    if (!messageInput.value.trim()) {
      showError(messageInput, 'messageError');
      valid = false;
    }

    return valid;
  }

  function showError(inputEl, errorId) {
    inputEl.classList.add('input-error');
    const errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.classList.remove('hidden');
  }

  function clearErrors() {
    [nameInput, emailInput, messageInput].forEach((el) => el.classList.remove('input-error'));
    ['nameError', 'emailError', 'messageError'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
  }

  // Placeholder submit handler — simulates network latency.
  // Swap this out for a real API call when wiring up a backend.
  function simulateSubmit(data) {
    return new Promise((resolve) => {
      console.log('Contact form submission (not yet wired to a backend):', data);
      setTimeout(resolve, 900);
    });
  }
}
