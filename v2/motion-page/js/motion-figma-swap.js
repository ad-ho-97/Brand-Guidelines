// Edit assets: replace or trim the clip (or image) in any slot to see the final page.
// In the claude.ai artifact, editors' swaps are saved (assets + db) and everyone sees them.
// Anyone else, or the local file, gets swaps that last only in their own tab.
(() => {
	const SLIDERS = ['13878:1995', '13878:2001', '13878:2007', '13878:2014', '13878:2020'];
	const TARGETS = [ // [Figma node id, side for sliders]
		['13877:1899'], ['13877:1910'], ['13877:1931'],
		['14127:19219'], ['13944:1874'], ['14106:18635'], ['14299:5430'],
		['14127:19221'], ['13902:25300'], ['13944:1908'], ['13902:25304'],
		...SLIDERS.flatMap((id) => [[id, 'dont'], [id, 'do']]),
	];
	const TYPES = ['video/mp4', 'video/webm', 'image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'];
	const MAX = 20 * 1024 * 1024;
	const node = (id) => document.querySelector(`[data-node-id="${id}"]`);
	const keyOf = (id, side) => id.replace(/\D+/g, '-') + (side ? '-' + side : '');
	const CTL = '<button type="button" class="rep">Replace</button><button type="button" class="alt trm">Trim</button><button type="button" class="alt crp">Crop</button><button type="button" class="alt rst" hidden>Reset</button>';

	let assets = null, db = null, busy = false;
	const slots = new Map(); // key -> {box, host, id, ctl, local}
	const applied = new Map(); // key -> src currently shown
	const CROP = new Map(); // cropId(key, src) -> {x, y, w, h}: the part of the picture the slot shows, in fractions of the picture

	/* ---------- toolbar ---------- */
	const bar = document.createElement('div');
	bar.className = 'swap-bar';
	bar.innerHTML = '<span class="swap-msg" aria-live="polite"></span><button type="button" class="swap-toggle" aria-pressed="false">Edit assets</button>';
	document.body.append(bar);
	const msg = bar.querySelector('.swap-msg'), toggle = bar.querySelector('.swap-toggle');
	const say = (t) => (msg.textContent = t);
	const input = Object.assign(document.createElement('input'), { type: 'file', accept: TYPES.join(','), hidden: true });
	document.body.append(input);
	toggle.addEventListener('click', () => {
		const on = !document.body.classList.contains('swap-on');
		document.body.classList.toggle('swap-on', on);
		toggle.setAttribute('aria-pressed', String(on));
		toggle.textContent = on ? 'Done' : 'Edit assets';
		toggle.classList.toggle('alt', on);
		say(on ? (saved() ? 'Pick a slot to replace, trim or crop its clip. Everyone with the link sees your changes.' : 'Pick a slot to replace, trim or crop its clip. Only you see these changes, until you reload.') : '');
	});
	const saved = () => !!(assets && db);

	/* ---------- slots ---------- */
	TARGETS.forEach(([id, side]) => {
		const el = node(id);
		if (!el) return console.warn('swap: no node', id);
		const box = side ? el.querySelector(`[data-side="${side}"]`) : el; // where the new media goes
		const host = side ? el.querySelector('.cmp') : el; // where the buttons go
		const key = keyOf(id, side);
		box.dataset.swap = key;
		const ctl = document.createElement('div');
		ctl.className = 'swap-ctl';
		if (side) Object.assign(ctl.style, side === 'dont' ? { top: 'auto', bottom: '8px', right: 'auto', left: '8px' } : { top: 'auto', bottom: '8px' });
		ctl.innerHTML = CTL;
		// keep clicks on the buttons from dragging the slider or flipping the brand switch
		['pointerdown', 'click', 'keydown'].forEach((t) => ctl.addEventListener(t, (e) => e.stopPropagation()));
		ctl.querySelector('.rep').addEventListener('click', () => pick(key));
		ctl.querySelector('.trm').addEventListener('click', () => openTrim(key));
		ctl.querySelector('.crp').addEventListener('click', () => openCrop(key));
		ctl.querySelector('.rst').addEventListener('click', () => reset(key));
		host.append(ctl);
		slots.set(key, { key, box, id, ctl });
		syncBtns(slots.get(key));
	});
	// the clip a slot shows: the swapped-in one, else the original (not the brand/product switch copies)
	function vidOf(s) {
		if (s.video) return s.video;
		const m = s.box.querySelector(':scope > .swap-media');
		return m ? m.querySelector('video') : [...s.box.querySelectorAll('video')].find((v) => !v.closest('.sw-layer'));
	}
	// Trim shows only when the slot plays a clip (never opens the file picker); Crop shows on any clip or picture
	function syncBtns(s) {
		if (s.sync) return s.sync();
		if (s.shared) return paSync();
		const t = target(s);
		s.ctl.querySelector('.trm').hidden = !vidOf(s);
		s.ctl.querySelector('.crp').hidden = !t;
		s.ctl.querySelector('.rst').hidden = !applied.has(s.key) && !cropOf(s);
	}

	/* 04 · How the product answers you: one shared phone that swaps four clips (press, nav, reveal, pay) by tab.
	   One set of buttons on the phone acts on the clip that is showing; each clip is its own slot (pa-press, pa-nav, ...). */
	const paStage = document.getElementById('pa-stage-phone');
	const paCtl = document.createElement('div');
	function paNow() {   // the slot key of the clip on screen, or null (e.g. the Loading tab)
		if (!paStage || paStage.hidden) return null;
		const st = paStage.dataset.state, f = st === 'reveal' ? (paStage.dataset.variant === 'pay' ? 'pay' : 'reveal') : st;
		return slots.has('pa-' + f) ? 'pa-' + f : null;
	}
	function paSync() {
		const key = paNow();
		paCtl.style.visibility = key ? '' : 'hidden';
		if (key) paCtl.querySelector('.rst').hidden = !applied.has(key) && !cropOf(slots.get(key));
	}
	if (paStage) {
		paStage.dataset.swap = 'pa';
		paCtl.className = 'swap-ctl';
		paCtl.innerHTML = CTL;
		['pointerdown', 'click', 'keydown'].forEach((t) => paCtl.addEventListener(t, (e) => e.stopPropagation()));
		paCtl.querySelector('.rep').addEventListener('click', () => paNow() && pick(paNow()));
		paCtl.querySelector('.trm').addEventListener('click', () => paNow() && openTrim(paNow()));
		paCtl.querySelector('.crp').addEventListener('click', () => paNow() && openCrop(paNow()));
		paCtl.querySelector('.rst').addEventListener('click', () => paNow() && reset(paNow()));
		paStage.append(paCtl);
		paStage.querySelectorAll('.pa-phone__video[data-for]').forEach((v) => slots.set('pa-' + v.dataset.for, { key: 'pa-' + v.dataset.for, box: v, video: v, orig: v.getAttribute('src'), ctl: paCtl, shared: true }));
		new MutationObserver(paSync).observe(paStage, { attributes: true, attributeFilter: ['data-state', 'data-variant', 'hidden'] });
		paSync();
	}

	/* 03 · the easing card (an iframe): Standard / Enter / Exit / Magic each get a slot (ease-standard, ...). The scenes are built live,
	   so a slot starts empty; a clip put in it covers that tab's scene, and Reset brings the live scene back. One set of buttons sits on
	   the scene and acts on the tab that is showing. The slot boxes are made here so saved swaps land before the lazy iframe loads. */
	const card = document.querySelector('.fp-easing');
	const KINDS = ['standard', 'enter', 'exit', 'magic'];
	const easeCtl = document.createElement('div');
	let easeDoc = null;
	const easeNow = () => easeDoc?.querySelector('#kinds [aria-pressed="true"]')?.dataset.kind || null;
	function easeSync() {
		const k = easeNow();
		KINDS.forEach((n) => { const b = slots.get('ease-' + n).box; b.hidden = n !== k || !b.querySelector(':scope > .swap-media'); });
		easeCtl.style.visibility = k ? '' : 'hidden';
		if (!k) return;
		const s = slots.get('ease-' + k);
		easeCtl.querySelector('.rst').hidden = !applied.has(s.key) && !cropOf(s);
		easeCtl.querySelector('.trm').hidden = !vidOf(s);   // a live scene has nothing to trim; a clip put in its place does
		easeCtl.querySelector('.crp').hidden = !target(s);   // the live scene can't be cropped; a clip or picture put in its place can
		const st = easeDoc.getElementById('stage').getBoundingClientRect();   // the buttons sit on the scene's bottom-left corner
		Object.assign(easeCtl.style, { left: card.offsetLeft + st.left + 12 + 'px', top: card.offsetTop + st.bottom - 40 + 'px', right: 'auto' });
	}
	if (card) {
		easeCtl.className = 'swap-ctl';
		easeCtl.innerHTML = CTL;
		['pointerdown', 'click', 'keydown'].forEach((t) => easeCtl.addEventListener(t, (e) => e.stopPropagation()));
		const now = () => easeNow() && 'ease-' + easeNow();
		easeCtl.querySelector('.rep').addEventListener('click', () => now() && pick(now()));
		easeCtl.querySelector('.trm').addEventListener('click', () => now() && openTrim(now()));
		easeCtl.querySelector('.crp').addEventListener('click', () => now() && openCrop(now()));
		easeCtl.querySelector('.rst').addEventListener('click', () => now() && reset(now()));
		card.parentElement.append(easeCtl);
		KINDS.forEach((n) => {
			const box = document.createElement('div');
			box.className = 'ease-slot';
			box.hidden = true;
			slots.set('ease-' + n, { key: 'ease-' + n, box, ctl: easeCtl, sync: easeSync });
		});
		const attach = () => {
			const doc = card.contentDocument, stage = doc?.getElementById('stage');
			if (!stage) return;
			easeDoc = doc;
			if (!doc.getElementById('ease-slot-css')) doc.head.insertAdjacentHTML('beforeend', `<style id="ease-slot-css">
				.ease-slot { position: absolute; inset: 0; z-index: 40; background: var(--g100); }
				.ease-slot[hidden] { display: none; }
				.ease-slot .swap-media { position: absolute; inset: 0; }
				.ease-slot video, .ease-slot img { width: 100%; height: 100%; display: block; object-fit: contain; }</style>`);
			KINDS.forEach((n) => stage.append(slots.get('ease-' + n).box));
			new MutationObserver(easeSync).observe(doc.getElementById('kinds'), { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
			easeSync();
		};
		card.addEventListener('load', attach);
		attach();
		new ResizeObserver(() => easeDoc && easeSync()).observe(card);
		addEventListener('resize', () => easeDoc && easeSync());
	}

	/* Any other clip or live scene on the page (one added later, or outside the slots above) gets the same buttons on its own box.
	   A clip swaps its source in place; a live scene (iframe) gets a layer over it that shows the replacement. Several can share one
	   stage (05's tabs), so each set of buttons only shows while its own clip or scene is the one on top (see genSync). */
	const gens = [];
	document.querySelectorAll('video[src], iframe[src]:not(.fp-easing)').forEach((v) => {
		if (v.closest('[data-swap]:not([data-swap-gen]), .sw-layer, .swap-media, .trim, .sw-mirror, .st-stage')) return;   // .st-stage: copies of 02's slots, which have their own buttons
		const scene = v.tagName === 'IFRAME';
		const key = (scene ? 'f-' : 'v-') + v.getAttribute('src').split('?')[0].split('/').pop().replace(/[^\w.-]+/g, '-').slice(-80);
		if (slots.has(key)) return;
		const host = v.closest('[data-swap-host]') || v.parentElement;   // a clip inside a phone mockup puts its buttons on the stage
		if (getComputedStyle(host).position === 'static') host.style.position = 'relative';   // so the buttons sit on it
		host.dataset.swap = key; host.dataset.swapGen = '';
		const box = scene ? Object.assign(document.createElement('div'), { className: 'swap-scene' }) : v;
		if (scene) v.after(box);
		const ctl = document.createElement('div');
		ctl.className = 'swap-ctl';
		ctl.innerHTML = CTL;
		['pointerdown', 'click', 'keydown'].forEach((t) => ctl.addEventListener(t, (e) => e.stopPropagation()));
		ctl.querySelector('.rep').addEventListener('click', () => pick(key));
		ctl.querySelector('.trm').addEventListener('click', () => openTrim(key));
		ctl.querySelector('.crp').addEventListener('click', () => openCrop(key));
		ctl.querySelector('.rst').addEventListener('click', () => reset(key));
		host.append(ctl);
		slots.set(key, scene ? { key, box, ctl, scene: true } : { key, box: v, video: v, orig: v.getAttribute('src'), ctl });
		gens.push({ el: v, box, ctl, host });
		syncBtns(slots.get(key));   // a scene shows Trim and Crop only once a clip or picture has replaced it
	});
	// show a set of buttons only while its clip or scene is visible and not covered by another one (05's Portal clip over the
	// bridge scene); sets that share a stage stack down from the top
	const ownerOf = (el) => el && gens.find((o) => o.el === el || o.box.contains(el));
	function genSync() {
		if (!document.body.classList.contains('swap-on')) return;
		const n = new Map();
		gens.forEach((g) => {
			const r = g.el.getBoundingClientRect();
			let on = g.el.checkVisibility() && r.width > 0;
			if (on && r.bottom > 0 && r.top < innerHeight) on = [[0.3, 0.3], [0.7, 0.7], [0.3, 0.7], [0.7, 0.3]].some(([x, y]) => {
				const o = ownerOf(document.elementFromPoint(r.left + r.width * x, r.top + r.height * y));
				return !o || o === g;   // on top, or under page furniture (a toggle, a slider), not under another clip
			});
			g.ctl.style.display = on ? '' : 'none';
			if (on) { const i = n.get(g.host) || 0; n.set(g.host, i + 1); g.ctl.style.top = 8 + i * 36 + 'px'; }
		});
	}
	setInterval(genSync, 300);

	function show(key, rec) { // rec: {src, kind} or null
		const s = slots.get(key);
		if (!s) return;
		if ((rec?.src ?? null) === (applied.get(key) ?? null)) return;
		if (s.video) {   // section 04: the clip element stays (its tab logic plays it); only its source changes
			const v = s.video, src = rec?.src ?? s.orig, playing = !v.paused;
			if (v.getAttribute('src') !== src) { v.src = src; v.load(); if (playing) v.play().catch(() => {}); }
			rec ? applied.set(key, rec.src) : applied.delete(key);
			applyCrop(key);
			document.dispatchEvent(new Event('fp:swap'));
			return;
		}
		s.box.querySelector(':scope > .swap-media')?.remove();
		if (rec) {
			s.box.append(media(rec));
			s.box.querySelectorAll(':scope > .swap-media video').forEach((v) => (s.scene ? v.play().catch(() => {}) : window.FP?.watch(v)));   // a scene's stage plays it like the live scene would
			const cmp = s.box.closest('.cmp');
			if (cmp) window.FP?.pair(cmp);
		}
		rec ? applied.set(key, rec.src) : applied.delete(key);
		applyCrop(key);
		document.dispatchEvent(new Event('fp:swap'));
	}
	function media({ src, kind }) {
		const wrap = document.createElement('div');
		wrap.className = 'swap-media';
		const m = document.createElement(kind === 'video' ? 'video' : 'img');
		if (kind === 'video') Object.assign(m, { muted: true, loop: true, playsInline: true, preload: 'metadata' });
		else m.alt = '';
		m.src = src;
		wrap.append(m);
		return wrap;
	}

	/* ---------- replace / reset ---------- */
	let pending = null;
	function pick(key) { if (busy) return; pending = key; input.value = ''; input.click(); }
	input.addEventListener('change', async () => {
		const file = input.files[0], key = pending;
		if (!file || !key) return;
		const kind = file.type.startsWith('video/') ? 'video' : 'image';
		if (!TYPES.includes(file.type)) return say(`${file.name} can't play in a browser page. Export it as MP4, WebM, PNG, JPG, GIF or WebP.`);
		if (slots.get(key)?.video && kind !== 'video') return say('This phone plays clips. Pick an MP4 or WebM.');
		if (!saved()) {
			show(key, { src: URL.createObjectURL(file), kind });
			say(`Swapped in ${file.name}. Only you see it.`);
			return;
		}
		if (file.size > MAX) return say(`${file.name} is ${(file.size / 1048576).toFixed(1)} MB. Compress it under 20 MB, then try again.`);
		const btn = slots.get(key).ctl.querySelector('.rep');
		busy = true; btn.textContent = 'Uploading…'; btn.classList.add('busy');
		try {
			const up = await assets.upload(file, { type: file.type });
			const ref = db.collection('swaps').doc(key);
			const old = await ref.get();
			await ref.set({ asset: up.id, kind, name: file.name.slice(0, 120) });
			show(key, { src: up.url, kind });
			say(`Swapped in ${file.name} for everyone.`);
			const prev = old.exists && old.data().asset;
			if (prev && prev !== up.id) assets.delete(prev).catch(() => {}); // the replaced upload is no longer used
		} catch (e) {
			say(({ too_large: 'That file is over 20 MB. Compress it and try again.', unsupported_type: "That file type can't be stored. Export it as MP4 or PNG.", quota_or_state: 'Storage for this page is full. Reset a few swaps first.', rate_limited: 'Too many uploads at once. Wait a moment and try again.' })[e?.code] || "The upload didn't go through. Try again.");
		} finally {
			busy = false; btn.textContent = 'Replace'; btn.classList.remove('busy');
		}
	});
	async function reset(key) {
		const ids = [...CROP.keys()].filter((id) => id.startsWith(key + '~'));   // Reset clears the slot's crops too
		if (ids.length) {
			ids.forEach((id) => CROP.delete(id));
			applyCrop(key);
			document.dispatchEvent(new Event('fp:swap'));
			if (saved()) ids.forEach((id) => db.collection('crops').doc(id).delete().catch(() => {}));
			if (!applied.has(key)) return say(saved() ? 'Back to the original framing for everyone.' : 'Back to the original framing.');
		}
		const src = applied.get(key);
		if (src?.startsWith('blob:')) URL.revokeObjectURL(src);
		show(key, null);
		if (!saved() || src?.startsWith('blob:')) return say('Back to the original clip.');
		try {
			const ref = db.collection('swaps').doc(key);
			const old = await ref.get();
			await ref.delete();
			if (old.exists && old.data().asset) assets.delete(old.data().asset).catch(() => {});
			say('Back to the original clip for everyone.');
		} catch { say("Couldn't reset for everyone. Try again."); }
	}

	/* ---------- trim: a clip plays only the parts you keep ---------- */
	// Nothing is re-encoded: a trim is a list of kept parts in seconds, and playing clips hop over the cut sections.
	// shortcut: a hop is a seek, so a cut can show one late frame on slow machines; bake the edit in a video app for final files.
	const TRIM = new Map(); // clip src -> [[start, end], ...], sorted
	const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
	const srcOf = (v) => v.getAttribute('src') || '';
	function hop(v, segs) { // inside a kept part: carry on; in a cut: jump to the next part; past the last: back to the first
		const t = v.currentTime;
		if (segs.some(([a, b]) => t >= a - 0.05 && t < b)) return;
		const next = segs.find(([a]) => a > t);
		if (next) v.currentTime = next[0];
		else if (v.loop) v.currentTime = segs[0][0];
		else { v.pause(); v.dispatchEvent(new Event('ended')); }   // a clip that plays once (section 04's payment) ends where the kept part ends
	}
	(function tick() {
		if (TRIM.size) [...document.querySelectorAll('video'), ...(easeDoc?.querySelectorAll('.ease-slot video') || [])].forEach((v) => {
			const segs = !v.paused && !v.closest('.trim') && TRIM.get(srcOf(v)); // copies in the brand switch share the src, so they follow too
			if (segs) hop(v, segs);
		});
		requestAnimationFrame(tick);
	})();

	const ed = document.createElement('div');
	ed.className = 'trim';
	ed.hidden = true;
	ed.innerHTML = `<div class="trim__card" role="dialog" aria-modal="true" aria-labelledby="trim-title">
		<div class="trim__head"><b id="trim-title">Trim clip</b><span class="trim__sum"></span></div>
		<div class="trim__stage"><video muted playsinline preload="auto"></video></div>
		<div class="trim__bar"><button type="button" class="trim__play">Play</button><span class="trim__time"></span><span class="sp"></span>
			<button type="button" class="alt trim__split">Split at playhead · S</button><button type="button" class="alt trim__cut">Cut selected part · ⌫</button><button type="button" class="alt trim__all">Use whole clip</button></div>
		<div class="trim__tl" aria-label="Timeline: drag a part's edges to set its in and out, click to move the playhead"><canvas></canvas><div class="trim__segs"></div><div class="trim__line"></div></div>
		<p class="trim__msg" aria-live="polite">Drag a part's edges to set where it starts and ends. To remove a section in the middle, split before and after it, then cut it.</p>
		<div class="trim__foot"><span class="sp"></span><button type="button" class="alt trim__cancel">Cancel</button><button type="button" class="trim__save">Save trim</button></div>
	</div>`;
	document.body.append(ed);
	const $ = (s) => ed.querySelector(s);
	const ev = $('video'), tl = $('.trim__tl'), segBox = $('.trim__segs'), line = $('.trim__line'), strip = $('canvas'), playBtn = $('.trim__play');
	const HINT = $('.trim__msg').textContent, hint = (t) => ($('.trim__msg').textContent = t || HINT);
	let cur = null, drag = null; // cur: {key, src, dur, segs, sel, opener}

	function openTrim(key) {
		const v = vidOf(slots.get(key));
		if (!v) return;
		cur = { key, src: srcOf(v), dur: 0, segs: null, sel: 0, opener: document.activeElement };
		ev.onloadedmetadata = () => {
			cur.dur = ev.duration;
			cur.segs = (TRIM.get(cur.src) || [[0, ev.duration]]).map((p) => [...p]);
			ev.currentTime = cur.segs[0][0];
			render(); film(cur.src); loop();
		};
		ev.src = cur.src;
		ed.hidden = false;
		hint();
		$('.trim__save').focus();
	}
	function render() {
		const { dur, segs, sel } = cur, pct = (t) => (t / dur) * 100 + '%';
		const gaps = [], ends = [0, ...segs.flat(), dur];
		for (let i = 0; i < ends.length; i += 2) if (ends[i + 1] - ends[i] > 0.001) gaps.push([ends[i], ends[i + 1]]);
		segBox.innerHTML = gaps.map(([a, b]) => `<div class="trim__gap" style="left:${pct(a)};width:${pct(b - a)}"></div>`).join('') +
			segs.map(([a, b], i) => `<div class="trim__seg${i === sel ? ' on' : ''}" data-i="${i}" style="left:${pct(a)};width:${pct(b - a)}"><i class="h" data-e="0"></i><i class="h" data-e="1"></i></div>`).join('');
		const kept = segs.reduce((n, [a, b]) => n + b - a, 0);
		$('.trim__sum').textContent = `${segs.length} part${segs.length > 1 ? 's' : ''} · keeps ${kept.toFixed(1)} s of ${dur.toFixed(1)} s`;
		$('.trim__cut').disabled = segs.length < 2;
	}
	function loop() {
		if (!cur?.dur) return;
		if (!ev.paused) hop(ev, cur.segs);
		line.style.left = (ev.currentTime / cur.dur) * 100 + '%';
		$('.trim__time').textContent = `${ev.currentTime.toFixed(2)} s`;
		requestAnimationFrame(loop);
	}
	async function film(src) { // a strip of frames along the timeline
		const g = strip.getContext('2d');
		strip.width = tl.clientWidth * 2; strip.height = tl.clientHeight * 2;
		g.clearRect(0, 0, strip.width, strip.height);
		const fv = Object.assign(document.createElement('video'), { muted: true, preload: 'auto', src });
		await new Promise((r) => { fv.onloadeddata = r; fv.onerror = r; });
		const fw = (strip.height * fv.videoWidth) / fv.videoHeight, n = fw > 0 ? Math.ceil(strip.width / fw) : 0;
		for (let i = 0; i < n && cur?.src === src; i++) {
			fv.currentTime = ((i + 0.5) / n) * fv.duration;
			await new Promise((r) => (fv.onseeked = r));
			g.drawImage(fv, i * fw, 0, fw, strip.height);
		}
		fv.removeAttribute('src'); fv.load();
	}
	const tAt = (e) => { const r = tl.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width) * cur.dur; };
	function move(e) {
		const t = tAt(e);
		if (!drag.edge) { ev.currentTime = t; return; }
		const s = cur.segs, i = drag.i, seg = s[i], MIN = 0.1; // a part can't cross its neighbours or shrink under 0.1 s
		if (drag.edge === 'in') seg[0] = clamp(t, i ? s[i - 1][1] : 0, seg[1] - MIN);
		else seg[1] = clamp(t, seg[0] + MIN, i < s.length - 1 ? s[i + 1][0] : cur.dur);
		ev.currentTime = seg[drag.edge === 'in' ? 0 : 1];
		render();
	}
	tl.addEventListener('pointerdown', (e) => {
		if (!cur?.dur || e.button !== 0) return;
		tl.setPointerCapture(e.pointerId);
		ev.pause();
		const sg = e.target.closest('.trim__seg'), h = e.target.closest('.h');
		if (sg) cur.sel = +sg.dataset.i;
		drag = h ? { i: +sg.dataset.i, edge: h.dataset.e === '0' ? 'in' : 'out' } : {};
		move(e); render();
	});
	tl.addEventListener('pointermove', (e) => drag && move(e));
	['pointerup', 'pointercancel'].forEach((t) => tl.addEventListener(t, () => (drag = null)));

	function split() {
		const t = ev.currentTime, i = cur.segs.findIndex(([a, b]) => t > a + 0.1 && t < b - 0.1);
		if (i < 0) return hint('Move the playhead inside a part to split it there.');
		const [a, b] = cur.segs[i];
		cur.segs.splice(i, 1, [a, t], [t, b]);
		cur.sel = i + 1;
		hint('Split. Select a part and cut it to remove it.'); render();
	}
	function cut() {
		if (cur.segs.length < 2) return hint('Keep at least one part. Drag its edges to shorten it.');
		cur.segs.splice(cur.sel, 1);
		cur.sel = Math.min(cur.sel, cur.segs.length - 1);
		hint('Cut. That section is skipped now.'); render();
	}
	const togglePlay = () => (ev.paused ? ev.play().catch(() => {}) : ev.pause());
	ev.addEventListener('play', () => (playBtn.textContent = 'Pause'));
	ev.addEventListener('pause', () => (playBtn.textContent = 'Play'));
	playBtn.addEventListener('click', togglePlay);
	$('.trim__split').addEventListener('click', () => cur?.dur && split());
	$('.trim__cut').addEventListener('click', () => cur?.dur && cut());
	$('.trim__all').addEventListener('click', () => { if (!cur?.dur) return; cur.segs = [[0, cur.dur]]; cur.sel = 0; hint(); render(); });
	$('.trim__cancel').addEventListener('click', () => closeTrim(false));
	$('.trim__save').addEventListener('click', () => closeTrim(true));
	ed.addEventListener('click', (e) => { if (e.target === ed) closeTrim(false); });
	ed.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') return closeTrim(false);
		if (!cur?.dur || e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
		const step = e.shiftKey ? 1 : 1 / 30;
		const act = { ' ': togglePlay, s: split, S: split, Backspace: cut, Delete: cut,
			ArrowLeft: () => { ev.pause(); ev.currentTime = clamp(ev.currentTime - step, 0, cur.dur); },
			ArrowRight: () => { ev.pause(); ev.currentTime = clamp(ev.currentTime + step, 0, cur.dur); } }[e.key];
		if (act) { e.preventDefault(); act(); }
	});
	function closeTrim(save) {
		const c = cur;
		cur = null; drag = null;
		ev.onloadedmetadata = null; ev.pause(); ev.removeAttribute('src'); ev.load();
		ed.hidden = true;
		c?.opener?.focus?.();
		if (save && c?.dur) saveTrim(c);
	}
	const trimId = (key, src) => key + '~' + src.split('/').pop().replace(/[^\w.-]/g, '-').slice(-120);
	async function saveTrim({ key, src, dur, segs }) {
		const whole = segs.length === 1 && segs[0][0] < 0.05 && segs[0][1] > dur - 0.05;
		whole ? TRIM.delete(src) : TRIM.set(src, segs);
		const what = whole ? 'Back to the whole clip' : 'Trim saved';
		if (!saved() || src.startsWith('blob:')) return say(`${what}. Only you see it.`);
		try {
			const ref = db.collection('trims').doc(trimId(key, src));
			await (whole ? ref.delete() : ref.set({ src, segs: segs.map(([a, b]) => ({ a, b })) }));
			say(`${what} for everyone.`);
		} catch { say(`${what}, but only you see it: it couldn't be shared. Try again.`); }
	}

	/* ---------- crop: a slot shows only the part of the picture you frame ---------- */
	// Nothing is re-encoded: the clip or picture is sized and placed inside its box from the crop (the box clips it), so it can zoom in
	// or show what object-fit: cover hid. The frame keeps the box's shape, so nothing stretches. A crop is per slot and per clip, like a trim.
	// A slot built from several pictures (a phone mock, a billboard) is cropped as one scene: its layers zoom and move together.
	function cropId(key, src) { return key + '~' + src.split('/').pop().replace(/[^\w.-]/g, '-').slice(-120); }
	function target(s) { // what Crop acts on: {el, frame, src, scene}, or null for a live scene (nothing to crop yet)
		const sm = s.box.querySelector(':scope > .swap-media > video, :scope > .swap-media > img');
		if (sm) return { el: sm, frame: sm.parentElement, src: sm.getAttribute('src') || '' };
		if (s.video) return { el: s.video, frame: s.video.parentElement, src: s.video.getAttribute('src') || '' };
		if (!s.id) return null;   // easing card tab: its live scene
		if (s.box.closest('.cmp')) { const d = s.box.querySelector(':scope > video, :scope > img'); return d && { el: d, frame: s.box, src: d.getAttribute('src') || '' }; }
		const ms = [...s.box.querySelectorAll('video, img')].filter((m) => !m.closest('.sw-layer, .swap-ctl'));
		if (ms.length === 1) return { el: ms[0], frame: s.box, src: ms[0].getAttribute('src') || '' };
		return ms.length ? { el: s.box, frame: s.box, src: 'scene', scene: true } : null;
	}
	function cropOf(s) { const t = target(s); return t ? CROP.get(cropId(s.key, t.src)) : null; }
	function pad(el) { // an element's padding box on screen
		const r = el.getBoundingClientRect(), k = el.offsetWidth ? r.width / el.offsetWidth : 1;
		return { left: r.left + el.clientLeft * k, top: r.top + el.clientTop * k, width: el.clientWidth * k, height: el.clientHeight * k };
	}
	function setStyle(el, props) { if (!('cropStyle' in el.dataset)) el.dataset.cropStyle = el.getAttribute('style') || ''; Object.assign(el.style, props); }
	function unstyle(el) { const o = el.dataset.cropStyle; delete el.dataset.cropStyle; o ? el.setAttribute('style', o) : el.removeAttribute('style'); }
	function applyCrop(key) {
		const s = slots.get(key);
		if (!s) return;
		// undo the last crop (not inside the brand switch copies: those are re-copied from the slot)
		[s.box, ...s.box.querySelectorAll('[data-crop-style]')].forEach((el) => { if ('cropStyle' in el.dataset && !el.closest('.sw-layer')) unstyle(el); });
		const t = target(s), c = t && CROP.get(cropId(key, t.src));
		if (c) {
			if (t.frame !== s.video?.parentElement && getComputedStyle(t.frame).overflow === 'visible') setStyle(t.frame, { overflow: 'hidden' });
			if (t.scene) {
				const b = pad(t.el), k = b.width / (t.el.clientWidth || 1), z = 1 / c.w, W = t.el.clientWidth, H = t.el.clientHeight;
				const kids = [...t.el.children].filter((el) => !el.matches('.swap-ctl, .sw-layer, .swap-media'));
				kids.map((el) => [el, el.getBoundingClientRect()]).forEach(([el, r]) => setStyle(el, {   // every layer scales about the box's corner
					transformOrigin: `${-(r.left - b.left) / k}px ${-(r.top - b.top) / k}px`, transform: `translate(${-c.x * W * z}px, ${-c.y * H * z}px) scale(${z})` }));
			} else {
				let f = [0, 0, 1, 1]; // the frame inside the media's containing box, in fractions of it
				const cb = t.el.offsetParent;
				if (cb && cb !== t.frame) { const a = pad(cb), b = pad(t.frame); if (a.width && b.width) f = [(b.left - a.left) / a.width, (b.top - a.top) / a.height, b.width / a.width, b.height / a.height]; }
				const [fx, fy, fw, fh] = f, pc = (n) => n * 100 + '%';
				setStyle(t.el, { position: 'absolute', left: pc(fx - (c.x * fw) / c.w), top: pc(fy - (c.y * fh) / c.h), width: pc(fw / c.w), height: pc(fh / c.h),
					right: 'auto', bottom: 'auto', margin: '0', maxWidth: 'none', maxHeight: 'none', objectFit: 'cover', objectPosition: '50% 50%' });
			}
		}
		syncBtns(s);
	}
	function fitOf({ el, frame }, nW, nH) { // how the slot frames the picture without a crop, in fractions of the picture
		const keep = el.getAttribute('style');
		if ('cropStyle' in el.dataset) el.dataset.cropStyle ? el.setAttribute('style', el.dataset.cropStyle) : el.removeAttribute('style');
		const cs = getComputedStyle(el), m = el.getBoundingClientRect(), f = pad(frame), k = el.offsetWidth ? m.width / el.offsetWidth : 1;
		keep === null ? el.removeAttribute('style') : el.setAttribute('style', keep);
		let cw = m.width, ch = m.height;
		if (cs.objectFit === 'cover' || cs.objectFit === 'contain') { const z = Math[cs.objectFit === 'cover' ? 'max' : 'min'](m.width / nW, m.height / nH); cw = nW * z; ch = nH * z; }
		// shortcut: object-fit none / scale-down are read as fill; nothing on the page uses them
		const [px, py] = cs.objectPosition.split(' ').map((v, i) => (v.endsWith('%') ? (parseFloat(v) / 100) * ((i ? m.height - ch : m.width - cw)) : (parseFloat(v) || 0) * k));
		if (!f.width || !cw || !ch) return null;
		return { x: (f.left - m.left - px) / cw, y: (f.top - m.top - py) / ch, w: f.width / cw, h: f.height / ch };
	}

	const ce = document.createElement('div');
	ce.className = 'trim crop';
	ce.hidden = true;
	ce.innerHTML = `<div class="trim__card" role="dialog" aria-modal="true" aria-labelledby="crop-title">
		<div class="trim__head"><b id="crop-title">Crop</b><span class="trim__sum"></span></div>
		<div class="crop__stage"><div class="crop__view"><div class="crop__box" tabindex="0" role="group" aria-label="Crop frame. Arrow keys move it, plus and minus zoom."><i data-c="nw"></i><i data-c="ne"></i><i data-c="sw"></i><i data-c="se"></i></div></div></div>
		<div class="trim__bar"><button type="button" class="crop__play">Play</button><input type="range" class="crop__scrub" min="0" max="1000" value="0" aria-label="Frame of the clip"><span class="trim__time"></span><span class="sp"></span>
			<button type="button" class="alt" data-p="fit">Fit</button><button type="button" class="alt" data-p="fill">Fill</button><button type="button" class="alt" data-p="all">Show whole frame</button></div>
		<p class="trim__msg" aria-live="polite"></p>
		<div class="trim__foot"><span class="sp"></span><button type="button" class="alt crop__cancel">Cancel</button><button type="button" class="crop__save">Save crop</button></div>
	</div>`;
	document.body.append(ce);
	const c$ = (q) => ce.querySelector(q);
	const cView = c$('.crop__view'), cBox = c$('.crop__box'), cPlay = c$('.crop__play'), cScrub = c$('.crop__scrub');
	const CHINT = "Drag the frame to move it, drag a corner to zoom. It keeps this slot's shape, so nothing stretches. Fit is how the slot frames it now.";
	let cc = null, cdrag = null; // cc: {key, t, src, pic, nW, nH, r, fit, cover, contain, wmin, wmax, v: view bounds, ux, uy, rect, opener}

	function openCrop(key) {
		const s = slots.get(key), t = s && target(s);
		if (!t) return;
		cc = { key, t, src: t.src, opener: document.activeElement };
		const isVid = !t.scene && t.el.tagName === 'VIDEO';
		[cPlay, cScrub, c$('.trim__time')].forEach((el) => (el.hidden = !isVid));
		ce.querySelectorAll('[data-p="fill"], [data-p="all"]').forEach((el) => (el.hidden = !!t.scene));
		c$('.trim__msg').textContent = t.scene ? 'This slot is a scene built from several pictures, so it crops as one. Drag the frame to move it, drag a corner to zoom in.' : CHINT;
		c$('.trim__sum').textContent = '';
		ce.hidden = false;
		c$('.crop__save').focus();
		let pic;
		if (t.scene) {   // a still copy of the slot, as it is without a crop
			pic = t.el.cloneNode(true);
			pic.querySelectorAll('.swap-ctl, .sw-layer').forEach((el) => el.remove());
			[pic, ...pic.querySelectorAll('[data-crop-style]')].forEach((el) => 'cropStyle' in el.dataset && unstyle(el));
			[pic, ...pic.querySelectorAll('[data-swap]')].forEach((el) => el.removeAttribute('data-swap'));
			['role', 'tabindex', 'aria-pressed', 'aria-label'].forEach((n) => pic.removeAttribute(n));
			pic.classList.remove('sw-thumb', 'is-swapped');
			pic.querySelectorAll('video').forEach((v) => { v.muted = true; v.play().catch(() => {}); });
			cc.pic = pic; cView.prepend(pic);
			return cropReady(t.el.offsetWidth, t.el.offsetHeight);
		}
		pic = document.createElement(isVid ? 'video' : 'img');
		if (isVid) {
			Object.assign(pic, { muted: true, loop: true, playsInline: true, preload: 'auto' });
			pic.onloadedmetadata = () => { if (cc?.pic === pic) { pic.currentTime = t.el.currentTime || 0; cropReady(pic.videoWidth, pic.videoHeight); } };
		} else pic.onload = () => cc?.pic === pic && cropReady(pic.naturalWidth || t.el.offsetWidth, pic.naturalHeight || t.el.offsetHeight);
		pic.alt = '';
		pic.className = 'crop__pic';
		cc.pic = pic; cView.prepend(pic);
		pic.src = t.src;
	}
	function cropReady(nW, nH) {
		const t = cc.t, f = pad(t.frame);
		if (!nW || !nH || !f.width || !f.height) { c$('.trim__msg').textContent = "This slot isn't on screen right now, so it can't be cropped. Scroll to it and try again."; return; }
		const r = (f.width / f.height) * (nH / nW); // the frame's shape, in fractions of the picture (w / h)
		const cover = r >= 1 ? { w: 1, h: 1 / r } : { w: r, h: 1 }, contain = r >= 1 ? { w: r, h: 1 } : { w: 1, h: 1 / r };
		let fit = t.scene ? { x: 0, y: 0, w: 1, h: 1 } : fitOf(t, nW, nH) || { x: (1 - cover.w) / 2, y: (1 - cover.h) / 2, ...cover };
		fit = { ...fit, y: fit.y + (fit.h - fit.w / r) / 2, h: fit.w / r };
		const wmax = t.scene ? 1 : Math.max(contain.w, fit.w), hmax = wmax / r;
		const v = { x0: Math.min(0, fit.x, 0.5 - wmax / 2), x1: Math.max(1, fit.x + fit.w, 0.5 + wmax / 2), y0: Math.min(0, fit.y, 0.5 - hmax / 2), y1: Math.max(1, fit.y + fit.h, 0.5 + hmax / 2) };
		Object.assign(cc, { nW, nH, r, fit, cover, contain, wmin: cover.w / 8, wmax, v });
		const maxW = c$('.crop__stage').clientWidth || 600, maxH = Math.min(innerHeight * 0.46, 420);
		const z = Math.min(maxW / ((v.x1 - v.x0) * nW), maxH / ((v.y1 - v.y0) * nH));
		cc.ux = nW * z; cc.uy = nH * z;
		Object.assign(cView.style, { width: (v.x1 - v.x0) * cc.ux + 'px', height: (v.y1 - v.y0) * cc.uy + 'px' });
		const at = { left: -v.x0 * cc.ux + 'px', top: -v.y0 * cc.uy + 'px' };
		if (t.scene) Object.assign(cc.pic.style, at, { position: 'absolute', margin: '0', width: nW + 'px', height: nH + 'px', transform: `scale(${z})`, transformOrigin: '0 0', pointerEvents: 'none', outline: 'none' });
		else Object.assign(cc.pic.style, at, { width: cc.ux + 'px', height: cc.uy + 'px' });
		const c = CROP.get(cropId(cc.key, cc.src));
		setRect(c || fit);
		cropTime();
	}
	function setRect({ x, y, w }) {
		const { r, fit, v } = cc;
		w = clamp(w, cc.wmin, cc.wmax);
		const h = w / r;
		// the frame stays on the picture (or as far out as Fit already goes); bigger than the picture, it stays centred over it
		const axis = (p, len, lo, hi, v0, v1) => clamp(clamp(p, Math.min(lo, hi - len), Math.max(lo, hi - len)), v0, Math.max(v0, v1 - len));
		x = axis(x, w, Math.min(0, fit.x), Math.max(1, fit.x + fit.w), v.x0, v.x1);
		y = axis(y, h, Math.min(0, fit.y), Math.max(1, fit.y + fit.h), v.y0, v.y1);
		cc.rect = { x, y, w, h };
		Object.assign(cBox.style, { left: (x - v.x0) * cc.ux + 'px', top: (y - v.y0) * cc.uy + 'px', width: w * cc.ux + 'px', height: h * cc.uy + 'px' });
		c$('.trim__sum').textContent = `${Math.round((fit.w / w) * 100)}% zoom`;
	}
	const preset = { fit: () => cc.fit, fill: () => ({ ...cc.cover, x: (1 - cc.cover.w) / 2, y: (1 - cc.cover.h) / 2 }), all: () => ({ ...cc.contain, x: (1 - cc.contain.w) / 2, y: (1 - cc.contain.h) / 2 }) };
	ce.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => cc?.rect && setRect(preset[b.dataset.p]())));
	cView.addEventListener('pointerdown', (e) => {
		if (!cc?.rect || e.button !== 0 || !e.target.closest('.crop__box')) return;
		e.preventDefault();
		cView.setPointerCapture(e.pointerId);
		cdrag = { c: e.target.closest('i')?.dataset.c, sx: e.clientX, sy: e.clientY, r0: { ...cc.rect } };
		cBox.focus({ preventScroll: true });
	});
	cView.addEventListener('pointermove', (e) => {
		if (!cdrag) return;
		const { c, r0 } = cdrag, dx = (e.clientX - cdrag.sx) / cc.ux, dy = (e.clientY - cdrag.sy) / cc.uy;
		if (!c) return setRect({ x: r0.x + dx, y: r0.y + dy, w: r0.w });
		const W = c.includes('w'), N = c.includes('n'), ax = W ? r0.x + r0.w : r0.x, ay = N ? r0.y + r0.h : r0.y; // the opposite corner stays put
		const px = (W ? r0.x : r0.x + r0.w) + dx, py = (N ? r0.y : r0.y + r0.h) + dy;
		const w = clamp(Math.max((W ? ax - px : px - ax), (N ? ay - py : py - ay) * cc.r), cc.wmin, cc.wmax);
		setRect({ x: W ? ax - w : ax, y: N ? ay - w / cc.r : ay, w });
	});
	['pointerup', 'pointercancel'].forEach((t) => cView.addEventListener(t, () => (cdrag = null)));
	cBox.addEventListener('keydown', (e) => {
		if (!cc?.rect) return;
		const R = cc.rect, st = e.shiftKey ? 0.1 : 0.01, zoom = (k) => setRect({ x: R.x + (R.w - R.w * k) / 2, y: R.y + (R.h - R.h * k) / 2, w: R.w * k });
		const act = { ArrowLeft: () => setRect({ ...R, x: R.x - st * R.w }), ArrowRight: () => setRect({ ...R, x: R.x + st * R.w }),
			ArrowUp: () => setRect({ ...R, y: R.y - st * R.h }), ArrowDown: () => setRect({ ...R, y: R.y + st * R.h }),
			'+': () => zoom(0.95), '=': () => zoom(0.95), '-': () => zoom(1 / 0.95), _: () => zoom(1 / 0.95) }[e.key];
		if (act) { e.preventDefault(); act(); }
	});
	function cropTime() { // the clip's playhead under the frame
		const v = cc?.pic;
		if (!v || v.tagName !== 'VIDEO' || !v.duration) return;
		if (document.activeElement !== cScrub) cScrub.value = Math.round((v.currentTime / v.duration) * 1000);
		c$('.trim__time').textContent = `${v.currentTime.toFixed(2)} s`;
		if (!v.paused) requestAnimationFrame(cropTime);
	}
	cPlay.addEventListener('click', () => { const v = cc?.pic; if (v?.tagName === 'VIDEO') v.paused ? v.play().then(cropTime, () => {}) : v.pause(); });
	cScrub.addEventListener('input', () => { const v = cc?.pic; if (v?.duration) { v.pause(); v.currentTime = (cScrub.value / 1000) * v.duration; } });
	ce.addEventListener('play', () => (cPlay.textContent = 'Pause'), true);
	ce.addEventListener('pause', () => (cPlay.textContent = 'Play'), true);
	ce.addEventListener('seeked', cropTime, true);
	c$('.crop__cancel').addEventListener('click', () => closeCrop(false));
	c$('.crop__save').addEventListener('click', () => closeCrop(true));
	ce.addEventListener('click', (e) => { if (e.target === ce) closeCrop(false); });
	ce.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCrop(false); });
	function closeCrop(save) {
		const c = cc;
		cc = null; cdrag = null;
		if (c?.pic) { c.pic.onloadedmetadata = c.pic.onload = null; c.pic.pause?.(); c.pic.remove(); }
		cPlay.textContent = 'Play';
		ce.hidden = true;
		c?.opener?.focus?.();
		if (save && c?.rect) saveCrop(c);
	}
	async function saveCrop({ key, src, rect, fit }) {
		const id = cropId(key, src), none = ['x', 'y', 'w', 'h'].every((k) => Math.abs(rect[k] - fit[k]) < 0.002);
		const rec = Object.fromEntries(['x', 'y', 'w', 'h'].map((k) => [k, Math.round(rect[k] * 1e5) / 1e5]));
		none ? CROP.delete(id) : CROP.set(id, rec);
		applyCrop(key);
		document.dispatchEvent(new Event('fp:swap'));   // the brand switch re-copies the slot with its new framing
		const what = none ? 'Back to the original framing' : 'Crop saved';
		if (!saved() || src.startsWith('blob:')) return say(`${what}. Only you see it.`);
		try {
			const ref = db.collection('crops').doc(id);
			await (none ? ref.delete() : ref.set({ src, ...rec }));
			say(`${what} for everyone.`);
		} catch { say(`${what}, but only you see it: it couldn't be shared. Try again.`); }
	}

	/* ---------- saved swaps (claude.ai artifact, or the Vercel site via js/store-vercel.js) ---------- */
	// a saved asset is a claude.ai asset id or a file in the Vercel site's Blob store; anything else is ignored
	const assetSrc = (a) => (/^\.\.\/assets\/motion\/[\w.\/-]+\.mp4(\?v=\w+)?$/.test(String(a)) ? a   // our own copy of a swapped clip
		: /^[a-f0-9]{32}$/i.test(String(a)) ? '/_blob/' + a
		: /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/swaps\/[\w.-]+$/.test(String(a)) ? a : null);
	(async () => {
		if (!window.claude?.use) return;
		[db, assets] = await Promise.all([window.claude.use('db'), window.claude.use('assets')]);
		if (!db) return;
		db.collection('swaps').onSnapshot((snap) => {
			const seen = new Set();
			snap.docs.forEach((d) => {
				const v = d.data() || {};
				const src = assetSrc(v.asset);
				if (!slots.has(d.id) || !src) return;
				seen.add(d.id);
				show(d.id, { src, kind: v.kind === 'video' ? 'video' : 'image' });
			});
			applied.forEach((src, key) => { if (!seen.has(key) && !src.startsWith('blob:')) show(key, null); });
		}, () => say("Saved swaps can't be loaded right now."));
		const shared = new Set(); // srcs whose trim came from the db
		db.collection('trims').onSnapshot((snap) => {
			shared.forEach((src) => TRIM.delete(src));
			shared.clear();
			snap.docs.forEach((d) => {
				const v = d.data() || {};
				const segs = (Array.isArray(v.segs) ? v.segs : []).map((p) => [Number(p?.a), Number(p?.b)])
					.filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b) && a >= 0 && b > a).sort((x, y) => x[0] - y[0]);
				if (typeof v.src !== 'string' || !segs.length) return;
				TRIM.set(v.src, segs);
				shared.add(v.src);
			});
		}, () => say("Saved trims can't be loaded right now."));
		const sharedCrops = new Set(); // crop ids that came from the db
		db.collection('crops').onSnapshot((snap) => {
			const before = JSON.stringify([...CROP]);
			sharedCrops.forEach((id) => CROP.delete(id));
			sharedCrops.clear();
			snap.docs.forEach((d) => {
				const v = d.data() || {}, n = ['x', 'y', 'w', 'h'].map((k) => Number(v[k]));
				if (!n.every((x) => Number.isFinite(x) && Math.abs(x) < 20) || n[2] <= 0 || n[3] <= 0) return;
				CROP.set(d.id, { x: n[0], y: n[1], w: n[2], h: n[3] });
				sharedCrops.add(d.id);
			});
			if (JSON.stringify([...CROP]) === before) return;   // the list is re-read every 30 s: only re-frame when a crop changed
			slots.forEach((s, key) => applyCrop(key));
			document.dispatchEvent(new Event('fp:swap'));
		}, () => say("Saved crops can't be loaded right now."));
	})();
})();
