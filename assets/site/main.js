// Scroll-driven scenes for dheerajmittal.com. No libraries: one rAF-throttled
// scroll handler writes progress into CSS custom properties; CSS does the rest.
{
	const $ = (s, r = document) => r.querySelector(s);
	const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
	const reduce = matchMedia('(prefers-reduced-motion: reduce)');

	// ---- Draw scenery (kept in JS so the HTML stays readable) ----
	const cloud = (x, y, s, o = 1) =>
		`<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}">
			<ellipse cx="0" cy="30" rx="120" ry="34" fill="var(--cloud-shade)"/>
			<circle cx="-60" cy="10" r="42" fill="var(--cloud)"/><circle cx="-5" cy="-14" r="58" fill="var(--cloud)"/>
			<circle cx="55" cy="6" r="44" fill="var(--cloud)"/><ellipse cx="0" cy="22" rx="118" ry="30" fill="var(--cloud)"/>
		</g>`;
	const bank = (n, seed, sMin, sMax, h) => {
		let r = seed, out = '';
		const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
		for (let i = 0; i < n; i++) out += cloud(rnd() * 1600, 40 + rnd() * (h - 80), sMin + rnd() * (sMax - sMin), .75 + rnd() * .25);
		return `<svg viewBox="0 0 1600 ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${out}</svg>`;
	};
	const far = $('.clouds-far'), mid = $('.clouds-mid'), near = $('.clouds-near');
	if (far) far.innerHTML = bank(7, 7, .5, .9, 260);
	if (mid) mid.innerHTML = bank(9, 21, .9, 1.4, 360);
	if (near) near.innerHTML = bank(8, 42, 1.5, 2.2, 520);
	const floor = $('.floor');
	if (floor) {
		let puffs = '';
		for (let x = -60; x < 1700; x += 150) puffs += `<circle cx="${x}" cy="${120 + (x * 7 % 50)}" r="${95 + (x * 13 % 45)}" fill="var(--cloud)"/>`;
		floor.innerHTML = `<svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
			<g fill="var(--cloud-shade)" transform="translate(40 -22)">${puffs.replaceAll('var(--cloud)', 'var(--cloud-shade)')}</g>
			${puffs}<rect y="150" width="1600" height="300" fill="var(--cloud)"/></svg>`;
	}

	const city = $('.city');
	if (city) {
		let r = 5, bld = '', win = '';
		const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
		for (let x = -10; x < 1610;) {
			const w = 50 + rnd() * 90, h = 70 + rnd() * 160, back = rnd() > .55;
			bld += `<rect x="${x}" y="${260 - h}" width="${w}" height="${h}" fill="var(${back ? '--city-2' : '--city'})"/>`;
			if (!back) for (let wy = 260 - h + 14; wy < 245; wy += 20) for (let wx = x + 10; wx < x + w - 12; wx += 18)
				if (rnd() > .62) win += `<rect x="${wx}" y="${wy}" width="8" height="10" rx="1"/>`;
			x += w + 4;
		}
		city.innerHTML = `<svg viewBox="0 0 1600 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${bld}<g fill="var(--window)" opacity=".85">${win}</g></svg>`;
	}

	const stars = $('.stars');
	if (stars) {
		let r = 3, s = '';
		const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
		for (let i = 0; i < 90; i++) s += `<circle cx="${rnd() * 1600}" cy="${rnd() * 700}" r="${rnd() * 1.6 + .3}"/>`;
		stars.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true"><g fill="#fff">${s}</g></svg>`;
	}

	// ---- Scroll progress ----
	const climb = $('.climb'), flight = $('.flight'), track = $('.track'), header = $('.site-header');
	const progress = el => {
		const r = el.getBoundingClientRect(), span = el.offsetHeight - innerHeight;
		return span > 0 ? clamp(-r.top / span) : 0;
	};
	const measure = () => {
		if (!flight || !track) return;
		if (reduce.matches) { flight.style.removeProperty('--flight-h'); return; }
		const shift = Math.max(0, track.scrollWidth - innerWidth);
		flight.style.setProperty('--track-shift', shift + 'px');
		flight.style.setProperty('--flight-h', (innerHeight + shift * 1.1) + 'px');
	};
	let queued = false;
	const update = () => {
		queued = false;
		if (climb) {
			const p = reduce.matches ? 0 : progress(climb);
			climb.style.setProperty('--p', p.toFixed(4));
			climb.style.setProperty('--f', clamp((p - .5) / .4).toFixed(4));
			climb.style.setProperty('--o2', clamp(1 - Math.abs(p - .5) * 5.5).toFixed(3));
		}
		if (flight) flight.style.setProperty('--q', (reduce.matches ? 1 : progress(flight)).toFixed(4));
		if (header && climb) header.classList.toggle('solid', climb.getBoundingClientRect().bottom < 80);
	};
	const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
	addEventListener('scroll', onScroll, { passive: true });
	addEventListener('resize', () => { measure(); onScroll(); });
	reduce.addEventListener?.('change', () => { measure(); onScroll(); });
	document.fonts?.ready.then(() => { measure(); onScroll(); });
	measure(); update();

	const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
}
