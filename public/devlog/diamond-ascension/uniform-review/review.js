document.documentElement.classList.add("js");
for (const group of document.querySelectorAll("[data-pick]")) {
    const section = group.closest("section");
    const buttons = [...group.querySelectorAll("button")];
    const attribute = "data-" + group.dataset.pick;
    const views = section.querySelectorAll("[" + attribute + "]");
    function show(value) {
        for (const button of buttons) button.setAttribute("aria-pressed", button.value === value);
        for (const view of views) view.hidden = value !== "all" && view.getAttribute(attribute) !== value;
    }
    for (const button of buttons) button.addEventListener("click", () => show(button.value));
    show(buttons[0].value);
}
for (const slider of document.querySelectorAll(".wipe-control input")) {
    slider.addEventListener("input", () => {
        slider.closest("details").querySelector(".wipe").style.setProperty("--split", slider.value + "%");
    });
}