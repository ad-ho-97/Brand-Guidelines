// 06 · Don'ts: try-it-yourself pairs (as on animations.dev). A .cmp--pair with data-demo gets the same thing twice, side by side:
// the wrong way on the left, the Headout way on the right. Nothing plays on its own; each half answers your own press or click.
// Gallery photos: cut from Karthig's screen recording (assets/donts/).
(() => {
	const clamp = (x) => Math.min(1, Math.max(0, x));
	// cubic-bezier(x1, y1, x2, y2) as a function of time 0..1 (same maths as CSS)
	const bez = (x1, y1, x2, y2) => {
		const f = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
		return (x) => {
			let lo = 0, hi = 1, t = x;
			for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (f(x1, x2, t) < x) lo = t; else hi = t; }
			return f(y1, y2, t);
		};
	};

	// the gallery: the recording's slide (measured, all four clicks within 2.6 px) vs slow in and slow out
	const GALLERY = { do: [bez(0.4, 0, 0, 1), 667], dont: [bez(0.65, 0, 0.35, 1), 1000] };
	const PHOTOS = [1, 2, 3, 4].map((k) => `motion-page/assets/donts/gal-${k}.jpg`);
	const chev = (dir) => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="${dir < 0 ? 'M7.5 2.5 4 6l3.5 3.5' : 'M4.5 2.5 8 6 4.5 9.5'}" fill="none" stroke="#444" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

	const DEMOS = {
		// Never start slowly when something enters: the photo gallery on a Headout experience page. Click Next (and Previous).
		enter: {
			build: () => `<div class="dd-gal"><div class="dd-gwin"><div class="dd-gstrip">${PHOTOS.map((src) => `<img src="${src}" alt="">`).join('')}</div></div>
				<span class="dd-gcount">1/${PHOTOS.length}</span>
				<button type="button" class="dd-gchev dd-gprev" aria-label="Previous photo" hidden>${chev(-1)}</button>
				<button type="button" class="dd-gchev dd-gnext" aria-label="Next photo">${chev(1)}</button></div>`,
			wire(side, el) {
				const [ease, ms] = GALLERY[side];
				const strip = el.querySelector('.dd-gstrip'), count = el.querySelector('.dd-gcount'), prev = el.querySelector('.dd-gprev'), next = el.querySelector('.dd-gnext');
				let pos = 0, to = 0, from = 0, t0 = 0, raf = 0;
				const step = (now) => {
					const u = clamp((now - t0) / ms);
					pos = from + (to - from) * ease(u);
					strip.style.transform = `translateX(${-strip.parentElement.offsetWidth * pos}px)`; // one photo = the card's width
					count.textContent = `${Math.round(pos) + 1}/${PHOTOS.length}`; // flips when the new photo passes halfway, as on the site
					raf = u < 1 ? requestAnimationFrame(step) : 0;
				};
				const go = (d) => {
					to = Math.min(PHOTOS.length - 1, Math.max(0, to + d));
					from = pos; t0 = performance.now(); // a click mid-slide carries on from where the strip is
					prev.hidden = to === 0;
					next.hidden = to === PHOTOS.length - 1;
					cancelAnimationFrame(raf);
					raf = requestAnimationFrame(step);
				};
				prev.addEventListener('click', () => go(-1));
				next.addEventListener('click', () => go(1));
			},
		},
		// Never block a tap while something moves: an "Aquarium" tab whose fish swims on hover (the Rive category icon's
		// 5.15 s loop, 309 frames at 60 fps, as one alpha strip). Wrong way: only the icon
		// moves, nothing can be clicked. Headout way: a click turns it purple at once and brings up a product card.
		block: {
			build: (side) => {
				const tag = side === 'do' ? 'button' : 'div'; // the wrong side is not a control at all
				// a grey mockup of a product card, bigger than the tab; only its lower part shows, the rest is cut off by the top edge
				const card = side === 'do' ? '<div class="dd-card" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' : '';
				return `<div class="dd-pick">${card}<${tag} ${side === 'do' ? 'type="button" aria-pressed="false"' : ''} class="dd-tab"><canvas width="48" height="48" aria-hidden="true"></canvas><span>Aquarium</span></${tag}></div>`;
			},
			wire(side, el) {
				const tab = el.querySelector('.dd-tab'), ctx = tab.querySelector('canvas').getContext('2d');
				const FPS = 60, N = 309, T = 48, COLS = 16; // assets/figma/aquarium-icon.webp: 16 frames a row, 48 px each
				const img = new Image();
				img.src = 'motion-page/assets/figma/aquarium-icon.webp';
				let raf = 0, reset = 0, moving = false, at = 0;
				const draw = (i) => { // the strip only holds the shape; it takes the tab's text colour (grey, purple once pressed)
					at = i;
					if (!img.complete) return;
					ctx.globalCompositeOperation = 'copy';
					ctx.drawImage(img, (i % COLS) * T, Math.floor(i / COLS) * T, T, T, 0, 0, T, T);
					ctx.globalCompositeOperation = 'source-in';
					ctx.fillStyle = getComputedStyle(tab).color;
					ctx.fillRect(0, 0, T, T);
				};
				img.decode().then(() => draw(at), () => {});
				const stop = () => { cancelAnimationFrame(raf); moving = false; draw(0); };
				const play = () => {
					clearTimeout(reset);
					if (moving) return;
					moving = true;
					const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
					let t0 = performance.now();
					const step = () => {
						let i = Math.floor(((performance.now() - t0) / 1000) * FPS);
						if (i >= N) {
							if (!tab.matches(':hover')) { stop(); later(); return; } // touch or keyboard: one loop, then rest
							t0 += (N / FPS) * 1000; i -= N; // still hovered: keep swimming
						}
						if (!still) draw(i);
						raf = requestAnimationFrame(step);
					};
					raf = requestAnimationFrame(step);
				};
				const later = () => { clearTimeout(reset); reset = setTimeout(() => { if (side === 'do') tab.setAttribute('aria-pressed', 'false'); stop(); }, 1200); };
				tab.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && play());
				tab.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') { stop(); later(); } });
				tab.addEventListener('click', (e) => {
					const card = el.querySelector('.dd-card');
					if (card && tab.getAttribute('aria-pressed') !== 'true') { // it grows out of the spot you clicked (keyboard: the tab's middle)
						const box = tab.parentElement.getBoundingClientRect(), r = tab.getBoundingClientRect();
						const x = e.detail ? e.clientX : r.left + r.width / 2, y = e.detail ? e.clientY : r.top + r.height / 2;
						card.style.transformOrigin = `${x - box.left - card.offsetLeft}px ${y - box.top - card.offsetTop}px`;
					}
					if (!moving && !tab.matches(':hover')) play(); // touch or keyboard: there was no hover to start the motion
					if (side === 'do') { tab.setAttribute('aria-pressed', 'true'); draw(at); } // wrong way: nothing answers
				});
			},
		},
		// Never run more than one spark at a time: the header's language and currency switcher. On hover the Headout way
		// plays one thing, the Rive icon (globe turns into a speech bubble). The wrong way plays the same icon and also rolls
		// the language and the currency like a lottery draw: everything moves at once.
		spark: {
			build: (side) => `<button type="button" class="dd-lang"><span class="dd-lang__icon">
				<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="8.2"/><ellipse cx="10" cy="10" rx="3.8" ry="8.2"/><path d="M2.6 6.8h14.8M2.6 13.2h14.8"/></svg>
				<canvas class="dd-lang__rive" aria-hidden="true"></canvas></span><span class="dd-roll dd-roll--lang"><span>English</span></span><i></i><span class="dd-roll dd-roll--cur"><span>INR</span></span></button>`,
			wire(side, el) {
				const btn = el.querySelector('.dd-lang'), canvas = btn.querySelector('canvas');
				const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
				const rolls = [ // box, words, how many steps before it lands (the currency lands after the language)
					[btn.querySelector('.dd-roll--lang'), ['English', 'Español', 'Français', 'Italiano', 'Deutsch', 'Polski', 'Svenska', '日本語', '한국어', 'Dansk'], 4],
					[btn.querySelector('.dd-roll--cur'), ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'JPY', 'AUD', 'CHF', 'CAD'], 5],
				];
				let rive = null, ready = false, on = false, timers = [];
				const show = () => { // the Rive icon at rest or moving
					if (!ready) return;
					const move = on && !still(); // both sides: the globe turns and the speech bubble pops out of it
					rive.reset({ artboard: 'Artboard', animations: move ? 'Timeline 3' : 'Timeline 1', autoplay: true });
					rive.resizeDrawingSurfaceToCanvas();
				};
				const roll = (box, word, ms) => { // the old word leaves upwards as the new one arrives from below
					const old = box.lastElementChild, next = document.createElement('span');
					next.textContent = word;
					[...box.children].slice(0, -1).forEach((c) => c.remove());
					box.append(next);
					const t = { duration: ms, easing: 'cubic-bezier(0.3, 0, 0.3, 1)', fill: 'forwards' };
					old.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], t);
					next.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], t);
				};
				const set = (v) => {
					if (v === on) return;
					on = v;
					btn.classList.toggle('is-on', on);
					timers.forEach(clearTimeout);
					timers = [];
					rolls.forEach(([box, words]) => { box.innerHTML = `<span>${words[0]}</span>`; });
					if (on && side === 'dont' && !still()) {
						rolls.forEach(([box, words, steps]) => {
							let n = 0;
							const step = () => {
								n++;
								const gap = 80 + 100 * (n / steps) ** 2; // a short roll that eases to a stop
								const i = (words.length - (steps - n)) % words.length; // counts up and lands back on English · INR
								roll(box, words[i], gap * 0.9);
								if (n < steps) timers.push(setTimeout(step, gap));
							};
							timers.push(setTimeout(step, 30));
						});
					}
					show();
				};
				if (window.rive) rive = new window.rive.Rive({
					src: 'motion-page/assets/rive/language_selector.riv', canvas, autoplay: false,
					artboard: 'Artboard',
					onLoad: () => { if (ready) return; ready = true; btn.classList.add('has-rive'); setTimeout(show); }, // outside the load handler: reset() inside it freezes the page
				});
				btn.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && set(true));
				btn.addEventListener('pointerleave', (e) => e.pointerType !== 'touch' && set(false));
				btn.addEventListener('click', (e) => (!btn.matches(':hover') || e.pointerType === 'touch') && set(!on)); // touch and keyboard
				btn.addEventListener('blur', () => set(false));
			},
		},
		// Never animate for its own sake: press "Check availability".
		press: {
			build: () => `<button type="button" class="dd-btn">${[...'Check availability'].map((c) => `<span aria-hidden="true">${c}</span>`).join('')}<span class="dd-sr">Check availability</span></button>`,
			wire(side, el) {
				const btn = el.querySelector('.dd-btn'), letters = btn.querySelectorAll('span[aria-hidden]');
				const down = () => {
					btn.classList.add('is-down');
					if (side === 'dont') letters.forEach((l, i) => l.animate([ // the label jumps letter by letter: motion with no job
						{ transform: 'none' }, { transform: 'translateY(-6px) rotate(-8deg)', offset: 0.25 }, { transform: 'translateY(-9px)', offset: 0.5 },
						{ transform: 'translateY(-6px) rotate(8deg)', offset: 0.75 }, { transform: 'none' }], { duration: 400, delay: i * 30 }));
				};
				const up = () => btn.classList.remove('is-down');
				btn.addEventListener('pointerdown', (e) => e.button === 0 && down());
				['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => btn.addEventListener(t, up));
				btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(); });
				btn.addEventListener('keyup', up);
				btn.addEventListener('blur', up);
			},
		},
	};

	document.querySelectorAll('.cmp--pair[data-demo]').forEach((cmp) => {
		const demo = DEMOS[cmp.dataset.demo];
		if (!demo) return;
		['dont', 'do'].forEach((side) => {
			const box = cmp.querySelector(`[data-side="${side}"]`);
			box.insertAdjacentHTML('afterbegin', `<div class="dd-view">${demo.build(side)}</div>`);
			demo.wire(side, box.firstElementChild);
		});
	});
})();
