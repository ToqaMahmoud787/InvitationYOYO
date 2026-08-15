/**
 * RSVP Wedding Invitation — app.js
 * Handles: envelope opener, scroll reveal, form validation,
 *          localStorage persistence, and success animation.
 */

'use strict';

/* ============================================================
   DOM REFERENCES
   ============================================================ */
const envelopeScreen    = document.getElementById('envelopeScreen');
const openEnvBtn        = document.getElementById('openEnvBtn');
const envelopeFlap      = document.querySelector('.envelope-flap');
const invitationWrapper = document.getElementById('invitationWrapper');

const rsvpForm     = document.getElementById('rsvpForm');
const rsvpSuccess  = document.getElementById('rsvpSuccess');
const submitBtn    = document.getElementById('submitBtn');
const resetBtn     = document.getElementById('resetBtn');

const guestNameInput = document.getElementById('guestName');
const nameError      = document.getElementById('nameError');
const nameGroup      = document.getElementById('nameGroup');

const btnYes    = document.getElementById('btnYes');
const btnNo     = document.getElementById('btnNo');
const attendError = document.getElementById('attendError');
const attendGroup = document.getElementById('attendGroup');

const guestNote       = document.getElementById('guestNote');
const successMessage  = document.getElementById('successMessage');

/** Currently selected attendance value ('yes' | 'no' | null) */
let selectedAttendance = null;

/* ============================================================
   ENVELOPE OPENER
   ============================================================ */

/**
 * Animate the envelope open, then reveal the invitation.
 */
function openEnvelope() {
  // Disable button immediately to prevent double-clicks
  openEnvBtn.disabled = true;

  // Flip the envelope flap
  if (envelopeFlap) {
    envelopeFlap.classList.add('open');
  }

  // After a short pause, fade out the envelope screen
  setTimeout(() => {
    envelopeScreen.classList.add('closing');

    // Once transition ends, hide the screen and show invitation
    envelopeScreen.addEventListener('transitionend', () => {
      envelopeScreen.classList.add('hidden');
      showInvitation();
    }, { once: true });
  }, 600);
}

/**
 * Reveal the main invitation and trigger fade-ins.
 */
function showInvitation() {
  invitationWrapper.classList.remove('hidden');

  // Small rAF delay ensures elements are rendered before transition
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      triggerScrollReveal();
    });
  });
}

openEnvBtn.addEventListener('click', openEnvelope);

/* ============================================================
   SCROLL REVEAL (Intersection Observer)
   ============================================================ */

/**
 * Observe all .fade-in elements and add .visible when they enter viewport.
 */
