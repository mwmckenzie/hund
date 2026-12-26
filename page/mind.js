// What Hund does, with the rules of DogAiBrain and the numbers of DogNeeds and DogDefinition in the Unity project.
{
  const $ = (id) => document.getElementById(id);
  // start, low, critical: 1 is full. perHour: what is lost in an hour. distracts: how much it keeps him from listening.
  const NEEDS = {
    food: { name: 'Food', icon: 'food', start: 0.62, low: 0.5, critical: 0.2, perHour: 0.07, distracts: 0.75, feels: 'hungry' },
    water: { name: 'Water', icon: 'water', start: 0.7, low: 0.5, critical: 0.25, perHour: 0.09, distracts: 0.75, feels: 'thirsty' },
    rest: { name: 'Rest', icon: 'sleep', start: 0.75, low: 0.45, critical: 0.2, perHour: 0.055, distracts: 0.6, feels: 'tired' },
    exercise: { name: 'Exercise', icon: 'exercise', start: 0.6, low: 0.5, critical: 0.2, perHour: 0.06, distracts: 0.5, feels: 'restless' },
    bladder: { name: 'Bladder', icon: 'tree', start: 0.6, low: 0.5, critical: 0.25, perHour: 0.075, distracts: 0.8, feels: 'looking for a tree' },
    bowel: { name: 'Bowel', icon: 'poop', start: 0.7, low: 0.45, critical: 0.2, perHour: 0.045, distracts: 0.8, feels: 'looking for a spot to poop' },
    fun: { name: 'Fun', icon: 'ball', start: 0.7, low: 0.45, critical: 0.15, perHour: 0.09, distracts: 0.45, feels: 'bored' },
    company: { name: 'Company', icon: 'heart', start: 0.65, low: 0.45, critical: 0.15, perHour: 0.075, distracts: 0.35, feels: 'lonely' },
  };
  const all = Object.values(NEEDS), { food, water, rest, exercise, bladder, bowel, fun } = NEEDS;
  const world = { outside: false, open: false, full: false };
  const COLORS = ['var(--good)', '#f2cf5b', '#f39a4a', '#f0605a'], WORDS = ['good', 'low', 'critical', 'empty!'];
  let ignored = 0;

  const level = (n) => (n.value <= 0.005 ? 3 : n.value < n.critical ? 2 : n.value < n.low ? 1 : 0);
  const critical = (n) => level(n) >= 2;
  const pressure = (n) => (n.value >= n.critical ? 0.2 * Math.max(0, Math.min(1, (n.low - n.value) / (n.low - n.critical))) : 1 - 0.8 * (n.value / n.critical));
  const listening = () => 0.1 + 0.9 * all.reduce((sum, n) => sum * (1 - pressure(n) * n.distracts), 1);
  const worst = () => all.filter((n) => level(n) > 0).sort((a, b) => pressure(b) - pressure(a))[0];

  // The first rule that applies wins.
  function decide() {
    const inHouse = !world.outside, reachesHouse = inHouse || world.open;
    // What can't wait
    if (level(bladder) === 3 || level(bowel) === 3) {
      const pee = bladder.value <= bowel.value;
      return inHouse ? ['sorry', pee ? 'Leaves a puddle' : 'Leaves a pile', 'He held it as long as he could. Now you have to clean up.']
        : ['relief', pee ? 'Pees on the lawn' : 'Poops on the lawn', 'Just in time. In the yard it doesn’t count as an accident.'];
    }
    if (level(rest) === 3) return ['sleep', 'Falls asleep on the spot', 'He can’t stay awake any longer, wherever he is.'];
    // What he takes care of himself
    if (!inHouse && critical(bladder)) return ['tree', 'Looks for a good tree', 'He’s outside, so he can help himself.'];
    if (!inHouse && critical(bowel)) return ['poop', 'Picks a spot in the grass', 'He’s outside, so he can help himself.'];
    if (critical(water) && world.full && reachesHouse) return ['yum', 'Goes to drink', 'His water bowl is full and he can get to it.'];
    if (critical(food) && world.full && reachesHouse) return ['yum', 'Goes to eat', 'His food bowl is full and he can get to it.'];
    if (critical(rest) && reachesHouse) return ['bed', 'Goes to his bed', 'He sleeps until he’s rested, or until something else gets critical.'];
    // Asking for help
    const out = [bladder, bowel, exercise].find(critical);
    if (inHouse && out) {
      return world.open ? [out.icon, 'Runs outside', 'A door is open, so he doesn’t have to ask.']
        : ['door', 'Scratches at the door', `He barks, howls and scratches until you open it, because he’s ${out.feels}.`];
    }
    if (critical(water) && reachesHouse) return ['water', 'Begs at the water bowl', 'It’s empty, and only you can fill it.'];
    if (critical(food) && reachesHouse) return ['food', 'Begs at the food bowl', 'It’s empty, and only you can fill it.'];
    // His own ideas
    if (critical(fun) || critical(exercise)) return ['hooray', 'Gets the zoomies', 'Too much energy, too little to do.'];
    return world.outside ? ['paws', 'Patrols the fence', 'Nothing is urgent. He may also dig a hole or watch the street.']
      : ['paws', world.open ? 'Goes exploring, inside and out' : 'Explores the house', 'Nothing is urgent. He may also follow a scent, fetch his ball or just sit.'];
  }

  for (const n of all) {
    n.value = n.start;
    const li = document.createElement('li');
    li.innerHTML = `<img src="page/icons/${n.icon}.png" alt=""><label for="need-${n.name}">${n.name}</label><input id="need-${n.name}" type="range" min="0" max="100"><small></small>`;
    [n.input, n.word] = [li.querySelector('input'), li.querySelector('small')];
    n.input.oninput = () => { n.value = n.input.value / 100; $('answer').textContent = ''; show(); };
    $('needs').append(li);
  }

  let shown = '';
  function show() {
    for (const n of all) {
      const percent = Math.round(n.value * 100), mark = (at) => `linear-gradient(var(--deep),var(--deep)) ${at * 100}% 0/2px 100% no-repeat`;
      n.input.value = percent;
      n.input.setAttribute('aria-valuetext', `${percent}%, ${WORDS[level(n)]}`);
      n.input.style.setProperty('--marks', `${mark(n.critical)},${mark(n.low)}`);
      n.input.style.setProperty('--fill', `linear-gradient(90deg,${COLORS[level(n)]} ${percent}%,#ffffff2b 0)`);
      n.word.textContent = WORDS[level(n)];
      n.word.style.color = level(n) ? COLORS[level(n)] : '';
    }
    const [icon, what, why] = decide();
    if (shown !== what + why) {
      shown = what + why;
      $('now-icon').src = `page/icons/${icon}.png`;
      $('now').textContent = what;
      $('why').textContent = why;
    }
    $('listens').textContent = `${Math.round(listening() * 100)}%`;
  }

  for (const b of document.querySelectorAll('[data-world]')) {
    b.onclick = () => {
      const on = (world[b.dataset.world] = !world[b.dataset.world]);
      b.setAttribute('aria-pressed', on);
      show();
    };
  }
  $('demo-call').onclick = () => {
    const w = worst();
    // Every call he ignores makes the next one 25% more likely to work.
    if (Math.random() <= listening() + ignored * 0.25) {
      ignored = 0;
      $('answer').textContent = w ? `He comes, even though he’s ${w.feels}.` : 'He comes right away.';
    } else {
      ignored++;
      $('answer').textContent = `He ignores you. He’s ${w.feels}. Call again: he rarely ignores you many times in a row.`;
    }
  };
  $('demo-hour').onclick = () => {
    for (const n of all) n.value = Math.max(0, n.value - n.perHour);
    $('answer').textContent = '';
    show();
  };
  show();
}
