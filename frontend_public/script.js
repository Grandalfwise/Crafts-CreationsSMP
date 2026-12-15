// Side menu
const menu = document.getElementById("menu");
document.getElementById("open").onclick = () => menu.classList.add("show");
menu.addEventListener("click", event => {
  if (event.target.closest(".btn")) menu.classList.remove("show");
});

// Click sound on every button
let audio;
document.querySelectorAll(".btn").forEach(button => button.addEventListener("click", () => {
  audio = audio || new AudioContext();
  const beep = audio.createOscillator();
  const volume = audio.createGain();
  beep.type = "square";
  beep.frequency.value = 300;
  volume.gain.value = 0.1;
  beep.connect(volume).connect(audio.destination);
  beep.start();
  beep.stop(audio.currentTime + 0.06);
}));
// Click the pile to fade to the next photo
const stack = document.getElementById("stack");
stack?.addEventListener("click", () => {
  const top = stack.lastElementChild;
  if (top.classList.contains("fade")) return; // still fading
  top.classList.add("fade");
  setTimeout(() => {
    stack.prepend(top);
    top.classList.remove("fade");
  }, 300);
});