function triggerScrollReveal() {
  const fadeEls = document.querySelectorAll('.fade-in');

  if (!('IntersectionObserver' in window)) {
    // Fallback: show everything immediately
    fadeEls.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  fadeEls.forEach(el => observer.observe(el));
}

/* ============================================================
   SCROLL-TO RSVP
   ============================================================ */
const scrollBtn = document.querySelector('.scroll-to-rsvp');
if (scrollBtn) {
  scrollBtn.addEventListener('click', () => {
    const rsvpSection = document.getElementById('rsvpSection');
    if (rsvpSection) {
      rsvpSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

/* ============================================================
   ATTEND BUTTON TOGGLE
   ============================================================ */

/**
 * Select an attendance option and update UI state.
 * @param {'yes'|'no'} value
 */
function selectAttendance(value) {
  selectedAttendance = value;

  // Toggle active class
  btnYes.classList.toggle('selected', value === 'yes');
  btnNo.classList.toggle('selected',  value === 'no');

  // Update aria-pressed
  btnYes.setAttribute('aria-pressed', value === 'yes' ? 'true' : 'false');
  btnNo.setAttribute('aria-pressed',  value === 'no'  ? 'true' : 'false');

  // Clear any error
  clearAttendError();
}

btnYes.addEventListener('click', () => selectAttendance('yes'));
btnNo.addEventListener('click',  () => selectAttendance('no'));

/* ============================================================
   VALIDATION HELPERS
   ============================================================ */

/**
 * Show an error on the name field.
 * @param {string} message
 */
function showNameError(message) {
  nameError.textContent = message;
  guestNameInput.classList.add('error');
  guestNameInput.setAttribute('aria-invalid', 'true');
}

function clearNameError() {
  nameError.textContent = '';
  guestNameInput.classList.remove('error');
  guestNameInput.removeAttribute('aria-invalid');
}

/**
 * Show an error on the attendance field.
 * @param {string} message
 */
function showAttendError(message) {
  attendError.textContent = message;
  btnYes.classList.add('error');
  btnNo.classList.add('error');
}

function clearAttendError() {
  attendError.textContent = '';
  btnYes.classList.remove('error');
  btnNo.classList.remove('error');
}

// Real-time name validation on blur / input
guestNameInput.addEventListener('input', () => {
  if (guestNameInput.value.trim().length > 0) {
    clearNameError();
  }
});

guestNameInput.addEventListener('blur', () => {
  if (guestNameInput.value.trim() === '') {
    showNameError('Please enter your name so we know who to expect 🌸');
  }
});

/* ============================================================
   FORM SUBMIT
   ============================================================ */

/**
 * Validate all fields. Returns true if valid.
 * @returns {boolean}
 */
function validateForm() {
  let valid = true;

  // Name
  if (guestNameInput.value.trim() === '') {
    showNameError('Please enter your name so we know who to expect 🌸');
    valid = false;
  } else {
    clearNameError();
  }

  // Attendance
  if (!selectedAttendance) {
    showAttendError('Please let us know if you can make it ♡');
    valid = false;
  } else {
    clearAttendError();
  }

  return valid;
}

/**
 * Persist RSVP data to localStorage.
 * @param {{ name: string, attending: string, note: string, dateSubmitted: string }} data
 */
function saveRsvp(data) {
  try {
    // Retrieve existing entries or initialise
    const existing = JSON.parse(localStorage.getItem('rsvp_entries') || '[]');
    existing.push(data);
    localStorage.setItem('rsvp_entries', JSON.stringify(existing));
  } catch (e) {
    // Storage may be unavailable (e.g., private browsing quota exceeded)
    console.warn('Could not save RSVP to localStorage:', e);
  }
}

/**
 * Show the animated success message.
 * @param {{ name: string, attending: string }} data
 */
function showSuccess(data) {
  const attending = data.attending === 'yes';
  successMessage.textContent = attending
    ? `We're so thrilled you'll be joining us, ${data.name}! We can't wait to celebrate with you on July 10th. 🎉`
    : `We're sorry you can't make it, ${data.name}. You'll be missed, and we'll be thinking of you on our big day. 💛`;

  // Swap panels
  rsvpForm.classList.add('hidden');
  rsvpSuccess.classList.remove('hidden');

  // Scroll the success card into view
  rsvpSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwzI8H15zqbk_xpS697tmmLUiyaICWGesvRP8dUwFAg9cUcviw-0_7HGOdtKqv6hhrLlA/exec";
submitBtn.addEventListener("click", async () => {

  if (!validateForm()) {
    const firstError = rsvpForm.querySelector(
      ".form-input.error, .attend-btn.error"
    );

    if (firstError) {
      firstError.focus({ preventScroll: true });
    }
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";

  const rsvpData = {
    name: guestNameInput.value.trim(),
    attendance: selectedAttendance,
    note: guestNote.value.trim(),
    dateSubmitted: new Date().toISOString()
  };

  try {

  
await fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify(rsvpData)
});

    // حفظ محلي (اختياري)
    saveRsvp({
      name: rsvpData.name,
      attending: rsvpData.attendance,
      note: rsvpData.note,
      dateSubmitted: rsvpData.dateSubmitted
    });

    successMessage.textContent =
      rsvpData.attendance === "yes"
      ? `We're so thrilled you'll be joining us, ${rsvpData.name}! 💕`
      : `We're sorry you can't make it, ${rsvpData.name}. We'll miss you! 💛`;

    rsvpForm.classList.add("hidden");
    rsvpSuccess.classList.remove("hidden");
    rsvpSuccess.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });

  } catch (error) {

    console.error("Error:", error);

    alert(error.message);

} finally {

    submitBtn.disabled = false;
    submitBtn.textContent = "Send my RSVP ♡";

  }

});
/* ============================================================
   RESET / SUBMIT ANOTHER
   ============================================================ */
resetBtn.addEventListener('click', () => {
  // Reset form fields
  guestNameInput.value = '';
  guestNote.value      = '';
  selectedAttendance   = null;

  btnYes.classList.remove('selected', 'error');
  btnNo.classList.remove('selected', 'error');
  btnYes.setAttribute('aria-pressed', 'false');
  btnNo.setAttribute('aria-pressed', 'false');

  clearNameError();
  clearAttendError();

  // Swap panels
  rsvpSuccess.classList.add('hidden');
  rsvpForm.classList.remove('hidden');

  // Focus name input
  guestNameInput.focus();
});
const weddingDate = new Date("September 12, 2026 18:00:00").getTime();

function updateCountdown() {

    const now = new Date().getTime();
    const distance = weddingDate - now;

    if(distance < 0){

        document.querySelector('.countdown').innerHTML =
        "<h2>💍 We Are Married!</h2>";

        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));

    const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24))
        / (1000 * 60 * 60)
    );

    const minutes = Math.floor(
        (distance % (1000 * 60 * 60))
        / (1000 * 60)
    );

    const seconds = Math.floor(
        (distance % (1000 * 60))
        / 1000
    );


    document.getElementById('days').textContent =
        String(days).padStart(2,'0');

    document.getElementById('hours').textContent =
        String(hours).padStart(2,'0');

    document.getElementById('minutes').textContent =
        String(minutes).padStart(2,'0');

    document.getElementById('seconds').textContent =
        String(seconds).padStart(2,'0');
}

updateCountdown();

setInterval(updateCountdown,1000);

