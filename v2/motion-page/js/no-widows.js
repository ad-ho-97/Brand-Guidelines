/* No widows: never leave a single word alone on the last line of a text block.
   Wraps the last two words of every text block in a no-wrap span, so they always move together.
   Re-runs when the page text changes (tabs, copy swaps). Safe to run repeatedly. */
(function () {
	var INLINE = /^(A|B|I|EM|STRONG|SPAN|SMALL|BR|CODE|MARK|SUB|SUP|U|ABBR|WBR)$/;
	var SKIP = /^(SCRIPT|STYLE|NOSCRIPT|SVG|VIDEO|CANVAS|TEXTAREA|INPUT|SELECT|CODE|PRE|IFRAME)$/;

	function isBlockOfText(el) {
		if (SKIP.test(el.tagName) || el.closest('svg,pre,code,textarea')) return false;
		var hasText = false;
		for (var n = el.firstChild; n; n = n.nextSibling) {
			if (n.nodeType === 3) { if (n.nodeValue.trim()) hasText = true; }
			else if (n.nodeType === 1) { if (!INLINE.test(n.tagName)) return false; if (n.textContent.trim()) hasText = true; }
		}
		return hasText;
	}

	function lastTextNode(el) {
		var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), last = null, n;
		while ((n = w.nextNode())) if (n.nodeValue.trim()) last = n;
		return last;
	}

	function fix(el) {
		var t = lastTextNode(el);
		if (!t || (t.parentNode.className === 'nw-join')) return;
		var s = t.nodeValue;
		var m = s.match(/^([\s\S]*?)(\S+)(\s+)(\S+)(\s*)$/);   // ... prevWord space lastWord
		if (!m) return;                                    // the other word is in another node: leave it
		if (m[2].length + m[4].length > 28) return;        // very long pair: let it wrap normally
		if (el.textContent.trim().split(/\s+/).length < 3) return;  // 1-2 words: nothing to widow
		var span = document.createElement('span');
		span.className = 'nw-join';
		span.style.whiteSpace = 'nowrap';
		span.textContent = m[2] + m[3] + m[4];
		var par = t.parentNode;
		par.insertBefore(document.createTextNode(m[1]), t);
		par.insertBefore(span, t);
		if (m[5]) par.insertBefore(document.createTextNode(m[5]), t);
		par.removeChild(t);
	}

	var busy = false;
	function run() {
		if (busy) return; busy = true;
		var els = document.body.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,dd,dt,figcaption,blockquote,div,span,label,td');
		for (var i = 0; i < els.length; i++) if (isBlockOfText(els[i])) fix(els[i]);
		busy = false;
	}

	var timer;
	function later() { clearTimeout(timer); timer = setTimeout(run, 120); }

	function start() {
		run();
		new MutationObserver(function () { if (!busy) later(); })
			.observe(document.body, { childList: true, subtree: true, characterData: true });
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
