(() => {
  const list = document.getElementById("tutorial-languages");
  const player = document.getElementById("tutorial-video");
  const result = document.getElementById("tutorial-result");
  const heading = document.getElementById("selected-tutorial-language");

  list.addEventListener("click", event => {
    const link = event.target.closest("a[data-tutorial]");
    if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();

    player.pause();
    heading.textContent = link.textContent;
    heading.lang = link.lang;
    heading.dir = link.dir || "ltr";
    list.querySelectorAll("a[aria-current]").forEach(el => el.removeAttribute("aria-current"));
    link.setAttribute("aria-current", "true");

    const captions = document.createElement("track");
    captions.kind = "captions";
    captions.src = "media/launchsite-tutorial-" + link.dataset.tutorial + ".vtt";
    captions.srclang = link.lang;
    captions.label = link.textContent;
    player.replaceChildren(captions);
    player.src = link.href;
    result.hidden = false;
    heading.focus();
  });
})();
