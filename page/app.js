// Starts the Unity app and connects it to the page.
//
// The app handles the mouse, W A S D and touch itself. This file decides what it gets to see, so that the page around it
// still works, and calls the app for the buttons and the wheel.
{
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), view = $('view'), canvas = $('unity-canvas'), full = $('full'), pad = $('pad');
  const loading = $('loading'), track = $('track'), bar = $('bar'), status = $('status'), start = $('start'), hint = $('hint');
  const isFull = () => document.fullscreenElement === stage;
  const inView = () => isFull() || view.getBoundingClientRect().bottom > innerHeight * 0.4;
  let app = null; // can take calls

  // Methods of MouseRaycaster and ComposerZoomController in the Unity project.
  const camera = (method, value) => app?.SendMessage('Raycaster', method, value);
  const zoom = (notches) => app?.SendMessage('ComposerZoom', 'Zoom', notches); // above 0: closer, 2 meters each
  // A browser allows sound after the first click or key, wherever on the page that is.
  for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => app?.SendMessage('Sounds', 'Wake'), { capture: true });
  let touched = false; // whether someone has used the app yet
  const called = () => {
    touched = true;
    say('Hund heard you. If he’s busy, he finishes that first. If he’s in a bad way, he may ignore you.', 'called');
  };
  const callHere = () => { camera('CallToCenter'); called(); };

  // ---- Mouse ----
  // Unity listens to the mouse on the whole page. It only gets what happens on the canvas, and drags that began there.
  let dragging = false;
  for (const type of ['mousedown', 'mousemove', 'mouseup']) {
    addEventListener(type, (e) => {
      if (e.target !== canvas && !dragging) e.stopImmediatePropagation();
      if (type === 'mousedown') dragging = e.target === canvas;
      if (type === 'mouseup') dragging = false;
    }, { capture: true });
  }
  canvas.addEventListener('pointerenter', () => camera('SetPointerInside', 1));
  canvas.addEventListener('pointerleave', () => camera('SetPointerInside', 0));
  canvas.addEventListener('pointerdown', (e) => {
    canvas.classList.add('pointed'); // no frame for people with a mouse
    canvas.focus({ preventScroll: true });
    touched = true;
    if (app && e.button === 2) called();
  });
  canvas.addEventListener('blur', () => canvas.classList.remove('pointed'));
  view.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---- Wheel ----
  // Ctrl (or a pinch on a touchpad) zooms; the wheel alone scrolls the page. In full screen the wheel alone zooms.
  // Unity counts turns of the wheel, not how far they go, so it gets the distance from here.
  view.addEventListener('wheel', (e) => {
    e.stopPropagation();
    if (!e.ctrlKey && !e.metaKey && !isFull()) return;
    e.preventDefault();
    const pinch = e.ctrlKey && Math.abs(e.deltaY) < 50 ? 6 : 1;
    zoom(-Math.max(-3, Math.min(3, (e.deltaY * [1, 33, 400][e.deltaMode] * pinch) / 100)));
  }, { capture: true, passive: false });

  // ---- Keys ----
  // Unity would swallow all keys of the page. It only gets the ones it uses, and only while it is in view: W A S D for
  // the camera, 1 to 7 and H for the cards, M for the sound.
  // The arrows scroll the page, except in full screen.
  const KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyH', 'KeyM', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7'];
  for (const type of ['keydown', 'keypress', 'keyup']) {
    addEventListener(type, (e) => {
      const moves = KEYS.includes(e.code) || (isFull() && e.code.startsWith('Arrow'));
      const chord = e.ctrlKey || e.metaKey || e.altKey;
      if (moves && (type === 'keyup' || (!chord && inView()))) { touched = true; return; }
      e.stopImmediatePropagation();
      if (type !== 'keydown' || !app || !inView() || chord) return;
      if (e.code === 'KeyC') { if (!e.repeat) callHere(); }
      else if (e.key === '+' || e.key === '=') zoom(1);
      else if (e.key === '-' || e.key === '_') zoom(-1);
      else return;
      e.preventDefault();
    }, { capture: true });
  }

  // ---- Buttons ----
  $('call').onclick = callHere;
  for (const b of pad.querySelectorAll('[data-zoom]')) {
    let timer = 0;
    const stop = () => { clearInterval(timer); timer = 0; };
    b.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      b.setPointerCapture(e.pointerId);
      stop();
      zoom(+b.dataset.zoom);
      timer = setInterval(() => zoom(+b.dataset.zoom), 120);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(type, stop);
    b.addEventListener('click', (e) => { if (e.detail === 0) zoom(+b.dataset.zoom); }); // Enter and Space
  }

  // ---- Hints ----
  const said = new Set();
  let hiding = 0;
  function say(text, once) {
    if (said.has(once)) return;
    said.add(once);
    hint.textContent = text;
    hint.hidden = false;
    clearTimeout(hiding);
    hiding = setTimeout(() => { hint.hidden = true; }, 6500);
  }

  if (document.fullscreenEnabled) {
    full.hidden = false;
    full.onclick = () => (isFull() ? document.exitFullscreen() : stage.requestFullscreen()).catch(() => {});
    // Unity must not see this event: it would force the size of the screen on the canvas and distort the picture.
    addEventListener('fullscreenchange', (e) => {
      e.stopImmediatePropagation();
      full.setAttribute('aria-label', isFull() ? 'Exit full screen' : 'Full screen');
    full.innerHTML = `${isFull() ? 'Exit full' : 'Full'}<span class="wide">&nbsp;screen</span>`;
    }, { capture: true });
  }

  // The app opens on a wall between two rooms, and Hund stands out of sight. Glide to the living room and call him.
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  async function open() {
    if (touched) return;
    zoom(view.clientWidth < view.clientHeight ? -5 : -1);
    camera('GlideTo', '8,-0.5');
    await wait(2200);
    if (touched) return;
    camera('CallToCenter');
    say(matchMedia('(pointer: coarse)').matches ? 'Tap a spot to call Hund there. Tap a door to open it, or Hund to pet him.' : 'Right-click a spot to call Hund there, or hold to lead him around. Click a door to open it, or Hund to pet him.', 'hello');
  }

  // Both have to be there: the app, and its scene, which starts after the Unity logo.
  let unity = null, sceneRuns = false;
  function begin() {
    if (!unity || !sceneRuns) return;
    app = unity;
    // Tablets and phones start with a lighter picture. PictureQuality lowers it further by itself where needed.
    if (matchMedia('(any-pointer: coarse)').matches) app.SendMessage('PictureQuality', 'SetLevel', 1);
    camera('SetPointerInside', canvas.matches(':hover') ? 1 : 0); // no ring in the corner before the mouse arrives
    setTimeout(open, 300);
  }
  addEventListener('scenestarted', () => { sceneRuns = true; begin(); });

  const failed = (why) => {
    console.error(why);
    loading.hidden = false;
    pad.classList.add('off');
    status.textContent = 'Hund could not start in this browser. Try reloading the page, or open it on a computer.';
  };
  function load() {
    start.hidden = true;
    track.hidden = status.hidden = false;
    const build = 'Build/Hund_Web';
    const script = document.createElement('script');
    script.src = build + '.loader.js';
    script.onerror = () => failed('The Unity loader did not load.');
    script.onload = () => {
      createUnityInstance(canvas, {
        dataUrl: build + '.data.unityweb',
        frameworkUrl: build + '.framework.js.unityweb',
        codeUrl: build + '.wasm.unityweb',
        streamingAssetsUrl: 'StreamingAssets',
        companyName: 'KenzLabs',
        productName: 'Hund',
        productVersion: '1.0.0',
        showBanner: (message, type) => (type === 'error' ? failed(message) : console.warn(message)),
      }, (progress) => {
        const percent = Math.round(progress * 100);
        bar.style.width = percent + '%';
        track.setAttribute('aria-valuenow', percent);
      }).then((instance) => {
        const { Module } = instance;
        loading.hidden = true;
        pad.classList.remove('off');
        unity = instance;
        begin();
        // Rest while the app is scrolled out of view.
        let resting = false;
        new IntersectionObserver(([e]) => {
          if (e.isIntersecting === !resting) return;
          resting = !e.isIntersecting;
          if (resting) Module.pauseMainLoop?.(); else Module.resumeMainLoop?.();
        }).observe(view);
      }, failed);
    };
    document.body.append(script);
  }
  // On a phone, ask before loading 46 MB.
  if (matchMedia('(pointer: coarse) and (max-width: 900px), (pointer: coarse) and (max-height: 500px)').matches) {
    track.hidden = status.hidden = true;
    start.hidden = false;
    start.onclick = load;
  } else load();
}
