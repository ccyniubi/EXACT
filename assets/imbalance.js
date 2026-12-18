(() => {
  const picker = document.getElementById("imbalance-method");
  const key = document.getElementById("imbalance-key");
  const clock = document.getElementById("imbalance-clock");
  const discs = document.getElementById("imbalance-discs");
  const sector = document.getElementById("imbalance-sector");
  const svgNS = "http://www.w3.org/2000/svg";
  const methods = Array.from(picker.options).filter(option => option.value !== "");

  // Centers and spacing are measured in the source figure's 3614 × 1319 pixels.
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 10; column++) {
      const disc = document.createElementNS(svgNS, "use");
      disc.setAttribute("href", "#imbalance-sector");
      disc.setAttribute("x", 350 + column * 224.45);
      disc.setAttribute("y", 141 + row * 224.45);
      discs.append(disc);
    }
  }

  for (const [index, option] of methods.entries()) {
    const toggle = () => selectMethod(picker.value === option.value ? "" : option.value);
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", option.label);
    button.addEventListener("click", toggle);
    button.addEventListener("keydown", event => {
      const offset = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (!offset) return;
      event.preventDefault();
      const next = (index + offset + methods.length) % methods.length;
      key.children[next].focus();
      selectMethod(methods[next].value);
    });
    key.append(button);

    // Sector 1 begins at noon; each subsequent method is 45° clockwise.
    const wedge = document.createElementNS(svgNS, "path");
    wedge.setAttribute("d", "M0 0 L0 -142 A142 142 0 0 1 100.41 -100.41 Z");
    wedge.setAttribute("transform", "rotate(" + index * 45 + ")");
    wedge.addEventListener("click", toggle);
    clock.append(wedge);
  }

  function selectMethod(value) {
    picker.value = value;
    discs.setAttribute("display", value ? "inline" : "none");
    for (const [index, option] of methods.entries()) {
      const selected = option.value === value;
      key.children[index].setAttribute("aria-pressed", String(selected));
      clock.children[index].classList.toggle("selected", selected);
      if (selected) sector.setAttribute("transform", "rotate(" + index * 45 + ")");
    }
  }

  picker.addEventListener("change", () => selectMethod(picker.value));
  selectMethod("");
  key.hidden = false;
  picker.parentElement.hidden = false;
  document.getElementById("imbalance-hint").hidden = false;
})();
