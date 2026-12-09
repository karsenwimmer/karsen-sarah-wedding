const form = document.querySelector("[data-inquiry]");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const status = form.querySelector("[role='status']");
  status.textContent = "Inquiry preview for " + data.get("names") + ". Target send date: " + data.get("timing") + ". Reply to: " + data.get("email") + ".";
  status.hidden = false;
});

form.addEventListener("input", () => {
  form.querySelector("[role='status']").hidden = true;
});
