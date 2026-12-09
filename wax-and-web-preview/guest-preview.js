const preview = document.querySelector("[data-stage-preview]");

if (preview) {
  const choices = [...preview.querySelectorAll("[data-preview-stage]")];
  const panels = preview.querySelectorAll("[data-preview-panel]");

  for (const choice of choices) {
    choice.addEventListener("click", () => {
      for (const button of choices) button.setAttribute("aria-pressed", String(button === choice));
      for (const panel of panels) panel.hidden = panel.dataset.previewPanel !== choice.dataset.previewStage;
    });
  }
}

for (const invitation of document.querySelectorAll("[data-invite-preview]")) {
  const form = invitation.querySelector("[data-invite-form]");
  const status = invitation.querySelector("[data-invite-status]");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (form.elements.code.value.trim().toUpperCase() !== "RIVERA") {
      status.textContent = "That sample code didn’t match. Try RIVERA.";
      form.elements.code.focus();
      return;
    }

    const opened = invitation.querySelector("[data-invite-open]");
    invitation.querySelector("[data-invite-closed]").hidden = true;
    opened.hidden = false;
    opened.querySelector("h3").focus();
  });
}
