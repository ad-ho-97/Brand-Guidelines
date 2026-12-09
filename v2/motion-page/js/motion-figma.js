// motion-figma.html: the live parts. 02 principles stage (plays Product then Brand), 06 drag-to-compare.
(() => {
	const node = (id) => document.querySelector(`[data-node-id="${id}"]`);
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* Add a spark: the brand clip is a phone recording. Expanded, it sits in the same phone frame and at the same scale
	   as the Keep it simple product phone (Figma 14127:19221), bottom-aligned so the lower half of the screen shows. */
	const SPARK = '13902:25304';
	function phoneBottom(thumb) {
		const src = (thumb.querySelector('.swap-media video') || thumb.querySelector('video'))?.getAttribute('src');
		const box = Object.assign(document.createElement('div'), { className: 'sw-phone' });
		box.innerHTML = `<div class="sw-phone__body"></div><div class="sw-phone__screen"><video src="${src}" muted loop playsinline preload="auto"></video></div><div class="sw-phone__fade"></div>`;
		return box;
	}

	function mirror(src, dst) {
		// Fill the slot edge to edge (cover, centred). A framed thumbnail (border + padding around its clip) is nudged 2% past the edge so
		// the frame's hairline gaps never show as pale bands once it is scaled up.
		const w = src.offsetWidth, h = src.offsetHeight, cs = getComputedStyle(src), framed = parseFloat(cs.paddingTop) > 0 || parseFloat(cs.borderTopWidth) > 0;
		const k = Math.max(dst.offsetWidth / w, dst.offsetHeight / h) * (framed ? 1.02 : 1);
		const box = Object.assign(document.createElement('div'), { className: 'sw-mirror' });
		Object.assign(box.style, { width: w + 'px', height: h + 'px', left: (dst.offsetWidth - w * k) / 2 + 'px', top: (dst.offsetHeight - h * k) / 2 + 'px', transform: `scale(${k})` });
		const copy = src.cloneNode(true);
		// keep each layer's clipping: some of it comes from rules keyed to the Figma ids the copy drops
		const srcAll = [src, ...src.querySelectorAll('*')], copyAll = [copy, ...copy.querySelectorAll('*')];
		copyAll.forEach((el, i) => { if (srcAll[i] && getComputedStyle(srcAll[i]).overflow !== 'visible') el.style.overflow = 'hidden'; });
		copy.querySelectorAll('.sw-layer, .swap-ctl').forEach((el) => el.remove());
		[copy, ...copy.querySelectorAll('[data-node-id], [data-swap]')].forEach((el) => { el.removeAttribute('data-node-id'); el.removeAttribute('data-swap'); });
		['role', 'tabindex', 'aria-pressed', 'aria-label'].forEach((n) => copy.removeAttribute(n));
		copy.classList.remove('sw-thumb', 'is-swapped');
		Object.assign(copy.style, { borderWidth: '0', borderRadius: '0', boxShadow: 'none' }); // the layer draws the one border (a scaled-up border would show as a pale band)
		box.append(copy);
		// copied videos start where the originals are
		const from = src.querySelectorAll('video'), to = copy.querySelectorAll('video');
		to.forEach((v, i) => { v.removeAttribute('aria-label'); if (from[i]?.currentTime) v.currentTime = from[i].currentTime; });
		return box;
	}

	/* 02 · Four principles: one stage. Scrolling picks the principle; its Product clip plays, then its Brand clip, then Product again,
	   and the Product / Brand bar under the title fills as the clip plays. The eight original slots (Figma ids in FP_SWITCH, where Edit
	   assets keeps its swaps, trims and crops) stay in .st-src, hidden; the stage shows a scaled copy of each, so a clip keeps the framing
	   of its own slot. Edit assets' buttons for a slot are moved onto that slot's copy. */
	const st = document.querySelector('.st');
	if (st && window.FP_SWITCH) {
		const steps = [...st.querySelectorAll('.st-step')], stage = st.querySelector('.st-stage'), frame = st.querySelector('.st-frame'), cap = st.querySelector('.st-cap');
		const clips = [];
		window.FP_SWITCH.forEach(([mainId, thumbId], p) => [mainId, thumbId].forEach((id, k) => {
			const slot = node(id), tab = steps[p] && steps[p].querySelectorAll('.st-tab')[k];
			if (!slot || !tab) return;
			const layer = Object.assign(document.createElement('div'), { className: 'st-layer' });
			frame.append(layer);
			clips.push({ p, k, id, slot, tab, layer, fill: tab.querySelector('.st-tab__f'), cap: tab.dataset.cap, vids: [], main: null });
		}));
		let cur = clips[0], seen = false, raf = 0, lock = 0;
		const next = () => go(clips.find((x) => x.p === cur.p && x.k === (cur.k + 1) % 2) || cur);   // Product -> Brand -> Product
		const build = (c) => {
			const phone = c.k === 1 && c.id === SPARK, ctl = c.layer.querySelector(':scope > .swap-ctl');
			let box;
			if (phone) { // the Add the magic brand clip is a phone recording: the same phone frame as in its slot, scaled to the stage
				box = Object.assign(document.createElement('div'), { className: 'st-phone' });
				Object.assign(box.style, { transform: `scale(${frame.offsetWidth / 577})` });
				box.append(phoneBottom(c.slot));
			} else box = mirror(c.slot, c.layer);
			c.layer.classList.toggle('st-layer--phone', phone);
			c.layer.replaceChildren(box);
			if (ctl) c.layer.append(ctl);
			c.vids = [...c.layer.querySelectorAll('video')];
			c.vids.forEach((v) => { v.muted = true; v.loop = true; v.playsInline = true; v.removeAttribute('autoplay'); });
			c.main = c.vids[0] || null;   // the clip that sets the pace; any other clip in the slot loops along with it
			if (c.main) {
				c.main.loop = false;
				c.main.addEventListener('ended', () => { if (cur === c) next(); });
				c.main.addEventListener('error', () => setTimeout(() => { if (cur === c) next(); }, 1500));
			}
		};
		const run = (c) => {
			c.vids.forEach((v) => { try { v.currentTime = 0; } catch (e) { /* not loaded yet: it starts from 0 anyway */ } });
			if (reduce || !seen) return;
			c.vids.forEach((v) => v.play().catch(() => {}));
		};
		const progress = () => {
			const v = cur.main;
			if (v && v.duration) cur.fill.style.transform = `scaleX(${Math.min(1, v.currentTime / v.duration)})`;
			raf = requestAnimationFrame(progress);
		};
		function go(c) {
			cur = c;
			clips.forEach((x) => {
				const on = x === c;
				x.layer.classList.toggle('is-on', on);
				x.tab.setAttribute('aria-pressed', String(on));
				if (!on) { x.vids.forEach((v) => v.pause()); x.fill.style.transform = 'scaleX(0)'; }
			});
			steps.forEach((s, i) => s.classList.toggle('is-active', i === c.p));
			if (cap.textContent !== c.cap) { cap.textContent = c.cap; cap.classList.remove('is-in'); void cap.offsetWidth; cap.classList.add('is-in'); }
			c.main && c.main.preload !== 'auto' && (c.main.preload = 'auto');
			run(c);
		}
		clips.forEach(build);
		steps.forEach((s, p) => {
			const toStep = () => { // bring a principle to the middle of the screen, where the stage sits
				const r = s.getBoundingClientRect();
				lock = performance.now() + 900;
				scrollBy({ top: r.top + r.height / 2 - innerHeight / 2, behavior: reduce ? 'auto' : 'smooth' });
			};
			s.querySelectorAll('.st-tab').forEach((tab, k) => tab.addEventListener('click', () => {
				if (p !== cur.p) toStep();
				go(clips.find((x) => x.p === p && x.k === k));
			}));
			s.addEventListener('click', (e) => { if (!e.target.closest('.st-tab') && p !== cur.p) { toStep(); go(clips.find((x) => x.p === p && x.k === 0)); } });
		});
		// the principle whose text is nearest the middle of the screen is the one playing
		let pend = 0;
		const pick = () => {
			if (performance.now() < lock) return;
			const mid = innerHeight / 2;
			let best = 0, bd = Infinity;
			steps.forEach((s, i) => { const r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
			if (best !== cur.p) go(clips.find((x) => x.p === best && x.k === 0));
		};
		addEventListener('scroll', () => { cancelAnimationFrame(pend); pend = requestAnimationFrame(pick); }, { passive: true });
		// the stage sits in the middle of the screen while its principles scroll past
		const sync = () => {
			const z = frame.getBoundingClientRect().width / frame.offsetWidth || 1;
			stage.style.top = Math.max(16 / z, (innerHeight / z - stage.offsetHeight) / 2) + 'px';
		};
		sync();
		addEventListener('resize', sync);
		// plays while the stage is on screen; pauses when it is not
		const setSeen = (on) => {
			seen = on;
			cancelAnimationFrame(raf);
			if (on) { raf = requestAnimationFrame(progress); if (!reduce) cur.vids.forEach((v) => v.play().catch(() => {})); }
			else clips.forEach((x) => x.vids.forEach((v) => v.pause()));
		};
		new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 }).observe(frame);
		document.addEventListener('visibilitychange', () => setSeen(!document.hidden && seen));
		// a clip swapped, trimmed or cropped with Edit assets shows here too
		document.addEventListener('fp:swap', () => { const keep = cur; clips.forEach(build); go(keep); });
		// Edit assets makes its buttons after this script runs: move each slot's buttons onto its copy on the stage
		let tries = 0;
		const adopt = setInterval(() => {
			clips.forEach((c) => { const ctl = c.slot.querySelector(':scope > .swap-ctl'); if (ctl) c.layer.append(ctl); });
			if (clips.every((c) => c.layer.querySelector(':scope > .swap-ctl')) || ++tries > 40) clearInterval(adopt);
		}, 250);
		go(clips[0]);
	}

	/* 06 · drag to compare: Don't on the left, Do on the right. (Pairs, .cmp--pair, show both side by side instead: no drag.) */
	document.querySelectorAll('.cmp:not(.cmp--pair)').forEach((cmp) => {
		const handle = cmp.querySelector('.cmp-handle');
		let pos = 50, jumpTimer;
		const set = (p, jump) => {
			pos = Math.min(100, Math.max(0, p));
			if (jump && !reduce) {
				cmp.classList.add('is-jump');
				clearTimeout(jumpTimer);
				jumpTimer = setTimeout(() => cmp.classList.remove('is-jump'), 220);
			}
			cmp.style.setProperty('--pos', pos + '%');
			const r = Math.round(pos);
			handle.setAttribute('aria-valuenow', r);
			handle.setAttribute('aria-valuetext', `${r}% wrong, ${100 - r}% right`);
		};
		const at = (e) => { const b = cmp.getBoundingClientRect(); return ((e.clientX - b.left) / b.width) * 100; };
		cmp.addEventListener('pointerdown', (e) => {
			if (e.button !== 0) return;
			cmp.setPointerCapture(e.pointerId);
			cmp.classList.add('is-drag');
			set(at(e), true); // a tap away from the handle glides there; then the line follows the finger 1:1
			handle.focus({ preventScroll: true });
		});
		cmp.addEventListener('pointermove', (e) => { if (cmp.classList.contains('is-drag')) set(at(e)); });
		const up = () => cmp.classList.remove('is-drag');
		cmp.addEventListener('pointerup', up);
		cmp.addEventListener('pointercancel', up);
		handle.addEventListener('keydown', (e) => {
			const step = e.shiftKey ? 10 : 5;
			const to = { ArrowLeft: pos - step, ArrowRight: pos + step, Home: 0, End: 100 }[e.key];
			if (to === undefined) return;
			e.preventDefault();
			set(to, true);
		});

		pair(cmp);
	});

	// Both sides of a compare slider play on one clock: the Do video follows the Don't video's time.
	function pair(cmp) {
		const [a, b] = ['dont', 'do'].map((s) => cmp.querySelector(`[data-side="${s}"] video`));
		if (!a || !b || a.dataset.paired === b.src) return;
		a.dataset.paired = b.src;
		const sync = () => { if (b.isConnected && Math.abs(b.currentTime - a.currentTime) > 0.04) b.currentTime = a.currentTime; };
		a.addEventListener('play', () => { sync(); b.play().catch(() => {}); });
		a.addEventListener('pause', () => b.pause());
		a.addEventListener('seeked', sync);
		a.addEventListener('timeupdate', sync);
	}

	/* 06 · Do / Don't pairs: a grey cross under the left version and a check under the right one, on the card (as on animations.dev) */
	const s06 = document.querySelector('[data-name="06 · Five things we never do"]');
	if (s06) {
		const mark = {
			dont: ['Wrong way', '<svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="currentColor"/><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>'],
			do: ['Headout way', '<svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="currentColor"/><path d="M4.8 8.3l2.1 2.1 4.3-4.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'],
		};
		s06.querySelectorAll('.cmp--pair').forEach((cmp) => {
			const slot = cmp.closest('[data-name="Clip slot"]');
			const badge = slot?.nextElementSibling?.matches('[data-name="Badge"]') ? slot.nextElementSibling : null;
			if (badge) badge.classList.add('cmp-badge-off'); // the red DON'T pill from Figma: the marks on the card say it now
			Object.entries(mark).forEach(([side, [label, svg]]) => {
				const m = Object.assign(document.createElement('span'), { className: `cmp-mark cmp-mark--${side}`, title: label, innerHTML: svg });
				m.setAttribute('role', 'img');
				m.setAttribute('aria-label', label);
				cmp.querySelector(`[data-side="${side}"]`)?.append(m);
			});
		});
		// Marks controls (shown in Edit assets mode, under the section header): size and the do / don't colours, saved for everyone
		const MK = { size: 18, do: '#1b7f3b', dont: '#b4b4b4' };
		const apply = () => { s06.style.setProperty('--mark-size', MK.size + 'px'); s06.style.setProperty('--mark-do', MK.do); s06.style.setProperty('--mark-dont', MK.dont); };
		s06.querySelector('[data-name="Section header"]')?.insertAdjacentHTML('afterend', `<div class="dd-marks" role="group" aria-label="Do and don't marks">
			<label>Mark size <input type="range" id="mk-size" min="12" max="40" step="1"><output id="mk-size-o"></output></label>
			<label>Do <input type="color" id="mk-do"></label><label>Don't <input type="color" id="mk-dont"></label></div>`);
		const sync = () => { document.getElementById('mk-size').value = MK.size; document.getElementById('mk-size-o').textContent = MK.size + ' px'; document.getElementById('mk-do').value = MK.do; document.getElementById('mk-dont').value = MK.dont; apply(); };
		sync();
		let ref = null, t = 0;
		const take = (v) => { if (!v) return; if (v.size >= 12 && v.size <= 40) MK.size = v.size; ['do', 'dont'].forEach((k) => { if (/^#[0-9a-f]{6}$/i.test(v[k])) MK[k] = v[k]; }); sync(); };
		['mk-size', 'mk-do', 'mk-dont'].forEach((id) => document.getElementById(id).addEventListener('input', (e) => {
			const k = id.slice(3); MK[k] = k === 'size' ? Number(e.target.value) : e.target.value; sync();
			clearTimeout(t); t = setTimeout(() => ref?.set({ ...MK }).catch(() => {}), 500);   // saved half a second after you stop dragging
		}));
		addEventListener('DOMContentLoaded', async () => {   // the shared store (js/store-vercel.js) loads after this file
			const db = await window.claude?.use?.('db').catch(() => null);
			if (!db) return;
			ref = db.collection('settings').doc('marks');
			db.collection('settings').onSnapshot((snap) => take(snap.docs.find((d) => d.id === 'marks')?.data()));
		});
	}

	/* Scroll to play: a clip starts from its first frame when it reaches the middle of the screen, and pauses when it leaves.
	   Brand/product swap layers play only while swapped in (handled above). Reduced motion: first frame only. */
	const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
		if (v.closest('.pa-stage')) return; // section 04 starts and stops its own phone clips
		if (v.closest('.st-stage')) return; // section 02's stage starts and stops its own clips
		if (v.closest('.sw-layer') && !v.closest('.is-swapped')) return;
		if (isIntersecting) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
	}), { rootMargin: '-20% 0px -20% 0px' }); // in the middle 60% of the screen (cropped clips are mostly hidden, so no ratio threshold)
	const watch = (v) => { if (!reduce) io.observe(v); };
	document.querySelectorAll('video').forEach(watch);

	// The 1440 frame scales down to fit narrower windows, so the page previews exactly at any width.
	// clientWidth leaves out the scrollbar, so the scaled frame fits exactly and nothing is cut off on the left.
	const fit = () => document.documentElement.style.setProperty('--fp-zoom', Math.min(1, document.documentElement.clientWidth / 1440));
	fit();
	new ResizeObserver(fit).observe(document.documentElement);

	// 03 · the easing card opens its Graph style panel below the card: it reports its height and the frame follows (null = back to 580)
	const easing = document.querySelector('.fp-easing');
	addEventListener('message', (e) => {
		if (!easing || e.source !== easing.contentWindow || !('easingHeight' in (e.data || {}))) return;
		easing.style.height = e.data.easingHeight ? e.data.easingHeight + 'px' : '';
	});

	// 05 · How the brand shows up: section 04's pill layout, one pill per brand topic. A pill shows its stage and its text.
	const bs = document.getElementById('brand-shows-up');
	if (bs) {
		const tabs = [...bs.querySelectorAll('[role="tab"]')];
		// Logo stage: scale its phone scene to the stage, as section 04 does
		const lg = document.getElementById('bs-stage-logo'), lgScene = lg?.querySelector('.lg-scene');
		if (lgScene) new ResizeObserver(() => { if (lg.clientWidth) lgScene.style.setProperty('--pa-s', lg.clientWidth / 600); }).observe(lg);
		// Portal pill: Karthig's portal clip; Portal is open on load, so it also plays when it scrolls into view
		const pclip = bs.querySelector('.pm-clip'), pv = pclip?.querySelector('video');
		if (pv && !reduce) new IntersectionObserver(([e]) => { if (e.isIntersecting && pv.offsetParent !== null) pv.play().catch(() => {}); else pv.pause(); }, { threshold: 0.3 }).observe(pclip);
		// Portal and Type share one stage (the bridge scene): the Type pill tells it to zoom into the headline
		tabs.forEach((tab) => tab.addEventListener('click', () => {
			const stageId = tab.getAttribute('aria-controls');
			tabs.forEach((t) => {
				const on = t === tab;
				t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
				bs.querySelector(`.pa-info[data-for="${t.id}"]`).hidden = !on;
			});
			if (pclip) pclip.hidden = tab.id !== 'bs-tab-portal';   // Text shares the Portal stage but shows the live scene
			bs.querySelectorAll('.pa-stage').forEach((s) => {
				const on = s.id === stageId, v = s.querySelector('video');
				s.hidden = !on;
				if (v) { if (on && !reduce && v.offsetParent !== null) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); }
			});
			if (tab.dataset.scene) document.getElementById(stageId).querySelector('iframe')?.contentWindow.postMessage({ portalScene: tab.dataset.scene }, '*');
		}));
	}

	window.FP = { watch, pair };
})();
