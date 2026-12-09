const walkthrough = document.querySelector("[data-walkthrough]");
const scenes = [...walkthrough.querySelectorAll("[data-scene]")];
const playButton = walkthrough.querySelector("[data-play]");
const nextButton = walkthrough.querySelector("[data-next]");
const status = walkthrough.querySelector("[data-walkthrough-status]");
const stageDuration = 5000;
let current = 0;
let timer;

function showScene(index) {
  current = index;
  scenes.forEach((scene, sceneIndex) => { scene.hidden = sceneIndex !== current; });
  const label = scenes[current].querySelector("strong").textContent;
  status.textContent = "Showing " + label + ".";
}

function stopPlayback() {
  clearInterval(timer);
  timer = undefined;
  playButton.textContent = current === scenes.length - 1 ? "Replay walkthrough" : "Play walkthrough";
}

playButton.addEventListener("click", () => {
  if (timer !== undefined) {
    stopPlayback();
    return;
  }
  if (current === scenes.length - 1) showScene(0);
  playButton.textContent = "Pause walkthrough";
  timer = setInterval(() => {
    if (current === scenes.length - 1) {
      stopPlayback();
      return;
    }
    showScene(current + 1);
  }, stageDuration);
});

nextButton.addEventListener("click", () => {
  showScene((current + 1) % scenes.length);
  stopPlayback();
});
