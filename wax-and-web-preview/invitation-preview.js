const preview = document.querySelector("[data-invitation-preview]");
const playButton = preview.querySelector(".invitation-play");
const phone = preview.querySelector(".personal-phone");
const track = phone.querySelector(".invitation-track");
const displayedCode = phone.querySelector(".invitation-typed-code");
const code = preview.querySelector("[data-invitation-code]").textContent.trim();
const status = preview.querySelector("[data-invitation-status]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const pause = (milliseconds) => new Promise(resolve => window.setTimeout(resolve, milliseconds));

playButton.hidden = false;
playButton.addEventListener("click", async () => {
  if (playButton.getAttribute("aria-disabled") === "true") return;

  playButton.setAttribute("aria-disabled", "true");
  phone.dataset.invitationState = "ready";
  displayedCode.textContent = "";
  status.textContent = "";

  if (!reducedMotion.matches) {
    for (const character of code) {
      await pause(80);
      displayedCode.textContent += character;
    }
    phone.dataset.invitationState = "unlocking";
    await pause(380);
    phone.dataset.invitationState = "unlocked";
    await pause(260);
  }

  phone.dataset.invitationState = "open";
  await Promise.allSettled(track.getAnimations().map(animation => animation.finished));
  playButton.textContent = "Replay invitation";
  playButton.removeAttribute("aria-disabled");
  status.textContent = "Invitation opened. Avery and Jordan, we’ve saved a place for you. The RSVP form follows your greeting.";
});
