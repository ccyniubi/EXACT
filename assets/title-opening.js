(() => {
  const dialog = document.getElementById("title-opening");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches || (location.hash && location.hash !== "#top") || !dialog.showModal) return;

  const title = dialog.querySelector(".assembly-title");
  const paths = dialog.querySelectorAll(".delivery-paths path");
  const deliveries = Array.from(dialog.querySelectorAll(".word-slot"), (slot, index) => ({
    slot, cargo: slot.querySelector(".word-cargo"), path: paths[index],
    startAt: index === 0 ? 480 : 1450
  }));
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);

  // The paths use viewport pixels so their ends coincide with the actual typeset words.
  function measure() {
    const width = dialog.clientWidth;
    const height = dialog.clientHeight;
    const heading = title.getBoundingClientRect();
    const gap = Math.min(150, height * .17);
    deliveries.forEach((item, index) => {
      const box = item.slot.getBoundingClientRect();
      item.endX = box.left + box.width / 2;
      item.endY = box.top + box.height / 2;
      item.scale = Math.min(.8, (width < 650 ? 18 : 26) / parseFloat(getComputedStyle(title).fontSize));
      const inset = box.width * item.scale / 2 + 18;
      const x = Math.min(width - inset, Math.max(inset, width * (index === 0 ? .19 : .81)));
      const y = index === 0 ? Math.max(30, heading.top - gap) : Math.min(height - 65, heading.bottom + gap);
      const dx = item.endX - x;
      item.path.setAttribute("d", `M ${x} ${y} C ${x + dx * .58} ${y}, ${item.endX} ${y}, ${item.endX} ${item.endY}`);
      item.length = item.path.getTotalLength();
    });
  }

  let frame;
  let deadline;
  let start;
  function finish() {
    cancelAnimationFrame(frame);
    clearTimeout(deadline);
    window.removeEventListener("resize", measure);
    window.removeEventListener("hashchange", finish);
    window.removeEventListener("pagehide", finish);
    motion.removeEventListener("change", finish);
    document.documentElement.classList.remove("assembling-title");
    if (dialog.open) dialog.close();
  }
  function draw(now) {
    if (start === undefined) start = now;
    const elapsed = now - start;
    for (const item of deliveries) {
      const progress = clamp((elapsed - item.startAt) / 1400);
      const point = item.path.getPointAtLength(item.length * ease(progress));
      const scale = item.scale + (1 - item.scale) * ease(clamp((progress - .45) / .55));
      const carrier = 1 - ease(clamp((progress - .71) / .29));
      item.cargo.style.transform = `translate(${point.x - item.endX}px, ${point.y - item.endY}px) scale(${scale})`;
      item.cargo.style.setProperty("--carrier-opacity", carrier);
      item.slot.style.setProperty("--slot-opacity", 1 - ease(clamp((progress - .68) / .32)));
      item.path.style.opacity = carrier * .85;
    }
    // Let the assembled title read as a whole before dissolving into the research page.
    const fade = clamp((elapsed - 3660) / 440);
    dialog.style.opacity = 1 - ease(fade);
    if (fade === 1) finish();
    else frame = requestAnimationFrame(draw);
  }

  dialog.querySelector("button").addEventListener("click", finish);
  dialog.addEventListener("cancel", event => { event.preventDefault(); finish(); });
  window.addEventListener("hashchange", finish);
  window.addEventListener("pagehide", finish);
  motion.addEventListener("change", finish);
  try {
    document.documentElement.classList.add("assembling-title");
    dialog.showModal();
    deadline = setTimeout(finish, 4800);
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(() => { if (dialog.open) measure(); });
    draw(performance.now());
  } catch (error) {
    finish();
  }
})();
