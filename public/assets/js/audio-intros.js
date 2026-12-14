"use strict";
const introPlayers = Array.from(document.querySelectorAll(".mi-audio-intro audio"));
for (const player of introPlayers) {
  const disclosure = player.closest("details");
  disclosure.addEventListener("toggle", () => {
    if (!disclosure.open && !player.paused) player.pause();
  });
  player.addEventListener("play", () => {
    for (const other of introPlayers) if (other !== player) other.pause();
  });
}
