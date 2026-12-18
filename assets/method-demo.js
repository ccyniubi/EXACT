(() => {
  const lab = document.querySelector("#demo-lab");
  const byId = id => lab.querySelector("#" + id);
  const labels = ["A", "B", "C"];
  const sum = xs => xs.reduce((a, b) => a + b, 0);
  const mean = xs => sum(xs) / xs.length;
  const sd = xs => Math.sqrt(mean(xs.map(x => (x - mean(xs)) ** 2)));
  const standardize = xs => xs.map(x => (x - mean(xs)) / Math.max(sd(xs), 1e-12));
  const normalize = xs => xs.map(x => x / Math.max(sum(xs), 1e-12));
  const softmax = xs => normalize(xs.map(x => Math.exp(x - Math.max(...xs))));
  const column = (rows, c) => rows.map(row => row[c]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const unit = degrees => [Math.cos(degrees * Math.PI / 180), Math.sin(degrees * Math.PI / 180)];
  const best = xs => xs.indexOf(Math.max(...xs));
  const fmt = x => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2);

  // Reference labels appear only in the arrival illustration.
  const reference = [0, 0, 1, 1, 0, 0, 2, 1, 2];
  const features = [0, 34, 74, 100, -28, 58, 208, 164, 256].map(unit);
  const lengths = [1.2, .9, 1.1, .95, 1.3, .9, 1.25, 1, 1.05];
  const weightDirections = [0, 120, 240].map(unit);
  const weightLengths = [1.4, .8, 1.1], biases = [2, .1, -.4];
  const cosines = features.map(f => weightDirections.map(w => dot(f, w)));
  const logits = cosines.map((row, i) => row.map((a, c) => lengths[i] * weightLengths[c] * a + biases[c]));

  // Keep the fourth image's prediction in the stream, without separate calculation frames.
  const earlyBatch = logits.slice(0, 4);
  const earlyScores = earlyBatch.at(-1).map((value, c) => {
    const scores = column(earlyBatch, c);
    return (value - mean(scores)) / Math.max(sd(scores), 1e-12);
  });
  const earlyPrediction = labels[best(softmax(standardize(earlyScores)))];

  function sinkhorn(scores) {
    let rows = scores.map(row => softmax(row.map(x => x / .5)));
    for (let t = 0; t < 20; t++) {
      const totals = labels.map((_, c) => sum(column(rows, c)));
      rows = rows.map(row => normalize(row.map((v, c) => v / Math.max(totals[c], 1e-12))));
    }
    return rows;
  }
  const logitAssignments = sinkhorn(logits);
  const cosineAssignments = sinkhorn(cosines);
  const agreement = logitAssignments.map((row, i) => row.map((v, c) => v * cosineAssignments[i][c]));
  const centres = labels.map((_, c) => {
    const weights = normalize(column(agreement, c));
    return [0, 1].map(axis => sum(features.map((v, i) => v[axis] * weights[i])));
  });
  const directions = centres.map(v => v.map(x => x / Math.hypot(...v)));
  const combined = logits.map((row, i) => {
    const z = standardize(row);
    return standardize(directions.map(p => dot(features[i], p))).map((g, c) => z[c] + g);
  });
  const prototypeProb = sinkhorn(combined);
  // Start with an image on which the two scoring views assign different weights.
  function exampleFor(c) {
    return best(logitAssignments.map((row, i) => Math.abs(row[c] - cosineAssignments[i][c])));
  }
  let inspected = exampleFor(2);

  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const laneDots = [];
  const laneCounts = [];
  labels.forEach((label, c) => {
    const lane = make("div", "lane");
    lane.append(make("b", "class-letter class-" + label, label));
    const dots = make("div", "dot-track");
    reference.forEach((ref, i) => {
      const slot = make("span", "dot-slot");
      if (c === ref) {
        const sample = make("span", "arrival-dot class-" + label, String(i + 1));
        sample.setAttribute("aria-label", "Image " + (i + 1));
        slot.append(sample);
        laneDots[i] = sample;
      }
      dots.append(slot);
    });
    const total = make("span", "lane-count");
    laneCounts.push(total);
    lane.append(dots, total);
    byId("stream-lanes").append(lane);
  });

  const plane = byId("feature-plane");
  const position = v => [50 + 39 * v[0], 50 - 39 * v[1]];
  const points = features.map((v, i) => {
    const p = make("button", "feature-point", String(i + 1));
    p.type = "button";
    p.setAttribute("aria-label", "Inspect image " + (i + 1));
    p.addEventListener("click", () => { inspected = i; renderSelection(); });
    const [x, y] = position(v);
    p.style.left = x + "%";
    p.style.top = y + "%";
    const ray = make("i", "contribution");
    ray.style.left = x + "%";
    ray.style.top = y + "%";
    const mass = make("i", "mass-marker");
    mass.setAttribute("aria-hidden", "true");
    plane.append(ray, mass, p);
    return { p, ray, mass, x, y };
  });
  const centerMark = make("span", "centre-mark", "π");
  plane.append(centerMark);
  const frames = (scene, start, end) => Array.from({ length: end - start }, (_, i) => ({ scene, step: start + i }));
  const threshold = Math.ceil(labels.length * sum(labels.map((_, i) => 1 / (i + 1))));
  const chapters = [
    frames("stream", 0, threshold - 1),
    frames("stream", threshold - 1, reference.length),
    frames("prototype", 0, 3 + features.length)
  ];
  const sequence = chapters.flatMap((items, chapter) => items.map(item => ({ ...item, chapter })));
  const firstStep = chapters.map((_, i) => sequence.findIndex(frame => frame.chapter === i));
  const map = byId("method-map");
  const scrubber = byId("demo-seek");
  scrubber.max = sequence.length;
  const chapterButtons = [...lab.querySelectorAll("[data-chapter]")];
  const branches = [...map.querySelectorAll("[data-scene]")];
  const narrow = matchMedia("(max-width: 760px)");
  let cursor = 0, scene = "stream", step = 0, timer = null, playing = false;
  let focused = false, showMap = false;

  function arrangeView() {
    // On a phone the map and the calculation share one slot.
    const mapOnly = narrow.matches && showMap;
    const detailOnly = !narrow.matches && focused;
    map.hidden = narrow.matches ? !mapOnly : detailOnly;
    lab.querySelector(".method-inspector").hidden = mapOnly;
    lab.dataset.view = mapOnly ? "map" : detailOnly ? "detail" : "both";
    const zoom = byId("map-zoom");
    zoom.setAttribute("aria-pressed", String(mapOnly || detailOnly));
    zoom.setAttribute("aria-label", narrow.matches ? (mapOnly ? "Show step details" : "Show diagram") : (detailOnly ? "Show full diagram" : "Focus on calculation"));
    zoom.querySelector("span").textContent = narrow.matches ? (mapOnly ? "Steps" : "Diagram") : (detailOnly ? "Map" : "Focus");
  }
  narrow.addEventListener("change", arrangeView);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  // A single drawing clock keeps the visible numbers and moving mass in step.
  let drawing = null, raf = 0;
  function pauseDrawing() { cancelAnimationFrame(raf); raf = 0; }
  function continueDrawing() {
    if (!drawing || raf) return;
    const job = drawing;
    const start = performance.now() - job.elapsed;
    function tick(now) {
      job.elapsed = Math.min(job.duration, now - start);
      job.paint(job.elapsed / job.duration);
      if (job.elapsed < job.duration) raf = requestAnimationFrame(tick);
      else { drawing = null; raf = 0; }
    }
    raf = requestAnimationFrame(tick);
  }
  function animateDrawing(duration, trace, paint) {
    if (!trace || reducedMotion.matches) { paint(1); return; }
    drawing = { duration, elapsed: 0, paint };
    paint(0);
    continueDrawing();
  }
  const ns = "http://www.w3.org/2000/svg";
  function shape(group, type, attrs) {
    const el = document.createElementNS(ns, type);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    group.append(el);
    return el;
  }
  const arrivals = reference.map((_, i) => {
    const button = make("button", "input-dot", String(i + 1));
    button.type = "button";
    button.setAttribute("aria-label", "Show arrival of image " + (i + 1));
    button.addEventListener("click", () => jumpFromMap(i));
    map.querySelector(".map-stream").append(button);
    const x = 25 + 50 * i;
    const path = shape(map.querySelector(".collector"), "path", { d: "M" + x + " 0 C" + x + " 30 225 12 225 44" });
    return { button, path };
  });

  // These contours distinguish pooled and class-specific estimates. They are
  // schematic icons, not measurements of accuracy or a distribution fit.
  function drawTerrain(svg, multiple) {
    const bell = (x, width) => Math.exp(-.5 * (x / width) ** 2);
    for (let j = 0; j < 23; j++) {
      const depth = j / 22;
      const row = [];
      for (let k = 0; k <= 92; k++) {
        const x = k / 92;
        const height = multiple
          ? 38 * bell(x - .23, .086) * bell(depth - .52, .25)
            + 46 * bell(x - .51, .09) * bell(depth - .33, .265)
            + 34 * bell(x - .77, .089) * bell(depth - .55, .25)
          : 52 * bell(x - .48, .172) * bell(depth - .39, .245);
        const px = 14 + x * 178 + depth * 15;
        const py = 45 + depth * 40 - height - (x - .5) * 8 + Math.sin(8 * x + depth * 4) * 1.8;
        row.push(px.toFixed(1) + "," + py.toFixed(1));
      }
      shape(svg, "polyline", { points: row.join(" "), opacity: .32 + .62 * Math.sin(depth * Math.PI) });
    }
  }
  branches.forEach(b => drawTerrain(b.querySelector("svg"), b.dataset.scene === "prototype"));

  function syncDiagram(trace) {
    const n = scene === "stream" ? step + 1 : features.length;
    const branch = n < threshold ? "global" : "prototype";
    const output = n === earlyBatch.length || cursor === sequence.length - 1;
    lab.dataset.branch = branch;
    map.dataset.output = String(output);
    arrivals.forEach(({button, path}, i) => {
      button.classList.toggle("observed", i < n);
      button.setAttribute("aria-pressed", String(i === n - 1));
      path.classList.toggle("observed", i < n);
    });
    branches.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.scene === branch)));
    byId("map-gate").textContent = "N = " + n + (n < threshold ? " < " : " ≥ ") + threshold;
    byId("demo-phase").textContent = branch === "global" ? "Global branch" : "Prototype branch";
    byId("demo-context").textContent = n + " / " + reference.length + " images";
    const imageNumber = branch === "global" ? earlyBatch.length : features.length;
    const predicted = branch === "global" ? earlyPrediction : labels[best(prototypeProb.at(-1))];
    const prediction = byId("map-output");
    prediction.querySelector("span").textContent = output ? "Image " + imageNumber + " → Class " + predicted : "Adapted prediction";
    prediction.querySelector("svg").style.display = output ? "none" : "";
    prediction.title = "Go to the prediction for image " + imageNumber;
    if (map.hidden || !trace || reducedMotion.matches) return;
    const route = map.querySelector((output ? ".exits " : ".routes ") + ".route-" + branch);
    route.getAnimations().forEach(anim => anim.cancel());
    const length = route.getTotalLength();
    route.animate([{strokeDasharray: length, strokeDashoffset: length}, {strokeDasharray: length, strokeDashoffset: 0}],
      {duration: 580, easing: "ease-out"});
  }

  function narrative(title, description) {
    byId("demo-title").textContent = title;
    byId("demo-description").textContent = description;
  }
  function drawStream() {
    const n = step + 1;
    const counts = labels.map((_, c) => reference.slice(0, n).filter(r => r === c).length);
    laneDots.forEach((dot, i) => {
      dot.classList.toggle("arrived", i < n);
      dot.classList.toggle("latest", i === n - 1);
      dot.setAttribute("aria-hidden", String(i >= n));
    });
    laneCounts.forEach((el, c) => { el.textContent = counts[c]; });
    const seen = counts.filter(Boolean).length;
    byId("stream-count").textContent = seen + " of 3 classes observed";
    byId("stream-gate").textContent = "N = " + n + (n < threshold ? " < " : " ≥ ") + threshold;
    let title = "Every image contributes";
    let description = "The classifier stores features and logits for each image. Even the first observation contributes a score to every logit channel.";
    if (n === earlyBatch.length) {
      title = "Global statistics guide prediction";
      description = "Only two classes have appeared. EXACT pools the scores from all four images while class-specific evidence is still limited.";
    } else if (n === 5) {
      title = "One image before the switch";
      description = "For three equally likely classes, expected coverage takes 5.5 draws. With five images, EXACT still uses global statistics.";
    } else if (n === 6) {
      title = "The branch switches";
      description = "Six is the first whole number above 5.5. EXACT now uses class prototypes, even though the stream has yet to include an image of class C.";
    } else if (n > 6) {
      title = n === 7 ? "Class C finally appears" : "Support grows unevenly";
      description = n === 7 ? "The first image of class C arrives one step after the switch. The expected cover time is a reference, not a guarantee." : "Soft assignments let every image contribute to each prototype. The contribution depends on agreement between two views of the image.";
    }
    narrative(title, description);
  }
  function drawPrototype(trace) {
    const c = byId("demo-class").selectedIndex;
    const name = labels[c];
    const stage = Math.min(step, 3);
    const scores = [logitAssignments, cosineAssignments, agreement, agreement][stage];
    const weights = column(scores, c);
    const total = sum(weights), peak = Math.max(...weights);
    const added = step - 3;
    const merging = added >= 0;
    const complete = added === features.length - 1;
    const heading = ["Logit assignments", "Directional assignments", "Agreement weights", "Weighted prototype"][stage];
    byId("prototype-stage").textContent = heading;
    const arrow = byId("prototype-ray");
    arrow.hidden = true;
    centerMark.hidden = !merging;
    points.forEach(({ p, ray, mass }, i) => {
      const strength = weights[i] / peak;
      p.style.setProperty("--dot-size", (17 + 19 * Math.sqrt(strength)) + "px");
      const opacity = merging && i > added ? .18 : .24 + .76 * strength;
      p.style.setProperty("--dot-opacity", opacity);
      p.classList.toggle("strong", opacity > .74);
      p.title = "Image " + (i + 1) + " · class " + name + " weight " + fmt(weights[i]);
      p.setAttribute("aria-pressed", String(i === inspected));
      ray.style.height = (1 + 2 * strength) + "px";
      ray.style.opacity = mass.style.opacity = 0;
    });
    if (merging) {
      // Incorporate one more weighted feature into the prefix mean.
      const previousMass = sum(weights.slice(0, added));
      const previousSum = [0, 1].map(axis => sum(features.slice(0, added).map((f, i) => f[axis] * weights[i])));
      const incoming = features[added];
      const particle = points[added].mass;
      particle.style.width = particle.style.height = (6 + 14 * Math.sqrt(weights[added] / peak)) + "px";
      animateDrawing(790, trace, fraction => {
        const t = fraction * fraction * (3 - 2 * fraction);
        const mass = previousMass + t * weights[added];
        const centre = mass > 0 ? previousSum.map((v, axis) => (v + t * weights[added] * incoming[axis]) / mass) : incoming;
        const [cx, cy] = position(centre);
        centerMark.style.left = cx + "%";
        centerMark.style.top = cy + "%";
        centerMark.style.width = centerMark.style.height = (19 + 12 * Math.sqrt(mass / total)) + "px";
        points.forEach(({ ray, x, y }, i) => {
          ray.style.width = Math.hypot(cx - x, cy - y) + "%";
          ray.style.transform = "rotate(" + Math.atan2(cy - y, cx - x) + "rad)";
          const opacity = i <= added ? .16 + .68 * weights[i] / peak : 0;
          ray.style.opacity = opacity;
        });
        particle.style.left = (points[added].x * (1 - t) + cx * t) + "%";
        particle.style.top = (points[added].y * (1 - t) + cy * t) + "%";
        particle.style.opacity = fraction < 1 ? .9 : 0;
        arrow.hidden = !complete || fraction < 1;
        arrow.style.transform = "rotate(" + Math.atan2(-directions[c][1], directions[c][0]) + "rad)";
        byId("prototype-weight").textContent = "Image " + (added + 1) + " · " +
          (100 * mass / total).toFixed(1) + "% of weight · π = (" + centre.map(fmt).join(", ") + ")";
      });
    }
    const titles = ["Read the frozen logits", "Check feature direction", "Combine both views", "Build the target prototype"];
    const descriptions = [
      "Apply balanced Sinkhorn normalization to the nine logit vectors. Larger dots carry more weight. Select a dot to inspect its image.",
      "Repeat the normalization using cosine similarity to the frozen classifier weights. This view uses the directions of features and weights.",
      "Multiply the two assignments. An image counts most when both views agree on its class.",
      complete ? "The arrow shows the final direction. Combine prototype similarities with frozen logits to predict image 9." : "Add image " + (added + 1) + " to the weighted mean. Stronger agreement pulls the prototype π closer to its feature."
    ];
    const pz = logitAssignments[inspected][c], pw = cosineAssignments[inspected][c];
    const summary = [
      fmt(pz), fmt(pw), fmt(pz) + " × " + fmt(pw) + " ≈ " + fmt(weights[inspected])
    ];
    if (!merging) byId("prototype-weight").textContent = "Image " + (inspected + 1) + " · " + summary[stage];
    narrative(titles[stage], descriptions[stage]);
  }
  function playLabel() {
    byId("demo-play").dataset.playing = String(playing);
    byId("demo-play").querySelector("span").textContent = playing ? "Pause" : cursor === sequence.length - 1 ? "Replay" : "Play";
  }
  function render(trace = true) {
    pauseDrawing();
    drawing = null;
    const current = sequence[cursor];
    ({ scene, step } = current);
    arrangeView();
    chapterButtons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === current.chapter)));
    byId("demo-stream").hidden = scene !== "stream";
    byId("demo-prototype").hidden = scene !== "prototype";
    if (scene === "stream") drawStream();
    else drawPrototype(trace);
    syncDiagram(trace);
    scrubber.value = cursor + 1;
    scrubber.style.setProperty("--progress", 100 * cursor / (sequence.length - 1) + "%");
    scrubber.setAttribute("aria-valuetext", (cursor + 1) + " of " + sequence.length + ", " + byId("demo-title").textContent);
    byId("demo-position").textContent = String(cursor + 1).padStart(2, "0") + " / " + sequence.length;
    byId("demo-prev").disabled = cursor === 0;
    byId("demo-next").disabled = cursor === sequence.length - 1;
    playLabel();
  }
  function stop() { clearTimeout(timer); playing = false; playLabel(); }
  function seek(index, trace = true) {
    stop();
    cursor = Math.max(0, Math.min(index, sequence.length - 1));
    render(trace);
  }
  function jumpFromMap(index) {
    showMap = false;
    seek(index);
    if (narrow.matches) chapterButtons[sequence[cursor].chapter].focus({ preventScroll: true });
  }
  function schedule() {
    timer = setTimeout(() => {
      cursor++;
      if (cursor === sequence.length - 1) stop();
      render();
      if (playing) schedule();
    }, scene === "stream" ? (step + 1 === threshold ? 3600 : 1700) : step >= 3 ? 1150 : 4200);
  }
  chapterButtons.forEach((button, i) => button.addEventListener("click", () => {
    showMap = false;
    seek(firstStep[i]);
  }));
  branches.forEach(b => b.addEventListener("click", () => {
    jumpFromMap(b.dataset.scene === "global" ? earlyBatch.length - 1 : firstStep[2]);
  }));
  byId("map-zoom").addEventListener("click", () => {
    if (narrow.matches) showMap = !showMap;
    else focused = !focused;
    arrangeView();
  });
  scrubber.addEventListener("input", () => seek(Number(scrubber.value) - 1, false));
  byId("demo-prev").addEventListener("click", () => seek(cursor - 1));
  byId("demo-next").addEventListener("click", () => seek(cursor + 1));
  byId("map-output").addEventListener("click", () => {
    jumpFromMap(lab.dataset.branch === "global" ? earlyBatch.length - 1 : sequence.length - 1);
  });
  byId("demo-class").addEventListener("change", () => {
    inspected = exampleFor(byId("demo-class").selectedIndex);
    renderSelection();
  });
  function renderSelection() {
    stop();
    render(false);
  }
  byId("demo-play").addEventListener("click", () => {
    if (playing) { stop(); pauseDrawing(); return; }
    if (cursor === sequence.length - 1) seek(0);
    playing = true;
    continueDrawing();
    playLabel();
    schedule();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && playing) { stop(); pauseDrawing(); }
  });
  reducedMotion.addEventListener("change", () => render(false));
  render(false);
  lab.hidden = false;
})();
