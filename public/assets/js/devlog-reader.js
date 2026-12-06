(() => {
  "use strict";
  const bar = document.querySelector("[data-reader]");
  const article = document.querySelector("[data-story]");
  if (!bar || !article) return;
  const play = bar.querySelector("[data-play]");
  const stop = bar.querySelector("[data-stop]");
  const status = bar.querySelector("[role=status]");
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) {
    play.disabled = true;
    status.textContent = "Read-aloud is not supported in this browser.";
    return;
  }
  let run = 0, mode = "idle", activeUtterance = null;
  const lines = Array.from(article.querySelectorAll("[data-read]"), n => n.textContent.trim()).filter(Boolean);
  const pieces = lines.flatMap(line => {
    const result = [];
    let chunk = "";
    for (const word of line.split(/\s+/)) {
      if (chunk.length + word.length + 1 > 200 && chunk) { result.push(chunk); chunk = ""; }
      chunk += (chunk ? " " : "") + word;
    }
    if (chunk) result.push(chunk);
    return result;
  });
  function setMode(value, message) {
    mode = value;
    play.textContent = value === "playing" ? "Pause" : value === "paused" ? "Resume" : "Read aloud";
    stop.disabled = value === "idle";
    status.textContent = message;
  }
  function reset(message) {
    run += 1;
    synth.cancel();
    if (synth.paused) synth.resume();
    activeUtterance = null;
    setMode("idle",message);
  }
  function speak(index, id, voice) {
    if (id !== run) return;
    if (index >= pieces.length) { activeUtterance = null; setMode("idle","Finished reading."); return; }
    const utterance = new SpeechSynthesisUtterance(pieces[index]);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 1;
    utterance.onend = () => speak(index + 1, id, voice);
    utterance.onerror = () => { if (id === run) reset("Your device couldn’t play this voice. You can still read the article below."); };
    activeUtterance = utterance;
    try { synth.speak(activeUtterance); } catch { if (id === run) reset("Your device couldn’t start read-aloud."); }
  }
  play.addEventListener("click", () => {
    if (mode === "playing") { synth.pause(); setMode("paused","Paused."); return; }
    if (mode === "paused") { synth.resume(); setMode("playing","Reading aloud."); return; }
    const options = synth.getVoices().filter(v => v.localService && /^en(?:[-_]|$)/i.test(v.lang));
    const voice = options.find(v => v.default) || options.find(v => /^en[-_]US$/i.test(v.lang)) || options[0];
    if (!voice) { status.textContent = "No on-device English voice is available in this browser. The article is still available to read below."; return; }
    reset("Starting read-aloud.");
    setMode("playing","Reading aloud.");
    speak(0, run, voice);
  });
  stop.addEventListener("click", () => reset("Stopped. Read aloud to start from the beginning."));
  window.addEventListener("pagehide", () => { if (mode !== "idle") reset(""); });
})();
