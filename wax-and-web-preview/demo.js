const initialGuests = [
  { name: "Alex Rivera", email: "", address: "", status: "pending", meal: "", dietary: "", smsOptIn: false },
  { name: "Morgan Ellis", email: "morgan@example.com", address: "", status: "attending", meal: "Vegetarian", dietary: "", smsOptIn: true },
  { name: "Jamie Park", email: "jamie@example.com", address: "", status: "pending", meal: "", dietary: "", smsOptIn: false },
];

const stages = Array.from(document.querySelectorAll("[data-stage]"));
const stagePanels = Array.from(document.querySelectorAll(".demo-panel"));
const contactForm = document.querySelector("#contact-form");
const replyForm = document.querySelector("#reply-form");
const attendance = document.querySelector("#attendance");
const meal = document.querySelector("#meal");
const dietary = document.querySelector("#dietary");
const guestRows = document.querySelector("#guest-rows");
const contactStatus = document.querySelector("#contact-status");
const replyStatus = document.querySelector("#reply-status");
const samplePhoto = document.querySelector("#add-sample-photo");
const sampleGallery = document.querySelector("#sample-gallery");
const photoStatus = document.querySelector("#photo-status");
const localPhotos = [];
const labels = { attending: "Attending", pending: "Awaiting reply", declined: "Declined" };
let guests = structuredClone(initialGuests);

function updateMealField() {
  const isAttending = attendance.value === "attending";
  document.querySelector("#meal-field").hidden = !isAttending;
  meal.disabled = !isAttending;
  meal.required = isAttending;
  dietary.disabled = !isAttending;
  if (!isAttending) meal.value = "";
}

function reportFields(guest) {
  return [guest.name, labels[guest.status], guest.meal, guest.dietary];
}

function renderPlanner() {
  for (const status of Object.keys(labels)) {
    document.querySelector("#count-" + status).textContent =
      guests.filter((guest) => guest.status === status).length;
  }
  guestRows.replaceChildren();
  for (const guest of guests) {
    const row = guestRows.insertRow();
    for (const value of reportFields(guest)) {
      row.insertCell().textContent = value || "—";
    }
  }

  const pending = guests.filter((guest) => guest.status === "pending");
  const emailCount = pending.filter((guest) => guest.email).length;
  const smsCount = pending.filter((guest) => guest.smsOptIn).length;
  document.querySelector("#reminder-summary").textContent =
    "Eligible for a reminder: " + emailCount + " by email · " + smsCount + " by text. Demo only.";
}

function showStage(stage, focusTab = false) {
  for (const button of stages) {
    const isActive = button.dataset.stage === stage;
    button.setAttribute("aria-pressed", String(isActive));
    if (isActive && focusTab) button.focus();
  }
  for (const panel of stagePanels) {
    panel.hidden = panel.id !== "demo-" + stage;
  }
  if (stage === "planner") renderPlanner();
}

for (const button of stages) {
  button.addEventListener("click", () => showStage(button.dataset.stage));
}
for (const control of document.querySelectorAll("[data-go]")) {
  control.addEventListener("click", () => showStage(control.dataset.go, control.tagName === "BUTTON"));
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  guests[0].email = document.querySelector("#sample-email").value;
  guests[0].address = document.querySelector("#sample-address").value;
  guests[0].smsOptIn = document.querySelector("#sample-sms").checked;
  contactStatus.textContent = "Sample mailing address and contact preferences saved.";
});

attendance.addEventListener("change", updateMealField);
replyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  guests[0].status = attendance.value;
  guests[0].meal = meal.value;
  guests[0].dietary = dietary.disabled ? "" : dietary.value.trim();
  replyStatus.textContent = "Sample RSVP saved. Open the planner view to see the updated count.";
});

document.querySelector("#reset-demo").addEventListener("click", () => {
  guests = structuredClone(initialGuests);
  contactForm.reset();
  replyForm.reset();
  updateMealField();
  contactStatus.textContent = "";
  replyStatus.textContent = "";
  for (const url of localPhotos.splice(0)) URL.revokeObjectURL(url);
  sampleGallery.replaceChildren();
  samplePhoto.value = "";
  photoStatus.textContent = "";
  showStage("save", true);
});

document.querySelector("#download-report").addEventListener("click", () => {
  const data = [
    ["Household", "RSVP", "Meal choice", "Dietary notes"],
    ...guests.map(reportFields),
  ];
  const csv = data.map((row) => row.map((value) => {
    const text = /^[\s]*[=+\-@]/u.test(value) ? "'" + value : value;
    return '"' + text.replaceAll('"', '""') + '"';
  }).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "wax-and-web-sample-guest-report.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

samplePhoto.addEventListener("change", () => {
  const file = samplePhoto.files[0];
  if (!file) return;
  samplePhoto.value = "";
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    photoStatus.textContent = "Choose a JPG, PNG, or WebP image.";
    return;
  }
  const url = URL.createObjectURL(file);
  const photo = new Image();
  photo.alt = "Photo added to the sample gallery";
  photo.addEventListener("error", () => {
    URL.revokeObjectURL(url);
    photo.remove();
    photoStatus.textContent = "This photo couldn’t be opened. Try another image.";
  }, { once: true });
  localPhotos.push(url);
  photo.src = url;
  sampleGallery.append(photo);
  photoStatus.textContent = "Photo added to your local preview.";
});

function showLinkedStage() {
  const stage = location.hash.slice(1);
  if (stages.some((button) => button.dataset.stage === stage)) showStage(stage);
}

showLinkedStage();
if (new URLSearchParams(location.search).get("invite") === "RIVERA") {
  document.querySelector("#reply-title").textContent = "Alex Rivera, you’re invited";
}
window.addEventListener("hashchange", showLinkedStage);
