(() => {
  const viewer = document.querySelector(".thaw-image-viewer");
  if (!viewer || typeof viewer.showModal !== "function") return;
  const image = viewer.querySelector("img");
  const caption = viewer.querySelector(".thaw-image-caption");
  const close = viewer.querySelector(".thaw-image-close");
  let opener = null;

  for (const link of document.querySelectorAll("a[data-thaw-enlarge]")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
          event.metaKey || event.altKey || event.shiftKey || viewer.open) return;
      const thumbnail = link.querySelector("img");
      if (!thumbnail) return;
      image.alt = thumbnail.alt;
      image.src = link.href;
      caption.textContent = link.closest("figure")?.querySelector("figcaption")?.textContent ?? "";
      viewer.showModal();
      opener = link;
      event.preventDefault();
    });
  }
  close.addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => {
    if (viewer.open) return;
    image.removeAttribute("src");
    opener?.focus({ preventScroll: true });
    opener = null;
  });
})();
