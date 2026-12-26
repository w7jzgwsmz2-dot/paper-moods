(() => {
  "use strict";

  const { width, height, paint } = window.PaperLandscape;
  const initialDistances = { joy: 62, quiet: 82, longing: 34 };
  const maxCaption = 24;
  const poster = document.getElementById("poster");
  const surface = poster.getContext("2d");
  const distance = document.getElementById("distance");
  const amount = document.getElementById("amount");
  const caption = document.getElementById("caption");
  const counter = document.getElementById("counter");
  const save = document.getElementById("save");
  const status = document.getElementById("status");
  const savePreview = document.getElementById("save-preview");
  const downloadPreview = document.getElementById("download-preview");
  const presetButtons = [...document.querySelectorAll("[data-preset]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const state = { mood: "joy", distance: initialDistances.joy };
  const defaultMessage = status.textContent;
  let animation = 0;
  let drag = null;
  let composing = false;

  if (!surface) {
    status.textContent = "当前浏览器无法绘图，请换用支持 Canvas 的浏览器。";
    for (const control of [save, distance, caption, ...presetButtons]) control.disabled = true;
    return;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function render() {
    paint(poster, surface, state, caption.value.trim());
  }

  function clearMessage() {
    if (status.textContent !== defaultMessage) status.textContent = defaultMessage;
    if (savePreview.hidden) return;
    savePreview.hidden = true;
    downloadPreview.removeAttribute("src");
  }

  function syncRange() {
    const value = Math.round(state.distance);
    distance.value = value;
    amount.textContent = value + "%";
    distance.setAttribute("aria-valuetext", value + "%");
  }

  function stopAnimation() {
    if (animation) cancelAnimationFrame(animation);
    animation = 0;
  }

  function setDistance(value) {
    stopAnimation();
    state.distance = clamp(value, 0, 100);
    syncRange();
    render();
  }

  function animatePreset() {
    stopAnimation();
    const target = initialDistances[state.mood];
    if (reducedMotion.matches || document.hidden) return setDistance(target);
    const origin = state.distance;
    const start = performance.now();
    function move(now) {
      const t = clamp((now - start) / 380, 0, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      state.distance = origin + (target - origin) * ease;
      syncRange();
      render();
      animation = t < 1 ? requestAnimationFrame(move) : 0;
    }
    animation = requestAnimationFrame(move);
  }

  function endDrag() {
    if (!drag) return;
    const pointer = drag.id;
    drag = null;
    poster.classList.remove("is-dragging");
    if (poster.hasPointerCapture(pointer)) poster.releasePointerCapture(pointer);
  }

  for (const button of presetButtons) {
    button.addEventListener("click", () => {
      endDrag();
      state.mood = button.dataset.preset;
      for (const option of presetButtons) option.setAttribute("aria-pressed", String(option === button));
      clearMessage();
      animatePreset();
    });
  }

  distance.addEventListener("input", () => {
    clearMessage();
    setDistance(Number(distance.value));
  });

  poster.addEventListener("pointerdown", event => {
    if (drag || event.button !== 0) return;
    const box = poster.getBoundingClientRect();
    if (!box.width) return;
    stopAnimation();
    drag = {
      id: event.pointerId, x: event.clientX, value: state.distance,
      direction: event.clientX < box.left + box.width / 2 ? -1 : 1, width: box.width
    };
    poster.classList.add("is-dragging");
    poster.setPointerCapture(event.pointerId);
  });

  poster.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id) return;
    const pixels = (event.clientX - drag.x) * width / drag.width;
    if (Math.abs(pixels) < 1 && drag.value === state.distance) return;
    clearMessage();
    setDistance(drag.value + pixels * drag.direction * .6);
  });

  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
    poster.addEventListener(name, event => {
      if (drag && event.pointerId === drag.id) endDrag();
    });
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    endDrag();
    if (animation) setDistance(initialDistances[state.mood]);
  });

  function updateCaption() {
    if (composing) return;
    const text = Array.from(caption.value);
    if (text.length > maxCaption) caption.value = text.slice(0, maxCaption).join("");
    counter.textContent = Math.min(text.length, maxCaption) + " / " + maxCaption;
    clearMessage();
    render();
  }

  caption.addEventListener("compositionstart", () => { composing = true; });
  caption.addEventListener("compositionend", () => {
    composing = false;
    updateCaption();
  });
  caption.addEventListener("input", updateCaption);

  function makeExport() {
    const output = document.createElement("canvas");
    output.width = width * 2;
    output.height = height * 2;
    paint(output, output.getContext("2d"), state, caption.value.trim());
    return output.toDataURL("image/png");
  }

  function downloadInBrowser(dataUrl) {
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const link = document.createElement("a");
    if (ios || !("download" in link)) {
      status.textContent = "请长按下方图片保存。";
      downloadPreview.src = dataUrl;
      savePreview.hidden = false;
      savePreview.scrollIntoView({ block: "nearest" });
      return;
    }
    link.href = dataUrl;
    link.download = "把心事拼成画-" + state.mood + ".png";
    document.body.appendChild(link);
    link.click();
    link.remove();
    status.textContent = "已发起下载，请在下载列表中查看海报。";
  }

  save.addEventListener("click", () => {
    clearMessage();
    if (animation) setDistance(initialDistances[state.mood]);
    try {
      downloadInBrowser(makeExport());
    } catch {
      status.textContent = "导出未完成，请稍后重试。";
    }
  });

  function sizePoster() {
    const cssWidth = poster.getBoundingClientRect().width;
    if (!cssWidth) return;
    const pixels = Math.max(3, Math.ceil(cssWidth * Math.min(2, window.devicePixelRatio || 1) / 3) * 3);
    if (poster.width !== pixels || poster.height !== pixels * 4 / 3) {
      poster.width = pixels;
      poster.height = pixels * 4 / 3;
    }
    render();
  }

  window.addEventListener("resize", sizePoster);
  syncRange();
  sizePoster();
})();
