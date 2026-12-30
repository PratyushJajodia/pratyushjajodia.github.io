(() => {
  // Close the small-screen menu after a link is picked.
  const menu = document.querySelector(".menu");
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) menu.open = false;
  });

  // Draw the timeline bars once, when they first come into view.
  const tiers = document.getElementById("tiers");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !still) {
    tiers.classList.add("waiting");
    new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      tiers.classList.remove("waiting");
      observer.disconnect();
    }, { threshold: 0.2 }).observe(tiers);
  }

  // ELAN demo. Splits segments the way process_overlaps() in the ELAN_Research repo does.
  const demo = document.getElementById("elan-demo");
  const shift = document.getElementById("elan-shift");
  const GAP = 1;
  const speakerA = [[0, 42], [68, 100]];

  const overlaps = (segment, others) => others
    .map(([start, end]) => [Math.max(start, segment[0]), Math.min(end, segment[1])])
    .filter(([start, end]) => start < end);

  const remainder = (segment, cuts) => {
    const kept = [];
    let start = segment[0];
    for (const [from, to] of cuts) {
      if (start < from - GAP) kept.push([start, from - GAP]);
      start = to + GAP;
    }
    if (start < segment[1]) kept.push([start, segment[1]]);
    return kept;
  };

  const draw = (tier, segments) => {
    demo.querySelector(`[data-tier="${tier}"]`).replaceChildren(...segments.map(([a, b]) => {
      const bar = document.createElement("i");
      bar.style.setProperty("--a", a);
      bar.style.setProperty("--b", b);
      return bar;
    }));
  };

  const update = () => {
    const start = Number(shift.value);
    const b = [start, start + 43];
    const clashes = overlaps(b, speakerA);
    draw("b", [b]);
    draw("clash", clashes);
    draw("a-main", speakerA.flatMap((segment) => remainder(segment, overlaps(segment, [b]))));
    draw("a-cross", clashes);
    draw("b-main", remainder(b, clashes));
    draw("b-cross", clashes);
  };
  shift.addEventListener("input", update);
  demo.querySelector(".elan-control").hidden = false;
  update();

  // Copy the email address, for people without a mail app set up.
  const copy = document.getElementById("copy-email");
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("pratyushjajodia23@gmail.com");
        copy.textContent = "Copied";
      } catch {
        copy.textContent = "Copy failed";
      }
      setTimeout(() => { copy.textContent = "Copy address"; }, 2000);
    });
  }

  // Photo viewer. Without it, each photo still opens as a plain link.
  const viewer = document.getElementById("viewer");
  if (typeof viewer.showModal !== "function") return;
  const photos = [...document.querySelectorAll("#gallery a")];
  const picture = viewer.querySelector("img");
  let current = 0;

  const show = (index) => {
    current = (index + photos.length) % photos.length;
    picture.src = photos[current].href;
    picture.alt = photos[current].querySelector("img").alt;
  };

  photos.forEach((photo, index) => {
    photo.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      show(index);
      viewer.showModal();
    });
  });
  viewer.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.dataset.step) show(current + Number(button.dataset.step));
    else viewer.close();
  });
  viewer.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "ArrowLeft") show(current - 1);
  });
})();
