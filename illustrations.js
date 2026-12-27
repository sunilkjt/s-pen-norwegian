/* S Pen Norwegian v2 — original inline SVG illustrations.
   Plain JS, no dependencies, no external images or fonts.
   window.ART = { mascot, scene, icon, iconFor, banner, weather, ICON_KEYS }
   Animation hooks (keyframes live in styles.css): .anim-cloud .anim-sun
   .anim-bob .anim-wave .anim-rain .anim-snow — all should respect
   prefers-reduced-motion in CSS. */
(function () {
  'use strict';

  var INK = '#3B4252';        /* soft dark outline, reads on light + dark */
  var SKY = '#BFE3F2', SKY2 = '#E3F2F8', SEA = '#7FC4DC', SEA2 = '#A8DCEC';
  var GRASS = '#A9D6A5', GRASS2 = '#7FBF7F', SAND = '#F6E3B8';
  var RED = '#D95D5D', CREAM = '#FFF6E9', WOOD = '#B07B4F', PINE = '#4E937A';

  function svg(vb, cls, label, inner) {
    return '<svg viewBox="' + vb + '" class="' + cls + '" role="img" aria-label="' +
      label + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }
  /* nest a full svg (mascot/icon) inside a scene at x,y with size w (square) */
  function place(markup, x, y, w, cls) {
    var s = markup.replace('<svg ', '<svg x="' + x + '" y="' + y + '" width="' + w +
      '" height="' + w + '" ');
    if (cls) s = s.replace('class="', 'class="' + cls + ' '); /* merge, no dup attr */
    return s;
  }

  /* ---------- faces: emotion changes eyes / mouth / blush ---------- */
  function eyes(cx, cy, dx, em) {
    var L = cx - dx, R = cx + dx, s = '';
    if (em === 'wow') {
      s = '<circle cx="' + L + '" cy="' + cy + '" r="10" fill="#fff"/><circle cx="' + R + '" cy="' + cy + '" r="10" fill="#fff"/>' +
          '<circle cx="' + L + '" cy="' + (cy + 1) + '" r="4.5" fill="' + INK + '"/><circle cx="' + R + '" cy="' + (cy + 1) + '" r="4.5" fill="' + INK + '"/>' +
          '<path d="M' + (L - 9) + ' ' + (cy - 16) + ' q9 -7 18 -1 M' + (R - 9) + ' ' + (cy - 17) + ' q9 -6 18 1" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
    } else if (em === 'proud') {
      s = '<path d="M' + (L - 9) + ' ' + (cy + 2) + ' q9 -11 18 0 M' + (R - 9) + ' ' + (cy + 2) + ' q9 -11 18 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
    } else if (em === 'sleepy') {
      s = '<path d="M' + (L - 9) + ' ' + (cy - 2) + ' q9 9 18 0 M' + (R - 9) + ' ' + (cy - 2) + ' q9 9 18 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
          '<text x="' + (cx + dx + 16) + '" y="' + (cy - 22) + '" font-family="sans-serif" font-size="26" font-weight="700" fill="#8AA5C4">z</text>' +
          '<text x="' + (cx + dx + 32) + '" y="' + (cy - 42) + '" font-family="sans-serif" font-size="34" font-weight="700" fill="#8AA5C4">Z</text>';
    } else if (em === 'thinking') {
      s = '<circle cx="' + (L + 4) + '" cy="' + (cy - 2) + '" r="5.5" fill="' + INK + '"/><circle cx="' + (R + 4) + '" cy="' + (cy - 2) + '" r="5.5" fill="' + INK + '"/>' +
          '<path d="M' + (L - 9) + ' ' + (cy - 14) + ' q9 -4 17 0 M' + (R - 8) + ' ' + (cy - 18) + ' q9 -6 17 -1" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
          '<circle cx="' + (cx + dx + 30) + '" cy="' + (cy - 34) + '" r="17" fill="#FFF3C9" stroke="#EBCB7A" stroke-width="3"/>' +
          '<text x="' + (cx + dx + 30) + '" y="' + (cy - 26) + '" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#B98A1F">?</text>';
    } else { /* happy */
      s = '<circle cx="' + L + '" cy="' + cy + '" r="6" fill="' + INK + '"/><circle cx="' + R + '" cy="' + cy + '" r="6" fill="' + INK + '"/>' +
          '<circle cx="' + (L + 2) + '" cy="' + (cy - 2) + '" r="2" fill="#fff"/><circle cx="' + (R + 2) + '" cy="' + (cy - 2) + '" r="2" fill="#fff"/>';
    }
    return s;
  }
  function mouth(cx, cy, em) {
    if (em === 'wow') return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="9" ry="12" fill="#8A4B4B"/><ellipse cx="' + cx + '" cy="' + (cy + 5) + '" rx="5" ry="5" fill="#E58A8A"/>';
    if (em === 'proud') return '<path d="M' + (cx - 15) + ' ' + (cy - 6) + ' q15 20 30 0 q-15 7 -30 0z" fill="#8A4B4B"/><path d="M' + (cx - 8) + ' ' + (cy + 4) + ' q8 6 16 0 q-8 8 -16 0z" fill="#E58A8A"/>';
    if (em === 'sleepy') return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="6" ry="8" fill="#8A4B4B"/>';
    if (em === 'thinking') return '<path d="M' + (cx - 2) + ' ' + cy + ' q10 4 18 -2" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>';
    return '<path d="M' + (cx - 12) + ' ' + (cy - 5) + ' q12 14 24 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
  }
  function blush(cx, cy, dx, em) {
    var o = em === 'sleepy' ? '0.35' : em === 'proud' ? '0.85' : '0.6';
    return '<ellipse cx="' + (cx - dx - 16) + '" cy="' + cy + '" rx="11" ry="7" fill="#F5A3A3" opacity="' + o + '"/>' +
           '<ellipse cx="' + (cx + dx + 16) + '" cy="' + cy + '" rx="11" ry="7" fill="#F5A3A3" opacity="' + o + '"/>';
  }
  function face(cx, eyeY, dx, em, mouthY) {
    return blush(cx, eyeY + 16, dx, em) + eyes(cx, eyeY, dx, em) + mouth(cx, mouthY, em);
  }
  var EMOTIONS = ['happy', 'wow', 'thinking', 'proud', 'sleepy'];
  function normEmotion(em) { return EMOTIONS.indexOf(em) >= 0 ? em : 'happy'; }

  /* ---------- mascots (viewBox 0 0 200 200) ---------- */
  function mascot(name, emotion) {
    var em = normEmotion(emotion), body = '', label = name;
    if (name === 'fox') {
      label = 'Fox';
      body =
        '<path d="M148 150 q44 -6 40 -52 q26 44 -8 70 q-20 14 -40 4z" fill="#F08A3C"/>' +
        '<path d="M182 104 q8 26 -12 44 q-4 -24 12 -44z" fill="' + CREAM + '"/>' +
        '<rect x="62" y="138" width="76" height="54" rx="24" fill="#3E8E8A"/>' +
        '<path d="M62 162 h76" stroke="#2F6E6A" stroke-width="6"/>' +
        '<path d="M48 62 L38 12 L84 38z" fill="#F08A3C"/><path d="M152 62 L162 12 L116 38z" fill="#F08A3C"/>' +
        '<path d="M52 52 L47 26 L72 40z" fill="#7A4A2B"/><path d="M148 52 L153 26 L128 40z" fill="#7A4A2B"/>' +
        '<ellipse cx="100" cy="94" rx="60" ry="54" fill="#F59A4B"/>' +
        '<path d="M44 100 q6 44 56 46 q50 -2 56 -46 q-20 16 -34 4 q-10 -8 -22 -8 q-12 0 -22 8 q-14 12 -34 -4z" fill="' + CREAM + '"/>' +
        '<ellipse cx="100" cy="116" rx="10" ry="7" fill="' + INK + '"/>' +
        blush(100, 104, 26, em) + eyes(100, 86, 26, em) +
        (em === 'happy' || em === 'proud'
          ? '<path d="M100 123 q0 8 -11 9 M100 123 q0 8 11 9" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>'
          : mouth(100, 134, em));
    } else if (name === 'bear') {
      label = 'Bear';
      body =
        '<rect x="58" y="140" width="84" height="52" rx="24" fill="#E9B44C"/>' +
        '<path d="M58 164 h84" stroke="#C9932F" stroke-width="6"/>' +
        '<circle cx="52" cy="48" r="24" fill="#A9744F"/><circle cx="148" cy="48" r="24" fill="#A9744F"/>' +
        '<circle cx="52" cy="48" r="12" fill="#E8C39A"/><circle cx="148" cy="48" r="12" fill="#E8C39A"/>' +
        '<circle cx="100" cy="96" r="58" fill="#B9835A"/>' +
        '<ellipse cx="100" cy="118" rx="30" ry="23" fill="#EFD3AC"/>' +
        '<ellipse cx="100" cy="108" rx="11" ry="8" fill="' + INK + '"/>' +
        blush(100, 104, 27, em) + eyes(100, 84, 27, em) +
        (em === 'happy' || em === 'proud'
          ? '<path d="M100 116 q0 9 -12 10 M100 116 q0 9 12 10" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>'
          : mouth(100, 128, em));
    } else if (name === 'cat') {
      label = 'Cat';
      body =
        '<path d="M150 178 q40 2 38 -34" fill="none" stroke="#9AA7B8" stroke-width="15" stroke-linecap="round"/>' +
        '<path d="M182 152 q6 -2 6 -8" fill="none" stroke="#6E7C90" stroke-width="15" stroke-linecap="round"/>' +
        '<rect x="62" y="140" width="76" height="52" rx="24" fill="#B9A7D9"/>' +
        '<path d="M62 164 h76" stroke="#9A84C4" stroke-width="6"/>' +
        '<path d="M50 66 L42 16 L88 40z" fill="#9AA7B8"/><path d="M150 66 L158 16 L112 40z" fill="#9AA7B8"/>' +
        '<path d="M55 54 L50 30 L74 43z" fill="#F4B8C6"/><path d="M145 54 L150 30 L126 43z" fill="#F4B8C6"/>' +
        '<ellipse cx="100" cy="96" rx="58" ry="52" fill="#AEBACA"/>' +
        '<path d="M84 50 v14 M100 46 v16 M116 50 v14" stroke="#6E7C90" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M38 104 l-22 -5 M40 116 l-21 4 M162 104 l22 -5 M160 116 l21 4" stroke="#D8E0EA" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M92 112 h16 l-8 10z" fill="#E58AA5"/>' +
        blush(100, 106, 26, em) + eyes(100, 88, 26, em) +
        (em === 'happy' || em === 'proud'
          ? '<path d="M100 122 q0 8 -11 9 M100 122 q0 8 11 9" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>'
          : mouth(100, 134, em));
    } else if (name === 'bird') {
      label = 'Bird';
      var beak = em === 'wow'
        ? '<path d="M84 104 q16 -8 32 0 l-16 14z" fill="#F2A93B"/><path d="M88 118 q12 8 24 0 l-12 12z" fill="#D98A26"/>'
        : '<path d="M82 102 q18 -9 36 0 l-18 18z" fill="#F2A93B"/><path d="M82 102 q18 7 36 0" fill="none" stroke="#D98A26" stroke-width="4" stroke-linecap="round"/>';
      body =
        '<path d="M84 182 v10 M116 182 v10 M74 194 h20 M106 194 h20" stroke="#D98A26" stroke-width="6" stroke-linecap="round"/>' +
        '<ellipse cx="100" cy="108" rx="56" ry="68" fill="#6FA8D8"/>' +
        '<ellipse cx="100" cy="132" rx="34" ry="40" fill="#EAF4FB"/>' +
        '<ellipse cx="46" cy="118" rx="16" ry="34" fill="#4E86BC" transform="rotate(18 46 118)"/>' +
        '<ellipse cx="154" cy="118" rx="16" ry="34" fill="#4E86BC" transform="rotate(-18 154 118)"/>' +
        '<path d="M100 42 q-4 -24 -22 -30 q20 -6 26 12 q4 -20 22 -24 q-10 16 -8 30 q14 -12 26 -6 q-16 10 -24 22z" fill="#4E86BC"/>' +
        blush(100, 96, 24, em) + eyes(100, 82, 24, em) + beak +
        (em === 'proud' ? '<path d="M70 150 q30 14 60 0" fill="none" stroke="#BFD9EC" stroke-width="6" stroke-linecap="round"/>' : '');
    } else { /* viking (default) */
      name = 'viking'; label = 'Viking kid';
      body =
        '<rect x="60" y="140" width="80" height="54" rx="22" fill="#3E8E8A"/>' +
        '<path d="M60 168 h80 v12 h-80z" fill="#8A5A3B"/><rect x="90" y="166" width="20" height="16" rx="4" fill="#E9B44C"/>' +
        '<path d="M78 140 l22 20 22 -20" fill="none" stroke="#F6E3B8" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="100" cy="94" r="54" fill="#F7CFA9"/>' +
        '<path d="M48 84 q-4 44 12 58 l10 -34z M152 84 q4 44 -12 58 l-10 -34z" fill="#F2C14E"/>' +
        '<circle cx="72" cy="112" r="2.6" fill="#D99A6C"/><circle cx="82" cy="117" r="2.6" fill="#D99A6C"/>' +
        '<circle cx="128" cy="112" r="2.6" fill="#D99A6C"/><circle cx="118" cy="117" r="2.6" fill="#D99A6C"/>' +
        face(100, 96, 22, em, 126) +
        '<path d="M46 78 a54 54 0 0 1 108 0z" fill="#9AA7B8"/>' +
        '<rect x="42" y="72" width="116" height="16" rx="8" fill="#6E7C90"/>' +
        '<circle cx="62" cy="80" r="4" fill="#D8E0EA"/><circle cx="100" cy="80" r="4" fill="#D8E0EA"/><circle cx="138" cy="80" r="4" fill="#D8E0EA"/>' +
        '<path d="M48 66 q-38 -4 -42 -40 q26 22 46 24z" fill="#FFF3D9"/>' +
        '<path d="M152 66 q38 -4 42 -40 q-26 22 -46 24z" fill="#FFF3D9"/>';
    }
    return svg('0 0 200 200', 'art mascot mascot-' + name, label + ', ' + em, body);
  }

  /* ---------- reusable scene pieces ---------- */
  function cloud(x, y, s, fill) {
    return '<g class="anim-cloud" fill="' + (fill || '#FFFFFF') + '" opacity="0.95">' +
      '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (46 * s) + '" ry="' + (24 * s) + '"/>' +
      '<circle cx="' + (x - 26 * s) + '" cy="' + (y + 4 * s) + '" r="' + (20 * s) + '"/>' +
      '<circle cx="' + (x + 8 * s) + '" cy="' + (y - 14 * s) + '" r="' + (26 * s) + '"/>' +
      '<circle cx="' + (x + 34 * s) + '" cy="' + (y + 5 * s) + '" r="' + (18 * s) + '"/></g>';
  }
  function sunG(x, y, r) {
    var rays = '', i, a;
    for (i = 0; i < 8; i++) {
      a = i * Math.PI / 4;
      rays += '<line x1="' + (x + Math.cos(a) * (r + 8)).toFixed(1) + '" y1="' + (y + Math.sin(a) * (r + 8)).toFixed(1) +
        '" x2="' + (x + Math.cos(a) * (r + 24)).toFixed(1) + '" y2="' + (y + Math.sin(a) * (r + 24)).toFixed(1) + '"/>';
    }
    return '<g class="anim-sun" style="transform-origin:' + x + 'px ' + y + 'px" stroke="#F2C14E" stroke-width="7" stroke-linecap="round">' + rays + '</g>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#FFD66E"/>' +
      '<circle cx="' + (x - r * 0.35) + '" cy="' + (y - 2) + '" r="4" fill="' + INK + '"/><circle cx="' + (x + r * 0.35) + '" cy="' + (y - 2) + '" r="4" fill="' + INK + '"/>' +
      '<path d="M' + (x - 10) + ' ' + (y + 7) + ' q10 10 20 0" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
  }
  function pine(x, y, s) {
    return '<g><rect x="' + (x - 5 * s) + '" y="' + (y - 16 * s) + '" width="' + (10 * s) + '" height="' + (18 * s) + '" rx="4" fill="' + WOOD + '"/>' +
      '<path d="M' + x + ' ' + (y - 96 * s) + ' L' + (x + 30 * s) + ' ' + (y - 34 * s) + ' L' + (x - 30 * s) + ' ' + (y - 34 * s) + 'z" fill="' + PINE + '"/>' +
      '<path d="M' + x + ' ' + (y - 74 * s) + ' L' + (x + 36 * s) + ' ' + (y - 8 * s) + ' L' + (x - 36 * s) + ' ' + (y - 8 * s) + 'z" fill="#3E7D66"/></g>';
  }
  function scandiHouse(x, y, s, wall, roof) {
    return '<g><rect x="' + x + '" y="' + y + '" width="' + (110 * s) + '" height="' + (84 * s) + '" rx="' + (6 * s) + '" fill="' + wall + '"/>' +
      '<path d="M' + (x - 10 * s) + ' ' + y + ' L' + (x + 55 * s) + ' ' + (y - 52 * s) + ' L' + (x + 120 * s) + ' ' + y + 'z" fill="' + roof + '"/>' +
      '<rect x="' + (x + 44 * s) + '" y="' + (y + 38 * s) + '" width="' + (24 * s) + '" height="' + (46 * s) + '" rx="' + (5 * s) + '" fill="#FFFFFF"/>' +
      '<circle cx="' + (x + 62 * s) + '" cy="' + (y + 62 * s) + '" r="' + (3 * s) + '" fill="' + INK + '"/>' +
      '<rect x="' + (x + 12 * s) + '" y="' + (y + 18 * s) + '" width="' + (22 * s) + '" height="' + (22 * s) + '" rx="' + (4 * s) + '" fill="#FFF3C9" stroke="#FFFFFF" stroke-width="' + (4 * s) + '"/>' +
      '<rect x="' + (x + 76 * s) + '" y="' + (y + 18 * s) + '" width="' + (22 * s) + '" height="' + (22 * s) + '" rx="' + (4 * s) + '" fill="#FFF3C9" stroke="#FFFFFF" stroke-width="' + (4 * s) + '"/></g>';
  }
  function waves(y, color, n) {
    var s = '<g class="anim-wave" fill="none" stroke="' + color + '" stroke-width="5" stroke-linecap="round" opacity="0.75">', i;
    for (i = 0; i < n; i++) {
      var x = 40 + (i * 173) % 680, yy = y + (i % 3) * 26;
      s += '<path d="M' + x + ' ' + yy + ' q16 -12 32 0 q16 12 32 0"/>';
    }
    return s + '</g>';
  }
  function bubbles(cx, cy, n) {
    var s = '<g class="anim-bob" fill="#FFFFFF" opacity="0.85">', i;
    for (i = 0; i < n; i++) {
      s += '<circle cx="' + (cx + ((i * 47) % 150) - 70) + '" cy="' + (cy - (i * 29) % 90) + '" r="' + (7 + (i * 5) % 13) + '"/>';
    }
    return s + '</g>';
  }

  /* ---------- scenes (viewBox 0 0 800 450) ---------- */
  function scene(name) {
    var inner = '', label = name;
    if (name === 'supermarket') {
      label = 'Supermarket';
      var shelf = function (x, y, items) {
        var s = '<rect x="' + x + '" y="' + y + '" width="230" height="14" rx="7" fill="' + WOOD + '"/>', i;
        for (i = 0; i < items.length; i++) s += place(icon(items[i]), x + 8 + i * 56, y - 52, 52);
        return s;
      };
      inner = '<rect width="800" height="450" fill="#FDF0DC"/><rect y="368" width="800" height="82" fill="#EAD9BE"/>' +
        '<rect x="40" y="36" width="720" height="64" rx="18" fill="#7FBF7F"/>' +
        '<circle cx="110" cy="68" r="20" fill="#fff"/><path d="M100 68 q10 -14 20 0 q-10 12 -20 0z" fill="' + RED + '"/>' +
        '<rect x="150" y="56" width="300" height="24" rx="12" fill="#FFFFFF" opacity="0.85"/>' +
        '<rect x="60" y="130" width="250" height="240" rx="14" fill="#FFF9EF"/><rect x="340" y="130" width="250" height="240" rx="14" fill="#FFF9EF"/>' +
        shelf(70, 200, ['apple', 'banana', 'orange', 'carrot']) + shelf(70, 282, ['bread', 'cake', 'egg', 'cheese']) +
        shelf(70, 364, ['milk', 'juice', 'coffee', 'tea']) +
        shelf(350, 200, ['fish', 'chicken', 'rice', 'soup']) + shelf(350, 282, ['potato', 'apple', 'banana', 'orange']) +
        shelf(350, 364, ['bread', 'milk', 'egg', 'cake']) +
        '<g class="anim-bob"><path d="M640 300 h110 l-14 78 a12 12 0 0 1 -12 10 h-58 a12 12 0 0 1 -12 -10z" fill="#E58A8A"/>' +
        '<path d="M652 326 h86 M658 352 h74" stroke="#C96A6A" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M662 300 q33 -44 66 0" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>' +
        place(icon('apple'), 668, 252, 52) + place(icon('bread'), 712, 250, 54) + '</g>' +
        place(mascot('cat', 'happy'), 616, 96, 150);
    } else if (name === 'cafe') {
      label = 'Cafe';
      inner = '<rect width="800" height="450" fill="#F7E8D8"/><rect y="356" width="800" height="94" fill="#DDBB96"/>' +
        '<rect x="470" y="52" width="270" height="220" rx="20" fill="' + SKY + '" stroke="#FFFFFF" stroke-width="14"/>' +
        '<path d="M470 200 q70 -70 140 -18 q70 -52 130 8 v82 h-270z" fill="' + GRASS + '"/>' +
        '<path d="M605 52 v220 M470 162 h270" stroke="#FFFFFF" stroke-width="10"/>' + cloud(560, 104, 0.55) +
        '<path d="M60 0 v64 M210 0 v64 M360 0 v64" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M28 96 a32 32 0 0 1 64 0z" fill="#E9B44C"/><path d="M178 96 a32 32 0 0 1 64 0z" fill="#E58A8A"/><path d="M328 96 a32 32 0 0 1 64 0z" fill="#7FBF7F"/>' +
        '<circle cx="60" cy="104" r="9" fill="#FFF3C9"/><circle cx="210" cy="104" r="9" fill="#FFF3C9"/><circle cx="360" cy="104" r="9" fill="#FFF3C9"/>' +
        '<rect x="70" y="150" width="300" height="96" rx="16" fill="#3E5C50"/><rect x="92" y="172" width="180" height="16" rx="8" fill="#DFF0E4"/>' +
        '<rect x="92" y="200" width="130" height="14" rx="7" fill="#B9D8C2"/><rect x="92" y="222" width="155" height="14" rx="7" fill="#B9D8C2"/>' +
        place(icon('coffee'), 292, 176, 62) +
        '<ellipse cx="330" cy="392" rx="230" ry="20" fill="#C9A276"/>' +
        '<rect x="140" y="322" width="380" height="22" rx="11" fill="' + WOOD + '"/>' +
        '<rect x="196" y="344" width="20" height="66" fill="#8A5A3B"/><rect x="444" y="344" width="20" height="66" fill="#8A5A3B"/>' +
        place(icon('coffee'), 196, 256, 78) + place(icon('cake'), 292, 262, 72) + place(icon('tea'), 384, 256, 78) +
        place(mascot('bear', 'proud'), 540, 238, 190) + place(mascot('bird', 'happy'), 36, 238, 150);
    } else if (name === 'house') {
      label = 'Inside a house';
      inner = '<rect width="800" height="450" fill="#FDF3E3"/><rect y="372" width="800" height="78" fill="#E8CFA8"/>' +
        '<path d="M0 96 L400 8 L800 96 v-96 h-800z" fill="#F3DFC2"/>' +
        '<path d="M268 96 v354 M532 96 v354" stroke="#EAD9BE" stroke-width="10"/>' +
        '<rect x="52" y="130" width="150" height="130" rx="14" fill="' + SKY + '" stroke="#FFFFFF" stroke-width="12"/>' +
        '<path d="M127 130 v130 M52 195 h150" stroke="#FFFFFF" stroke-width="8"/>' + sunG(92, 166, 17) +
        '<rect x="36" y="300" width="196" height="66" rx="24" fill="#7FB3D5"/><rect x="52" y="268" width="78" height="56" rx="20" fill="#9CC8E2"/>' +
        '<rect x="138" y="268" width="78" height="56" rx="20" fill="#9CC8E2"/><rect x="96" y="288" width="44" height="40" rx="12" fill="#F2C14E"/>' +
        '<path d="M300 372 v-96 M300 276 l-34 -52 M300 276 l34 -52" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M258 226 a42 42 0 0 1 84 0z" fill="#F2C14E"/><circle cx="300" cy="234" r="11" fill="#FFF3C9"/>' +
        '<rect x="348" y="150" width="160" height="222" rx="14" fill="#FFFFFF"/><rect x="348" y="150" width="160" height="52" rx="14" fill="#BFE3F2"/>' +
        '<rect x="364" y="218" width="58" height="58" rx="10" fill="#EAF4FB"/><rect x="434" y="218" width="58" height="58" rx="10" fill="#EAF4FB"/>' +
        place(icon('apple'), 366, 220, 54) + place(icon('milk'), 436, 220, 54) +
        '<rect x="364" y="300" width="128" height="18" rx="9" fill="' + WOOD + '"/>' +
        place(icon('plate'), 372, 318, 52) + place(icon('cup'), 432, 318, 52) +
        '<rect x="586" y="140" width="118" height="232" rx="12" fill="' + RED + '"/><rect x="604" y="162" width="82" height="82" rx="10" fill="#E58A8A"/>' +
        '<circle cx="684" cy="268" r="8" fill="#F2C14E"/>' +
        '<rect x="726" y="300" width="52" height="72" rx="10" fill="#B9A7D9"/>' + place(icon('key'), 720, 228, 64) +
        place(mascot('fox', 'happy'), 84, 330, 104);
    } else if (name === 'city') {
      label = 'City street';
      var bld = function (x, w, h, c) {
        var s = '<rect x="' + x + '" y="' + (330 - h) + '" width="' + w + '" height="' + h + '" rx="10" fill="' + c + '"/>', r, col;
        for (r = 0; r < Math.floor(h / 58); r++) for (col = 0; col < Math.floor(w / 46); col++)
          s += '<rect x="' + (x + 16 + col * 46) + '" y="' + (352 - h + r * 58) + '" width="26" height="32" rx="6" fill="#FFF3C9"/>';
        return s;
      };
      inner = '<rect width="800" height="450" fill="' + SKY2 + '"/>' + sunG(706, 76, 34) + cloud(150, 72, 0.9) + cloud(430, 52, 0.65) +
        bld(24, 130, 250, '#E58A8A') + bld(168, 118, 196, '#F2C14E') + bld(300, 140, 272, '#7FB3D5') +
        bld(454, 118, 210, '#A9D6A5') + bld(586, 130, 252, '#B9A7D9') +
        '<path d="M24 330 h130 l-14 34 h-102z" fill="' + RED + '"/><path d="M454 330 h118 l-12 34 h-94z" fill="#3E8E8A"/>' +
        '<rect x="44" y="296" width="90" height="30" rx="10" fill="#FFFFFF"/><rect x="474" y="296" width="78" height="30" rx="10" fill="#FFFFFF"/>' +
        '<rect y="364" width="800" height="86" fill="#8B98A8"/><rect y="356" width="800" height="14" fill="#C9D4DF"/>' +
        '<path d="M0 408 h90 M150 408 h90 M300 408 h90 M450 408 h90 M600 408 h90" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"/>' +
        '<g class="anim-bob"><rect x="250" y="252" width="300" height="118" rx="30" fill="#4E9BC4"/>' +
        '<rect x="250" y="252" width="300" height="44" rx="22" fill="#BFE3F2"/>' +
        '<path d="M322 252 v44 M400 252 v44 M478 252 v44" stroke="#4E9BC4" stroke-width="10"/>' +
        '<rect x="274" y="316" width="120" height="20" rx="10" fill="#FFFFFF" opacity="0.85"/>' +
        '<circle cx="312" cy="374" r="26" fill="' + INK + '"/><circle cx="488" cy="374" r="26" fill="' + INK + '"/>' +
        '<circle cx="312" cy="374" r="11" fill="#D8E0EA"/><circle cx="488" cy="374" r="11" fill="#D8E0EA"/>' +
        '<circle cx="528" cy="330" r="10" fill="#FFF3C9"/></g>' +
        pine(762, 372, 0.85) + place(mascot('viking', 'happy'), 96, 300, 118);
    } else if (name === 'workplace') {
      label = 'Dishwasher workplace';
      inner = '<rect width="800" height="450" fill="#E4F0F2"/><rect y="374" width="800" height="76" fill="#BFD9DE"/>' +
        '<rect x="44" y="52" width="712" height="54" rx="16" fill="#FFFFFF" opacity="0.8"/>' +
        place(icon('plate'), 66, 48, 62) + place(icon('glass'), 140, 48, 62) + place(icon('cup'), 214, 48, 62) +
        '<rect x="300" y="68" width="260" height="22" rx="11" fill="#BFD9DE"/>' +
        '<rect x="56" y="150" width="300" height="224" rx="24" fill="#9AA7B8"/>' +
        '<rect x="80" y="176" width="252" height="150" rx="18" fill="#5E6E82"/>' +
        '<rect x="80" y="176" width="252" height="150" rx="18" fill="' + SEA2 + '" opacity="0.55"/>' +
        place(icon('plate'), 104, 206, 92) + place(icon('plate'), 196, 196, 102) +
        '<rect x="80" y="338" width="252" height="16" rx="8" fill="#6E7C90"/>' +
        '<circle cx="316" cy="164" r="9" fill="#7FBF7F"/><circle cx="288" cy="164" r="9" fill="#F2C14E"/>' +
        bubbles(206, 220, 10) +
        '<rect x="392" y="286" width="210" height="88" rx="16" fill="#D8E0EA"/>' +
        '<rect x="412" y="268" width="170" height="34" rx="14" fill="#FFFFFF"/>' +
        '<path d="M497 268 v-42 q0 -22 30 -22" fill="none" stroke="#6E7C90" stroke-width="14" stroke-linecap="round"/>' +
        bubbles(497, 300, 7) +
        '<g><ellipse cx="672" cy="356" rx="62" ry="15" fill="#FFFFFF" stroke="#C9D4DF" stroke-width="4"/>' +
        '<ellipse cx="672" cy="334" rx="62" ry="15" fill="#FFFFFF" stroke="#C9D4DF" stroke-width="4"/>' +
        '<ellipse cx="672" cy="312" rx="62" ry="15" fill="#FFFFFF" stroke="#C9D4DF" stroke-width="4"/>' +
        '<ellipse cx="672" cy="290" rx="62" ry="15" fill="#FFFFFF" stroke="#C9D4DF" stroke-width="4"/></g>' +
        '<g class="anim-bob">' + place(mascot('viking', 'proud'), 606, 96, 168) +
        '<path d="M652 214 h76 l8 92 a12 12 0 0 1 -12 14 h-68 a12 12 0 0 1 -12 -14z" fill="#FFFFFF" opacity="0.94"/>' +
        '<rect x="664" y="262" width="52" height="36" rx="10" fill="#BFE3F2"/></g>';
    } else if (name === 'school') {
      label = 'School';
      inner = '<rect width="800" height="450" fill="#FDF6E0"/><rect y="364" width="800" height="86" fill="#EAD9BE"/>' +
        '<rect x="70" y="48" width="470" height="230" rx="18" fill="#3E5C50" stroke="' + WOOD + '" stroke-width="14"/>' +
        '<text x="112" y="128" font-family="sans-serif" font-size="52" font-weight="700" fill="#FFFFFF">Hei!</text>' +
        '<text x="112" y="196" font-family="sans-serif" font-size="40" fill="#B9D8C2">a  b  c  æ  ø  å</text>' +
        '<path d="M112 236 q60 -16 120 0 q60 16 120 0" fill="none" stroke="#F2C14E" stroke-width="7" stroke-linecap="round"/>' +
        '<rect x="596" y="66" width="150" height="150" rx="16" fill="' + SKY + '" stroke="#FFFFFF" stroke-width="12"/>' +
        '<path d="M671 66 v150 M596 141 h150" stroke="#FFFFFF" stroke-width="8"/>' + sunG(636, 104, 18) +
        '<rect x="120" y="316" width="380" height="26" rx="12" fill="' + WOOD + '"/>' +
        '<rect x="156" y="342" width="22" height="70" fill="#8A5A3B"/><rect x="442" y="342" width="22" height="70" fill="#8A5A3B"/>' +
        place(icon('book'), 176, 228, 96) + place(icon('pencil'), 292, 240, 84) + place(icon('apple'), 396, 244, 76) +
        '<rect x="556" y="330" width="180" height="24" rx="12" fill="' + WOOD + '"/>' +
        '<rect x="584" y="354" width="20" height="58" fill="#8A5A3B"/><rect x="688" y="354" width="20" height="58" fill="#8A5A3B"/>' +
        place(mascot('bird', 'thinking'), 584, 196, 150) + place(mascot('cat', 'happy'), 36, 322, 108);
    } else { /* fjord hero (default) */
      name = 'fjord'; label = 'Norwegian fjord';
      inner = '<rect width="800" height="450" fill="' + SKY2 + '"/>' + sunG(676, 84, 40) +
        cloud(150, 76, 1) + cloud(430, 54, 0.7) + cloud(600, 140, 0.55) +
        '<path d="M0 300 L170 110 L330 300z" fill="#7FA8A0"/><path d="M130 158 L170 110 L212 158 q-20 -12 -42 0 q-20 -12 -40 0z" fill="#FFFFFF"/>' +
        '<path d="M240 300 L450 74 L660 300z" fill="#5E8F84"/><path d="M398 128 L450 74 L504 128 q-26 -16 -54 0 q-26 -16 -52 0z" fill="#FFFFFF"/>' +
        '<path d="M560 300 L700 150 L800 252 V300z" fill="#7FA8A0"/>' +
        '<rect y="296" width="800" height="154" fill="' + SEA + '"/>' +
        '<path d="M0 296 q200 26 400 6 q200 -20 400 4 v-14 h-800z" fill="' + SEA2 + '"/>' +
        waves(348, '#FFFFFF', 7) +
        '<path d="M0 450 V340 q120 -34 210 6 q60 28 40 104z" fill="' + GRASS + '"/>' +
        '<path d="M800 450 V352 q-110 -30 -186 8 q-52 26 -34 90z" fill="' + GRASS + '"/>' +
        scandiHouse(38, 300, 0.92, RED, '#8A4B4B') + scandiHouse(636, 306, 0.8, '#FFFFFF', RED) +
        pine(196, 396, 0.9) + pine(24, 420, 0.7) + pine(612, 404, 0.8) + pine(762, 420, 0.95) +
        '<g class="anim-bob"><path d="M352 372 h130 l-20 34 h-92z" fill="' + RED + '"/>' +
        '<rect x="408" y="300" width="9" height="74" fill="' + WOOD + '"/>' +
        '<path d="M421 304 L478 364 h-57z" fill="#FFFFFF"/><path d="M404 312 L362 364 h42z" fill="#F6E3B8"/>' +
        '<path d="M412 300 h34 l-8 12 h-26z" fill="' + RED + '"/></g>' +
        place(mascot('fox', 'happy'), 96, 356, 92, 'anim-bob') +
        place(mascot('viking', 'wow'), 640, 350, 96, 'anim-bob');
    }
    return svg('0 0 800 450', 'art scene scene-' + name, label, inner);
  }

  /* ---------- weather (viewBox 0 0 400 260) ---------- */
  function weather(kind) {
    var inner = '<rect width="400" height="260" rx="24" fill="' + SKY2 + '"/>', i;
    if (kind === 'rain') {
      var drops = '<g class="anim-rain" stroke="#4E9BC4" stroke-width="6" stroke-linecap="round">';
      for (i = 0; i < 14; i++) {
        var x = 52 + (i * 53) % 300, y = 138 + (i % 3) * 26;
        drops += '<line x1="' + x + '" y1="' + y + '" x2="' + (x - 10) + '" y2="' + (y + 26) + '" style="animation-delay:' + ((i % 5) * 0.18).toFixed(2) + 's"/>';
      }
      inner += cloud(200, 92, 1.5, '#C9D4DF') + drops + '</g>' +
        '<ellipse cx="120" cy="238" rx="66" ry="12" fill="' + SEA2 + '"/><ellipse cx="292" cy="242" rx="54" ry="10" fill="' + SEA2 + '"/>';
    } else if (kind === 'snow') {
      var flakes = '<g class="anim-snow" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round">';
      for (i = 0; i < 16; i++) {
        var fx = 40 + (i * 61) % 330, fy = 128 + (i % 4) * 26;
        flakes += '<g style="animation-delay:' + ((i % 6) * 0.3).toFixed(1) + 's"><path d="M' + (fx - 9) + ' ' + fy + ' h18 M' + fx + ' ' + (fy - 9) + ' v18 M' + (fx - 6) + ' ' + (fy - 6) + ' l12 12 M' + (fx + 6) + ' ' + (fy - 6) + ' l-12 12"/></g>';
      }
      inner = '<rect width="400" height="260" rx="24" fill="#DCEBF5"/>' + cloud(200, 84, 1.45) + flakes + '</g>' +
        '<path d="M0 260 v-26 q100 -30 200 -8 q100 -22 200 4 v30z" fill="#FFFFFF"/>' + pine(52, 246, 0.62) + pine(352, 248, 0.72);
    } else if (kind === 'cloud') {
      inner += sunG(322, 62, 30) + cloud(150, 96, 1.35) + cloud(272, 150, 1.05, '#EAF2F8') + cloud(96, 186, 0.85, '#EAF2F8') +
        '<path d="M0 260 v-20 q110 -28 210 -8 q100 -20 190 2 v26z" fill="' + GRASS + '"/>' + pine(356, 248, 0.6);
    } else if (kind === 'wind') {
      inner += cloud(96, 66, 0.8) + cloud(318, 52, 0.6) +
        '<g class="anim-wave" fill="none" stroke="#7FA8C9" stroke-width="9" stroke-linecap="round">' +
        '<path d="M36 128 h196 q44 0 44 -34 q0 -30 -34 -30 q-26 0 -28 24"/>' +
        '<path d="M20 182 h250 q48 0 48 -38 q0 -32 -38 -32 q-28 0 -30 26"/>' +
        '<path d="M70 228 h150"/></g>' +
        '<path d="M300 150 q22 -20 40 -6 q-16 20 -40 6z" fill="' + GRASS2 + '"/>' +
        '<path d="M120 104 q20 -18 36 -6 q-14 18 -36 6z" fill="#F2C14E"/>' +
        '<path d="M332 214 q20 -18 36 -6 q-14 18 -36 6z" fill="#E58A8A"/>' + pine(56, 252, 0.7);
    } else { /* sun (default) */
      kind = 'sun';
      inner += sunG(200, 112, 54) + cloud(76, 66, 0.7) + cloud(330, 190, 0.62) +
        '<path d="M0 260 v-34 q120 -40 230 -14 q90 -24 170 0 v48z" fill="' + GRASS + '"/>' +
        pine(48, 252, 0.72) + pine(356, 254, 0.6) +
        '<circle cx="120" cy="238" r="8" fill="#E58A8A"/><circle cx="286" cy="244" r="8" fill="#F2C14E"/><circle cx="212" cy="250" r="7" fill="#B9A7D9"/>';
    }
    return svg('0 0 400 260', 'art weather weather-' + kind, 'Weather: ' + kind, inner);
  }

  /* ---------- icons (viewBox 0 0 100 100, consistent rounded stroke) ---------- */
  var ICONS = {
    apple: '<path d="M50 34 q-4 -14 8 -20" fill="none" stroke="#8A5A3B" stroke-width="6"/><path d="M54 22 q18 -12 26 2 q-14 12 -26 -2z" fill="#7FBF7F"/><path d="M50 36 q-22 -16 -34 4 q-10 18 6 38 q10 12 20 8 q4 -2 8 -2 q4 0 8 2 q10 4 20 -8 q16 -20 6 -38 q-12 -20 -34 -4z" fill="#E56B6B"/><ellipse cx="34" cy="52" rx="6" ry="11" fill="#F5A3A3"/>',
    bread: '<path d="M18 44 q-8 -22 16 -26 h32 q24 4 16 26 q6 6 2 14 v20 a8 8 0 0 1 -8 8 h-52 a8 8 0 0 1 -8 -8 v-20 q-4 -8 2 -14z" fill="#E8B06B"/><path d="M32 38 q6 -8 14 -4 M52 34 q8 -4 14 4" fill="none" stroke="#C98A45" stroke-width="6"/>',
    coffee: '<path d="M18 36 h52 v30 a20 20 0 0 1 -20 20 h-12 a20 20 0 0 1 -20 -20z" fill="#FFFFFF"/><path d="M70 42 q20 -2 18 14 q-2 16 -20 14" fill="none"/><ellipse cx="44" cy="40" rx="24" ry="6" fill="#8A5A3B"/><path d="M34 24 q-6 -8 0 -16 M52 24 q-6 -8 0 -16" fill="none" stroke="#B9C9D9" stroke-width="6"/><path d="M14 92 h64" stroke="#E58A8A" stroke-width="7"/>',
    milk: '<path d="M34 22 l16 -12 16 12 v62 a6 6 0 0 1 -6 6 h-20 a6 6 0 0 1 -6 -6z" fill="#FFFFFF"/><path d="M34 22 h32 M50 10 v12" fill="none"/><rect x="34" y="48" width="32" height="24" fill="#BFE3F2"/><circle cx="50" cy="60" r="8" fill="#FFFFFF"/><circle cx="46" cy="57" r="2" fill="#3B4252"/><circle cx="54" cy="57" r="2" fill="#3B4252"/>',
    water: '<path d="M50 8 q26 34 26 52 a26 26 0 1 1 -52 0 q0 -18 26 -52z" fill="#7FC4DC"/><path d="M38 58 a12 14 0 0 0 8 16" fill="none" stroke="#FFFFFF" stroke-width="6"/>',
    rice: '<path d="M12 52 h76 a38 30 0 0 1 -76 0z" fill="#7FB3D5"/><path d="M22 52 q4 -22 28 -22 q24 0 28 22z" fill="#FFFFFF"/><path d="M36 38 q4 -4 8 0 M52 34 q4 -4 8 0 M44 44 q4 -4 8 0" fill="none" stroke="#D8E0EA" stroke-width="5"/><path d="M58 28 L86 8 M68 32 L92 16" stroke="#B07B4F" stroke-width="6"/>',
    chicken: '<ellipse cx="46" cy="58" rx="30" ry="26" fill="#F2C14E"/><circle cx="70" cy="34" r="16" fill="#F2C14E"/><path d="M62 20 q2 -12 12 -10 q0 8 6 8 q8 -4 10 4 q-12 8 -28 -2z" fill="#E56B6B"/><path d="M84 36 l14 5 -14 7z" fill="#F08A3C"/><circle cx="74" cy="32" r="3.5" fill="#3B4252"/><path d="M30 56 q14 -12 28 0 q-12 16 -28 0z" fill="#E0A83E"/><path d="M40 84 v8 M58 84 v8" stroke="#F08A3C" stroke-width="6"/>',
    egg: '<ellipse cx="50" cy="54" rx="30" ry="38" fill="#FFFFFF"/><circle cx="50" cy="60" r="15" fill="#F2C14E"/><circle cx="44" cy="54" r="4" fill="#FFD66E"/>',
    cheese: '<path d="M10 70 L86 30 q8 -4 8 6 v34 a8 8 0 0 1 -8 8 h-68 a8 8 0 0 1 -8 -8z" fill="#F6C453"/><circle cx="38" cy="62" r="8" fill="#E0A83E"/><circle cx="66" cy="54" r="6" fill="#E0A83E"/><circle cx="58" cy="70" r="5" fill="#E0A83E"/>',
    fish: '<path d="M8 50 q26 -28 54 -20 q18 6 30 20 q-12 14 -30 20 q-28 8 -54 -20z" fill="#7FC4DC"/><path d="M14 50 L4 32 q16 2 20 18 q-4 16 -20 18z" fill="#4E9BC4"/><circle cx="74" cy="44" r="5" fill="#3B4252"/><path d="M56 34 q10 16 0 32" fill="none" stroke="#4E9BC4" stroke-width="6"/><circle cx="86" cy="24" r="5" fill="#BFE3F2"/><circle cx="94" cy="14" r="4" fill="#BFE3F2"/>',
    cake: '<rect x="16" y="56" width="68" height="32" rx="8" fill="#F4B8C6"/><rect x="16" y="56" width="68" height="14" rx="7" fill="#FFFFFF"/><path d="M16 70 q10 12 20 0 q10 12 20 0 q10 12 20 0 q6 8 8 2 v-16 h-68z" fill="#FFFFFF"/><path d="M36 56 v-20 M50 56 v-24 M64 56 v-20" stroke="#7FB3D5" stroke-width="7"/><circle cx="36" cy="30" r="6" fill="#FFD66E"/><circle cx="50" cy="25" r="7" fill="#FFD66E"/><circle cx="64" cy="30" r="6" fill="#FFD66E"/><path d="M10 92 h80" stroke="#E58A8A" stroke-width="7"/>',
    banana: '<path d="M24 14 q-4 52 44 66 q14 4 20 -6 q-44 -8 -50 -58z" fill="#FFD66E"/><path d="M30 22 q2 40 38 52" fill="none" stroke="#EBCB7A" stroke-width="6"/><path d="M22 14 q8 -8 16 -4 l-4 10z" fill="#7FBF7F"/>',
    orange: '<circle cx="50" cy="58" r="34" fill="#F59A4B"/><path d="M50 26 q0 -12 10 -16" fill="none" stroke="#8A5A3B" stroke-width="6"/><path d="M52 16 q18 -10 26 4 q-14 10 -26 -4z" fill="#7FBF7F"/><circle cx="38" cy="48" r="3" fill="#E07F33"/><circle cx="60" cy="66" r="3" fill="#E07F33"/><circle cx="46" cy="74" r="3" fill="#E07F33"/>',
    carrot: '<path d="M62 34 q22 6 16 24 q-8 24 -44 34 q-6 2 -4 -6 q8 -36 32 -52z" fill="#F08A3C"/><path d="M50 56 l14 4 M42 70 l12 3" stroke="#D96F26" stroke-width="6"/><path d="M62 34 q-4 -22 -20 -26 q12 16 12 28 M64 32 q6 -22 24 -24 q-8 18 -18 28 M66 36 q18 -12 30 -6 q-12 14 -26 14" fill="none" stroke="#5FA86B" stroke-width="8"/>',
    potato: '<ellipse cx="50" cy="56" rx="36" ry="30" fill="#D9A86C" transform="rotate(-14 50 56)"/><circle cx="36" cy="48" r="4" fill="#B9835A"/><circle cx="60" cy="62" r="4" fill="#B9835A"/><circle cx="52" cy="42" r="3" fill="#B9835A"/><circle cx="42" cy="70" r="3" fill="#B9835A"/><path d="M58 30 q10 -16 26 -14 q-6 16 -22 18z" fill="#7FBF7F"/>',
    soup: '<path d="M10 48 h80 a40 32 0 0 1 -80 0z" fill="#E58A8A"/><ellipse cx="50" cy="48" rx="40" ry="9" fill="#F2A65A"/><circle cx="36" cy="48" r="5" fill="#7FBF7F"/><circle cx="56" cy="50" r="5" fill="#E56B6B"/><circle cx="68" cy="46" r="4" fill="#7FBF7F"/><path d="M34 32 q-6 -8 0 -16 M52 32 q-6 -8 0 -16 M68 32 q-6 -8 0 -16" fill="none" stroke="#B9C9D9" stroke-width="6"/><path d="M30 90 h40" stroke="#C96A6A" stroke-width="7"/>',
    tea: '<path d="M16 38 h54 v26 a22 22 0 0 1 -22 22 h-10 a22 22 0 0 1 -22 -22z" fill="#B9A7D9"/><path d="M70 44 q20 -2 18 14 q-2 16 -20 14" fill="none"/><ellipse cx="43" cy="42" rx="25" ry="6" fill="#C98A45"/><path d="M58 42 l14 -26" stroke="#8A5A3B" stroke-width="5"/><rect x="66" y="8" width="18" height="18" rx="4" fill="#F6E3B8"/><path d="M12 94 h66" stroke="#9A84C4" stroke-width="7"/>',
    juice: '<path d="M26 24 h48 l-6 62 a8 8 0 0 1 -8 8 h-20 a8 8 0 0 1 -8 -8z" fill="#FDF3E3"/><path d="M29 44 h42 l-4 42 a6 6 0 0 1 -6 6 h-22 a6 6 0 0 1 -6 -6z" fill="#F59A4B"/><path d="M58 40 L74 10" stroke="#E56B6B" stroke-width="8"/><circle cx="76" cy="34" r="13" fill="#FFD66E"/><path d="M76 24 v20 M66 34 h20" stroke="#F2C14E" stroke-width="4"/>',
    cat: '<path d="M26 40 L20 12 L48 28z M74 40 L80 12 L52 28z" fill="#9AA7B8"/><path d="M29 34 L26 20 L40 28z M71 34 L74 20 L60 28z" fill="#F4B8C6"/><ellipse cx="50" cy="58" rx="34" ry="30" fill="#AEBACA"/><path d="M40 32 v10 M50 30 v12 M60 32 v10" stroke="#6E7C90" stroke-width="6"/><circle cx="38" cy="56" r="4.5" fill="#3B4252"/><circle cx="62" cy="56" r="4.5" fill="#3B4252"/><path d="M45 68 h10 l-5 7z" fill="#E58AA5"/><path d="M14 64 l14 2 M16 76 l13 -3 M86 64 l-14 2 M84 76 l-13 -3" stroke="#D8E0EA" stroke-width="4"/>',
    dog: '<ellipse cx="22" cy="50" rx="13" ry="26" fill="#8A5A3B"/><ellipse cx="78" cy="50" rx="13" ry="26" fill="#8A5A3B"/><ellipse cx="50" cy="54" rx="33" ry="32" fill="#D9A86C"/><ellipse cx="50" cy="70" rx="17" ry="13" fill="#F6E3B8"/><ellipse cx="50" cy="63" rx="8" ry="6" fill="#3B4252"/><circle cx="37" cy="48" r="4.5" fill="#3B4252"/><circle cx="63" cy="48" r="4.5" fill="#3B4252"/><path d="M50 69 v6 M50 75 q-6 6 -12 2 M50 75 q6 6 12 2" fill="none"/><path d="M44 84 q6 8 12 0 v8 q-6 5 -12 0z" fill="#E58AA5"/>',
    bird: '<ellipse cx="50" cy="56" rx="30" ry="34" fill="#6FA8D8"/><ellipse cx="50" cy="68" rx="18" ry="20" fill="#EAF4FB"/><ellipse cx="22" cy="60" rx="9" ry="19" fill="#4E86BC"/><ellipse cx="78" cy="60" rx="9" ry="19" fill="#4E86BC"/><path d="M50 24 q-2 -14 -14 -18 q12 -4 16 6 q2 -12 14 -14 q-6 10 -4 18z" fill="#4E86BC"/><circle cx="39" cy="46" r="4.5" fill="#3B4252"/><circle cx="61" cy="46" r="4.5" fill="#3B4252"/><path d="M40 54 q10 -5 20 0 l-10 11z" fill="#F2A93B"/><path d="M40 90 v6 M60 90 v6" stroke="#D98A26" stroke-width="5"/>',
    bear: '<circle cx="26" cy="28" r="15" fill="#A9744F"/><circle cx="74" cy="28" r="15" fill="#A9744F"/><circle cx="26" cy="28" r="7" fill="#E8C39A"/><circle cx="74" cy="28" r="7" fill="#E8C39A"/><circle cx="50" cy="56" r="34" fill="#B9835A"/><ellipse cx="50" cy="68" rx="17" ry="13" fill="#EFD3AC"/><ellipse cx="50" cy="62" rx="7" ry="5" fill="#3B4252"/><circle cx="37" cy="48" r="4.5" fill="#3B4252"/><circle cx="63" cy="48" r="4.5" fill="#3B4252"/><path d="M50 67 q0 7 -9 8 M50 67 q0 7 9 8" fill="none"/>',
    fox: '<path d="M24 42 L16 10 L48 28z M76 42 L84 10 L52 28z" fill="#F08A3C"/><path d="M27 34 L23 19 L39 28z M73 34 L77 19 L61 28z" fill="#7A4A2B"/><ellipse cx="50" cy="56" rx="35" ry="32" fill="#F59A4B"/><path d="M18 60 q4 28 32 28 q28 0 32 -28 q-12 10 -20 2 q-6 -5 -12 -5 q-6 0 -12 5 q-8 8 -20 -2z" fill="#FFF6E9"/><ellipse cx="50" cy="70" rx="7" ry="5" fill="#3B4252"/><circle cx="36" cy="50" r="4.5" fill="#3B4252"/><circle cx="64" cy="50" r="4.5" fill="#3B4252"/>',
    'fish-animal': '<path d="M6 50 q28 -30 56 -20 q18 6 32 20 q-14 14 -32 20 q-28 10 -56 -20z" fill="#F2A65A"/><path d="M14 50 L2 30 q18 2 22 20 q-4 18 -22 20z" fill="#E07F33"/><circle cx="76" cy="44" r="5" fill="#3B4252"/><path d="M58 32 q10 18 0 36" fill="none" stroke="#E07F33" stroke-width="6"/><path d="M36 36 q8 -12 20 -12 q-4 12 -12 16z" fill="#E07F33"/><circle cx="88" cy="22" r="5" fill="#BFE3F2"/><circle cx="96" cy="12" r="4" fill="#BFE3F2"/>',
    horse: '<path d="M34 90 V44 q0 -20 16 -30 l8 -6 q6 -4 10 2 l16 22 q4 6 -2 10 l-14 8 q-4 2 -8 0 l-6 -4 v44z" fill="#B9835A"/><path d="M50 14 q-16 4 -18 26 q-2 26 6 44 l10 -8 q-8 -34 8 -54z" fill="#6E4A2F"/><path d="M56 10 l-4 -8 M68 14 l2 -9" stroke="#B9835A" stroke-width="8"/><circle cx="62" cy="34" r="4" fill="#3B4252"/><ellipse cx="78" cy="44" rx="4" ry="6" fill="#8A5A3B" transform="rotate(30 78 44)"/><path d="M34 90 h28" stroke="#6E4A2F" stroke-width="7"/>',
    cow: '<ellipse cx="16" cy="44" rx="12" ry="8" fill="#F4B8C6" transform="rotate(-24 16 44)"/><ellipse cx="84" cy="44" rx="12" ry="8" fill="#F4B8C6" transform="rotate(24 84 44)"/><path d="M28 26 q-10 -14 -22 -12 q4 14 16 18z M72 26 q10 -14 22 -12 q-4 14 -16 18z" fill="#F6E3B8"/><ellipse cx="50" cy="56" rx="33" ry="34" fill="#FFFFFF"/><path d="M24 40 q12 -12 24 -4 q-2 16 -16 16 q-10 -2 -8 -12z" fill="#3B4252"/><ellipse cx="50" cy="74" rx="21" ry="15" fill="#F4B8C6"/><circle cx="42" cy="74" r="4" fill="#C96A8A"/><circle cx="58" cy="74" r="4" fill="#C96A8A"/><circle cx="38" cy="50" r="4.5" fill="#3B4252"/><circle cx="62" cy="50" r="4.5" fill="#3B4252"/>',
    sheep: '<circle cx="30" cy="40" r="16" fill="#FFFFFF"/><circle cx="50" cy="30" r="18" fill="#FFFFFF"/><circle cx="70" cy="40" r="16" fill="#FFFFFF"/><circle cx="26" cy="60" r="14" fill="#FFFFFF"/><circle cx="74" cy="60" r="14" fill="#FFFFFF"/><ellipse cx="50" cy="60" rx="19" ry="22" fill="#6E5A4E"/><ellipse cx="30" cy="56" rx="9" ry="6" fill="#6E5A4E" transform="rotate(-30 30 56)"/><ellipse cx="70" cy="56" rx="9" ry="6" fill="#6E5A4E" transform="rotate(30 70 56)"/><circle cx="43" cy="56" r="3.5" fill="#FFFFFF"/><circle cx="57" cy="56" r="3.5" fill="#FFFFFF"/><path d="M43 70 q7 6 14 0" fill="none" stroke="#FFFFFF" stroke-width="4"/><path d="M38 86 v8 M62 86 v8" stroke="#6E5A4E" stroke-width="7"/>',
    house: '<path d="M14 50 L50 14 L86 50" fill="none" stroke="#8A4B4B" stroke-width="10"/><rect x="24" y="46" width="52" height="42" rx="6" fill="#D95D5D"/><rect x="42" y="62" width="16" height="26" rx="4" fill="#FFFFFF"/><rect x="30" y="54" width="12" height="12" rx="3" fill="#FFF3C9"/><rect x="58" y="54" width="12" height="12" rx="3" fill="#FFF3C9"/>',
    apartment: '<rect x="26" y="8" width="48" height="84" rx="8" fill="#F2C14E"/><rect x="36" y="20" width="12" height="14" rx="3" fill="#FFF3C9"/><rect x="54" y="20" width="12" height="14" rx="3" fill="#BFE3F2"/><rect x="36" y="42" width="12" height="14" rx="3" fill="#BFE3F2"/><rect x="54" y="42" width="12" height="14" rx="3" fill="#FFF3C9"/><rect x="43" y="66" width="14" height="26" rx="4" fill="#8A5A3B"/><path d="M12 92 h76" stroke="#7FBF7F" stroke-width="7"/>',
    room: '<path d="M14 14 h72 v58 h-72z" fill="#FDF3E3"/><path d="M14 72 L4 92 h92 L86 72" fill="#E8CFA8"/><rect x="56" y="26" width="20" height="20" rx="4" fill="#BFE3F2"/><path d="M20 62 h34 v10 h-34z" fill="#7FB3D5"/><rect x="20" y="50" width="14" height="14" rx="5" fill="#9CC8E2"/><path d="M30 34 v18 M22 52 h16" stroke="#E9B44C" stroke-width="6"/><path d="M18 36 a12 12 0 0 1 24 0z" fill="#F2C14E"/>',
    kitchen: '<rect x="14" y="34" width="72" height="54" rx="8" fill="#D8E0EA"/><rect x="14" y="34" width="72" height="14" rx="7" fill="#9AA7B8"/><circle cx="32" cy="41" r="4" fill="#3B4252"/><circle cx="50" cy="41" r="4" fill="#3B4252"/><circle cx="68" cy="41" r="4" fill="#3B4252"/><rect x="24" y="56" width="52" height="24" rx="6" fill="#5E6E82"/><rect x="30" y="61" width="40" height="14" rx="4" fill="#BFE3F2" opacity="0.7"/><path d="M28 22 q22 -14 44 0" fill="none" stroke="#E58A8A" stroke-width="7"/><circle cx="50" cy="16" r="7" fill="#E58A8A"/>',
    bathroom: '<path d="M12 48 h76 v8 a24 24 0 0 1 -24 24 h-28 a24 24 0 0 1 -24 -24z" fill="#FFFFFF"/><path d="M12 48 q10 -12 24 -4 q12 -12 28 -4 q14 -8 24 8" fill="#BFE3F2"/><path d="M24 48 V26 q0 -12 14 -12" fill="none" stroke="#6E7C90" stroke-width="8"/><circle cx="44" cy="16" r="7" fill="#9AA7B8"/><path d="M26 84 l-6 10 M74 84 l6 10" stroke="#6E7C90" stroke-width="7"/><circle cx="56" cy="34" r="6" fill="#FFFFFF"/><circle cx="72" cy="28" r="5" fill="#FFFFFF"/>',
    bed: '<path d="M10 78 V34 a8 8 0 0 1 16 0 v22 h64 v22" fill="none" stroke="#B07B4F" stroke-width="9"/><rect x="18" y="56" width="72" height="20" rx="9" fill="#7FB3D5"/><rect x="20" y="44" width="30" height="18" rx="8" fill="#FFFFFF"/><path d="M52 56 q18 -8 38 0 v20 h-38z" fill="#9CC8E2"/><path d="M64 38 q4 -8 12 -6 M78 30 q6 -6 12 -2" fill="none" stroke="#8AA5C4" stroke-width="5"/>',
    sofa: '<rect x="18" y="34" width="64" height="36" rx="16" fill="#7FB3D5"/><rect x="8" y="50" width="20" height="30" rx="10" fill="#5E97BE"/><rect x="72" y="50" width="20" height="30" rx="10" fill="#5E97BE"/><rect x="24" y="58" width="52" height="20" rx="10" fill="#9CC8E2"/><rect x="40" y="48" width="20" height="18" rx="6" fill="#F2C14E"/><path d="M24 84 v8 M76 84 v8" stroke="#8A5A3B" stroke-width="7"/>',
    table: '<rect x="8" y="36" width="84" height="12" rx="6" fill="#B07B4F"/><path d="M22 48 v42 M78 48 v42" stroke="#8A5A3B" stroke-width="9"/><ellipse cx="50" cy="30" rx="20" ry="7" fill="#FFFFFF"/><circle cx="50" cy="24" r="9" fill="#E56B6B"/><path d="M50 16 q2 -8 10 -8" fill="none" stroke="#5FA86B" stroke-width="5"/>',
    chair: '<rect x="30" y="10" width="40" height="42" rx="12" fill="#E58A8A"/><rect x="24" y="52" width="52" height="14" rx="7" fill="#C96A6A"/><path d="M32 66 v26 M68 66 v26" stroke="#8A5A3B" stroke-width="8"/><path d="M32 80 h36" stroke="#8A5A3B" stroke-width="6"/>',
    door: '<rect x="28" y="8" width="44" height="84" rx="8" fill="#D95D5D"/><rect x="38" y="20" width="24" height="26" rx="5" fill="#E58A8A"/><rect x="38" y="56" width="24" height="26" rx="5" fill="#E58A8A"/><circle cx="64" cy="52" r="5" fill="#F2C14E"/><path d="M16 92 h68" stroke="#C9A276" stroke-width="7"/>',
    key: '<circle cx="32" cy="34" r="20" fill="none" stroke="#E9B44C" stroke-width="11"/><path d="M46 48 L84 86 M70 72 l14 -12 M80 82 l12 -12" fill="none" stroke="#E9B44C" stroke-width="11"/>',
    lamp: '<path d="M28 44 a22 22 0 0 1 44 0z" fill="#F2C14E"/><circle cx="50" cy="50" r="10" fill="#FFF3C9"/><path d="M50 58 v26 M32 90 h36" stroke="#6E7C90" stroke-width="8"/><path d="M18 30 l-8 -8 M82 30 l8 -8 M50 14 V4" stroke="#F2C14E" stroke-width="6"/>',
    window: '<rect x="18" y="12" width="64" height="72" rx="10" fill="#BFE3F2"/><path d="M50 12 v72 M18 48 h64" stroke="#FFFFFF" stroke-width="9"/><circle cx="34" cy="30" r="8" fill="#FFD66E"/><path d="M18 72 q16 -16 32 -6 q16 -12 32 2 v16 h-64z" fill="#A9D6A5"/><rect x="12" y="84" width="76" height="9" rx="4" fill="#B07B4F"/>',
    phone: '<rect x="30" y="6" width="40" height="88" rx="12" fill="#3B4252"/><rect x="37" y="18" width="26" height="56" rx="5" fill="#BFE3F2"/><circle cx="50" cy="84" r="4" fill="#D8E0EA"/><path d="M44 36 q6 -8 12 0 q-2 12 -6 16 q-4 -4 -6 -16z" fill="#7FBF7F"/>',
    computer: '<rect x="12" y="16" width="76" height="54" rx="10" fill="#3B4252"/><rect x="19" y="23" width="62" height="40" rx="6" fill="#BFE3F2"/><circle cx="50" cy="38" r="10" fill="#FFD66E"/><path d="M19 63 q16 -14 31 -6 q15 -10 31 0z" fill="#A9D6A5"/><path d="M50 70 v10 M30 88 h40" stroke="#6E7C90" stroke-width="8"/>',
    book: '<path d="M50 24 q-16 -12 -36 -8 v64 q20 -4 36 8 q16 -12 36 -8 v-64 q-20 -4 -36 8z" fill="#FFFFFF"/><path d="M50 24 v64" stroke="#D8E0EA" stroke-width="6"/><path d="M14 16 q20 -4 36 8 q16 -12 36 -8 l-4 10 q-18 -2 -32 8 q-14 -10 -32 -8z" fill="#E56B6B"/><path d="M24 40 q10 -2 18 2 M24 54 q10 -2 18 2 M58 42 q8 -4 18 -2 M58 56 q8 -4 18 -2" fill="none" stroke="#B9C9D9" stroke-width="5"/>',
    pencil: '<path d="M22 78 L66 14 q4 -6 10 -2 l10 8 q4 6 -2 10 L40 92 l-22 6z" fill="#F2C14E"/><path d="M22 78 l18 14 M18 98 l4 -20 18 14z" fill="#F6E3B8"/><path d="M18 98 l10 -3 -7 -7z" fill="#3B4252"/><path d="M62 22 l16 12" stroke="#E58A8A" stroke-width="10"/>',
    bag: '<path d="M22 34 h56 l6 52 a8 8 0 0 1 -8 9 h-52 a8 8 0 0 1 -8 -9z" fill="#7FBF7F"/><path d="M36 34 v-6 a14 14 0 0 1 28 0 v6" fill="none" stroke="#4E937A" stroke-width="8"/><circle cx="50" cy="64" r="13" fill="#FFFFFF"/><path d="M43 64 q7 -10 14 0 q-7 8 -14 0z" fill="#E56B6B"/>',
    money: '<rect x="8" y="28" width="84" height="46" rx="10" fill="#7FBF7F"/><circle cx="50" cy="51" r="16" fill="#DFF0E4"/><text x="50" y="60" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#3E7D4E">kr</text><circle cx="22" cy="51" r="5" fill="#DFF0E4"/><circle cx="78" cy="51" r="5" fill="#DFF0E4"/>',
    card: '<rect x="8" y="24" width="84" height="54" rx="12" fill="#4E9BC4"/><rect x="8" y="36" width="84" height="12" fill="#2F6E8F"/><rect x="18" y="58" width="22" height="14" rx="4" fill="#FFD66E"/><path d="M52 66 h28" stroke="#FFFFFF" stroke-width="6"/>',
    ticket: '<path d="M10 30 h80 v16 a10 10 0 0 0 0 20 v16 h-80 v-16 a10 10 0 0 0 0 -20z" fill="#F6C453"/><path d="M64 32 v52" stroke="#FFFFFF" stroke-width="6" stroke-dasharray="2 9"/><path d="M22 46 h30 M22 62 h22" stroke="#B98A1F" stroke-width="7"/><path d="M78 46 l3 7 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1z" fill="#E56B6B"/>',
    bus: '<rect x="14" y="14" width="72" height="62" rx="16" fill="#4E9BC4"/><rect x="22" y="24" width="56" height="24" rx="8" fill="#BFE3F2"/><path d="M50 24 v24" stroke="#4E9BC4" stroke-width="7"/><rect x="30" y="56" width="40" height="9" rx="4" fill="#FFFFFF"/><circle cx="30" cy="80" r="10" fill="#3B4252"/><circle cx="70" cy="80" r="10" fill="#3B4252"/><circle cx="30" cy="80" r="4" fill="#D8E0EA"/><circle cx="70" cy="80" r="4" fill="#D8E0EA"/><circle cx="24" cy="62" r="5" fill="#FFF3C9"/><circle cx="76" cy="62" r="5" fill="#FFF3C9"/>',
    train: '<rect x="22" y="10" width="56" height="62" rx="18" fill="#E56B6B"/><rect x="31" y="20" width="38" height="24" rx="8" fill="#BFE3F2"/><circle cx="37" cy="58" r="6" fill="#FFF3C9"/><circle cx="63" cy="58" r="6" fill="#FFF3C9"/><path d="M34 72 L20 94 M66 72 L80 94 M28 84 h44" stroke="#6E7C90" stroke-width="7"/><path d="M50 10 V2" stroke="#3B4252" stroke-width="6"/>',
    car: '<path d="M16 62 q2 -16 18 -20 l8 -16 q3 -6 10 -6 h20 q7 0 11 6 l9 16 q14 4 16 20 v14 a6 6 0 0 1 -6 6 h-6 M16 62 v14 a6 6 0 0 0 6 6 h6" fill="#E58A8A"/><path d="M28 82 h8 M64 82 h8" stroke="#C96A6A" stroke-width="8"/><path d="M34 44 l7 -14 h18 v14z M64 44 V30 h7 l8 14z" fill="#BFE3F2"/><circle cx="32" cy="80" r="11" fill="#3B4252"/><circle cx="72" cy="80" r="11" fill="#3B4252"/><circle cx="32" cy="80" r="4.5" fill="#D8E0EA"/><circle cx="72" cy="80" r="4.5" fill="#D8E0EA"/>',
    plane: '<path d="M8 58 q40 -6 62 -26 l10 -14 q4 -6 10 -2 q5 4 1 11 l-14 24 q10 2 14 8 l-12 4 -16 -6 -14 14 -8 -2 6 -14 q-18 4 -34 8z" fill="#7FB3D5"/><path d="M40 48 l-14 -22 12 -2 14 16z" fill="#4E86BC"/><circle cx="66" cy="34" r="4" fill="#FFFFFF"/><circle cx="54" cy="42" r="4" fill="#FFFFFF"/><path d="M10 84 q16 -10 32 0 q16 10 32 0" fill="none" stroke="#BFE3F2" stroke-width="7"/>',
    bicycle: '<circle cx="26" cy="70" r="19" fill="none" stroke="#3B4252" stroke-width="7"/><circle cx="76" cy="70" r="19" fill="none" stroke="#3B4252" stroke-width="7"/><path d="M26 70 L46 42 h22 L76 70 L50 70 L38 44 M68 42 l8 28 M62 34 h12" fill="none" stroke="#E56B6B" stroke-width="7"/><path d="M34 36 h16" stroke="#3B4252" stroke-width="8"/><circle cx="50" cy="70" r="6" fill="#F2C14E"/>',
    boat: '<path d="M14 66 h72 l-12 22 a8 8 0 0 1 -7 4 h-34 a8 8 0 0 1 -7 -4z" fill="#D95D5D"/><rect x="48" y="14" width="7" height="52" fill="#B07B4F"/><path d="M58 18 L86 60 h-28z" fill="#FFFFFF"/><path d="M45 26 L22 60 h23z" fill="#F6E3B8"/><path d="M6 96 q12 -8 24 0 q12 8 24 0 q12 -8 24 0 q12 8 24 0" fill="none" stroke="#7FC4DC" stroke-width="6"/>',
    sun: '<g stroke="#F2C14E" stroke-width="8"><path d="M50 4 v12 M50 84 v12 M4 50 h12 M84 50 h12 M17 17 l9 9 M74 74 l9 9 M83 17 l-9 9 M26 74 l-9 9"/></g><circle cx="50" cy="50" r="26" fill="#FFD66E"/><circle cx="41" cy="46" r="4" fill="#3B4252"/><circle cx="59" cy="46" r="4" fill="#3B4252"/><path d="M40 56 q10 10 20 0" fill="none"/>',
    rain: '<ellipse cx="50" cy="38" rx="34" ry="22" fill="#C9D4DF"/><circle cx="32" cy="44" r="16" fill="#C9D4DF"/><circle cx="66" cy="44" r="17" fill="#C9D4DF"/><path d="M30 68 l-6 16 M52 68 l-6 16 M74 68 l-6 16" stroke="#4E9BC4" stroke-width="8"/>',
    snow: '<g stroke="#7FC4DC" stroke-width="8"><path d="M50 8 v84 M14 29 l72 42 M86 29 L14 71"/><path d="M50 8 l-12 12 M50 8 l12 12 M50 92 l-12 -12 M50 92 l12 -12"/></g><circle cx="50" cy="50" r="9" fill="#BFE3F2"/>',
    cloud: '<ellipse cx="50" cy="58" rx="36" ry="24" fill="#EAF2F8"/><circle cx="32" cy="64" r="17" fill="#EAF2F8"/><circle cx="52" cy="44" r="22" fill="#FFFFFF"/><circle cx="70" cy="64" r="16" fill="#EAF2F8"/><circle cx="42" cy="58" r="4" fill="#3B4252"/><circle cx="62" cy="58" r="4" fill="#3B4252"/><path d="M44 68 q8 7 16 0" fill="none"/>',
    wind: '<path d="M12 36 h52 q16 0 16 -15 q0 -13 -14 -13 q-11 0 -12 10 M6 58 h66 q18 0 18 -17 q0 -14 -15 -14 q-12 0 -13 11 M18 80 h42" fill="none" stroke="#7FA8C9" stroke-width="9"/><path d="M72 76 q14 -12 24 -4 q-10 12 -24 4z" fill="#A9D6A5"/>',
    moon: '<path d="M66 10 a40 40 0 1 0 24 62 a32 32 0 0 1 -24 -62z" fill="#F6C453"/><circle cx="38" cy="48" r="4" fill="#3B4252"/><path d="M30 62 q8 7 16 2" fill="none"/><path d="M78 16 l2.5 6 6 1 -4.5 4 1 6 -5 -3.5 -5 3.5 1 -6 -4.5 -4 6 -1z" fill="#F2C14E"/>',
    star: '<path d="M50 6 l13 28 30 4 -22 21 6 30 -27 -15 -27 15 6 -30 L7 38 l30 -4z" fill="#FFD66E"/><circle cx="42" cy="46" r="4" fill="#3B4252"/><circle cx="58" cy="46" r="4" fill="#3B4252"/><path d="M42 56 q8 8 16 0" fill="none"/>',
    heart: '<path d="M50 88 q-38 -24 -38 -50 a20 20 0 0 1 38 -10 a20 20 0 0 1 38 10 q0 26 -38 50z" fill="#E56B6B"/><ellipse cx="32" cy="38" rx="7" ry="11" fill="#F5A3A3" transform="rotate(-20 32 38)"/>',
    plate: '<circle cx="50" cy="50" r="40" fill="#FFFFFF"/><circle cx="50" cy="50" r="27" fill="none" stroke="#C9D4DF" stroke-width="6"/><circle cx="42" cy="42" r="4" fill="#BFE3F2"/><circle cx="58" cy="58" r="4" fill="#BFE3F2"/>',
    glass: '<path d="M28 12 h44 l-6 74 a8 8 0 0 1 -8 8 h-16 a8 8 0 0 1 -8 -8z" fill="#EAF4FB"/><path d="M31 40 h38 l-4 46 a6 6 0 0 1 -6 6 h-18 a6 6 0 0 1 -6 -6z" fill="#7FC4DC"/><circle cx="44" cy="58" r="5" fill="#FFFFFF" opacity="0.8"/><circle cx="56" cy="72" r="4" fill="#FFFFFF" opacity="0.8"/>',
    cup: '<path d="M20 30 h50 v34 a18 18 0 0 1 -18 18 h-14 a18 18 0 0 1 -18 -18z" fill="#E58A8A"/><path d="M70 38 q20 -2 18 15 q-2 16 -20 14" fill="none"/><ellipse cx="45" cy="34" rx="23" ry="6" fill="#8A5A3B"/><path d="M36 18 q-6 -7 0 -14 M54 18 q-6 -7 0 -14" fill="none" stroke="#B9C9D9" stroke-width="6"/>',
    knife: '<path d="M64 6 q22 22 8 48 l-14 10 L40 44 q14 -26 24 -38z" fill="#D8E0EA"/><path d="M40 44 L14 84 q-4 7 3 10 q6 3 11 -4 l30 -38z" fill="#B07B4F"/><circle cx="28" cy="76" r="3.5" fill="#8A5A3B"/>',
    fork: '<path d="M34 8 v26 M50 8 v26 M66 8 v26 M34 34 q0 14 16 14 q16 0 16 -14 M50 48 v44" fill="none" stroke="#9AA7B8" stroke-width="9"/>',
    spoon: '<ellipse cx="50" cy="30" rx="19" ry="24" fill="#D8E0EA"/><ellipse cx="50" cy="30" rx="11" ry="16" fill="#B9C9D9"/><path d="M50 54 v38" stroke="#9AA7B8" stroke-width="11"/>',
    soap: '<rect x="14" y="42" width="72" height="42" rx="20" fill="#F4B8C6"/><ellipse cx="50" cy="63" rx="20" ry="12" fill="#FFFFFF" opacity="0.75"/><circle cx="30" cy="30" r="11" fill="#BFE3F2"/><circle cx="54" cy="20" r="8" fill="#BFE3F2"/><circle cx="74" cy="32" r="9" fill="#BFE3F2"/><circle cx="66" cy="14" r="5" fill="#BFE3F2"/>',
    machine: '<rect x="18" y="10" width="64" height="82" rx="12" fill="#9AA7B8"/><rect x="28" y="30" width="44" height="46" rx="9" fill="#5E6E82"/><rect x="28" y="30" width="44" height="46" rx="9" fill="#A8DCEC" opacity="0.6"/><circle cx="50" cy="53" r="15" fill="#FFFFFF"/><circle cx="50" cy="53" r="9" fill="none" stroke="#C9D4DF" stroke-width="4"/><circle cx="68" cy="20" r="5" fill="#7FBF7F"/><circle cx="52" cy="20" r="5" fill="#F2C14E"/><path d="M28 20 h12" stroke="#FFFFFF" stroke-width="6"/><circle cx="38" cy="42" r="5" fill="#FFFFFF"/><circle cx="62" cy="66" r="5" fill="#FFFFFF"/>',
    clock: '<circle cx="50" cy="52" r="40" fill="#FFFFFF"/><circle cx="50" cy="52" r="40" fill="none" stroke="#E58A8A" stroke-width="9"/><path d="M50 32 v20 l15 10" fill="none" stroke="#3B4252" stroke-width="8"/><circle cx="50" cy="52" r="5" fill="#3B4252"/><path d="M50 18 v6 M50 80 v6 M16 52 h6 M78 52 h6" stroke="#C9D4DF" stroke-width="6"/>',
    calendar: '<rect x="14" y="18" width="72" height="70" rx="12" fill="#FFFFFF"/><rect x="14" y="18" width="72" height="20" rx="10" fill="#E56B6B"/><path d="M32 10 v16 M68 10 v16" stroke="#6E7C90" stroke-width="8"/><circle cx="32" cy="56" r="5" fill="#BFE3F2"/><circle cx="50" cy="56" r="5" fill="#F2C14E"/><circle cx="68" cy="56" r="5" fill="#BFE3F2"/><circle cx="32" cy="74" r="5" fill="#BFE3F2"/><circle cx="50" cy="74" r="5" fill="#E56B6B"/><circle cx="68" cy="74" r="5" fill="#BFE3F2"/>',
    doctor: '<circle cx="50" cy="36" r="24" fill="#F7CFA9"/><path d="M26 34 a24 24 0 0 1 48 0 l0 -6 a24 18 0 0 0 -48 0z" fill="#6E4A2F"/><circle cx="41" cy="38" r="3.5" fill="#3B4252"/><circle cx="59" cy="38" r="3.5" fill="#3B4252"/><path d="M42 48 q8 7 16 0" fill="none"/><path d="M22 94 q2 -26 28 -26 q26 0 28 26z" fill="#FFFFFF"/><path d="M38 70 l12 14 12 -14" fill="none" stroke="#BFE3F2" stroke-width="7"/><path d="M34 74 q0 16 14 16" fill="none" stroke="#3B4252" stroke-width="6"/><circle cx="52" cy="90" r="7" fill="#7FC4DC"/><rect x="64" y="76" width="16" height="16" rx="4" fill="#E56B6B"/><path d="M72 80 v8 M68 84 h8" stroke="#FFFFFF" stroke-width="4"/>',
    pharmacy: '<rect x="18" y="14" width="64" height="72" rx="14" fill="#FFFFFF"/><path d="M50 28 v44 M28 50 h44" stroke="#5FA86B" stroke-width="17"/><rect x="36" y="80" width="28" height="8" rx="4" fill="#BFE3F2"/>',
    hospital: '<rect x="24" y="22" width="52" height="70" rx="8" fill="#FFFFFF"/><path d="M50 32 v24 M38 44 h24" stroke="#E56B6B" stroke-width="11"/><rect x="42" y="68" width="16" height="24" rx="4" fill="#7FB3D5"/><rect x="8" y="52" width="18" height="40" rx="6" fill="#D8E0EA"/><rect x="74" y="52" width="18" height="40" rx="6" fill="#D8E0EA"/><path d="M6 92 h88" stroke="#A9D6A5" stroke-width="7"/>',
    police: '<path d="M50 6 l34 12 v26 q0 32 -34 48 q-34 -16 -34 -48 v-26z" fill="#4E6E9E"/><path d="M50 16 l24 8 v20 q0 24 -24 37 q-24 -13 -24 -37 v-20z" fill="#6E92BE"/><path d="M50 30 l6 12 13 2 -9.5 9 2.5 13 -12 -6.5 -12 6.5 2.5 -13 -9.5 -9 13 -2z" fill="#FFD66E"/>',
    fire: '<path d="M50 4 q8 22 24 34 q16 14 12 34 q-4 22 -36 22 q-32 0 -36 -22 q-3 -18 10 -32 q2 10 10 14 q-4 -26 16 -50z" fill="#F08A3C"/><path d="M50 44 q14 14 12 28 q-2 14 -12 14 q-11 0 -13 -14 q-1 -14 13 -28z" fill="#FFD66E"/>',
    ambulance: '<path d="M8 72 V34 a8 8 0 0 1 8 -8 h44 v46z" fill="#FFFFFF"/><path d="M60 42 h16 l14 16 v14 h-30z" fill="#FFFFFF"/><path d="M64 48 h10 l8 10 h-18z" fill="#BFE3F2"/><rect x="8" y="56" width="82" height="10" fill="#E56B6B"/><path d="M34 34 v18 M25 43 h18" stroke="#E56B6B" stroke-width="9"/><circle cx="28" cy="76" r="11" fill="#3B4252"/><circle cx="72" cy="76" r="11" fill="#3B4252"/><circle cx="28" cy="76" r="4.5" fill="#D8E0EA"/><circle cx="72" cy="76" r="4.5" fill="#D8E0EA"/><circle cx="34" cy="20" r="6" fill="#E56B6B"/>',
    school: '<path d="M8 44 L50 18 L92 44" fill="none" stroke="#8A4B4B" stroke-width="10"/><rect x="18" y="42" width="64" height="48" rx="7" fill="#F6C453"/><path d="M50 18 V6 h18 l-5 7 5 7 h-18" fill="#E56B6B"/><rect x="42" y="62" width="16" height="28" rx="4" fill="#8A5A3B"/><rect x="26" y="52" width="12" height="12" rx="3" fill="#FFFFFF"/><rect x="62" y="52" width="12" height="12" rx="3" fill="#FFFFFF"/><circle cx="50" cy="50" r="8" fill="#FFFFFF"/><path d="M46 50 h8 M50 46 v8" stroke="#3B4252" stroke-width="4"/>',
    shop: '<path d="M16 36 l6 -22 h56 l6 22 a12 12 0 0 1 -24 4 a12 12 0 0 1 -20 0 a12 12 0 0 1 -24 -4z" fill="#E58A8A"/><path d="M22 46 v40 a6 6 0 0 0 6 6 h44 a6 6 0 0 0 6 -6 v-40" fill="#FDF3E3"/><rect x="32" y="58" width="22" height="20" rx="4" fill="#BFE3F2"/><rect x="60" y="58" width="14" height="34" rx="4" fill="#B07B4F"/>',
    bank: '<path d="M8 34 L50 10 L92 34z" fill="#B9A7D9"/><rect x="14" y="34" width="72" height="10" fill="#9A84C4"/><path d="M24 52 v28 M42 52 v28 M58 52 v28 M76 52 v28" stroke="#D8CDEB" stroke-width="11"/><rect x="12" y="82" width="76" height="10" rx="5" fill="#9A84C4"/><circle cx="50" cy="26" r="6" fill="#FFD66E"/>',
    passport: '<rect x="24" y="8" width="52" height="84" rx="10" fill="#4E6E9E"/><circle cx="50" cy="42" r="16" fill="none" stroke="#FFD66E" stroke-width="5"/><path d="M34 42 h32 M50 26 q10 16 0 32 q-10 -16 0 -32z" fill="none" stroke="#FFD66E" stroke-width="4"/><path d="M36 72 h28 M40 82 h20" stroke="#FFFFFF" stroke-width="6"/>',
    contract: '<rect x="24" y="6" width="52" height="88" rx="9" fill="#FFFFFF"/><path d="M36 24 h28 M36 38 h28 M36 52 h18" stroke="#B9C9D9" stroke-width="7"/><path d="M34 78 q8 -12 14 -2 q5 8 12 -4" fill="none" stroke="#4E6E9E" stroke-width="5"/><circle cx="66" cy="80" r="10" fill="#E56B6B"/><path d="M62 80 l3 3 5 -6" fill="none" stroke="#FFFFFF" stroke-width="4"/>',
    letter: '<rect x="8" y="22" width="84" height="58" rx="12" fill="#FFFFFF"/><path d="M12 28 L50 56 L88 28" fill="none" stroke="#E58A8A" stroke-width="8"/><circle cx="76" cy="66" r="9" fill="#F2C14E"/><path d="M72 66 q4 -6 8 0 q-4 5 -8 0z" fill="#E56B6B"/>',
    map: '<path d="M10 22 l26 -10 28 10 26 -10 v66 l-26 10 -28 -10 -26 10z" fill="#DFF0E4"/><path d="M36 12 v66 M64 22 v66" stroke="#A9D6A5" stroke-width="6"/><path d="M18 66 q18 -22 34 -14 q14 7 30 -12" fill="none" stroke="#E58A8A" stroke-width="6" stroke-dasharray="1 11"/><path d="M68 24 a11 11 0 1 1 -22 0 a11 11 0 0 1 22 0z" fill="#E56B6B"/><circle cx="57" cy="24" r="4.5" fill="#FFFFFF"/><path d="M57 34 l-6 12 h12z" fill="#E56B6B"/>',
    mountain: '<path d="M4 88 L38 28 L58 60 L72 38 L96 88z" fill="#7FA8A0"/><path d="M26 48 L38 28 L50 48 q-6 -5 -12 0 q-6 -5 -12 0z" fill="#FFFFFF"/><path d="M62 54 L72 38 L82 54 q-5 -4 -10 0 q-5 -4 -10 0z" fill="#FFFFFF"/><circle cx="82" cy="18" r="10" fill="#FFD66E"/>',
    tree: '<rect x="44" y="62" width="12" height="28" rx="5" fill="#B07B4F"/><path d="M50 4 L78 48 h-16 L84 74 h-68 L38 48 h-16z" fill="#4E937A"/><circle cx="40" cy="52" r="5" fill="#E56B6B"/><circle cx="60" cy="62" r="5" fill="#F2C14E"/><circle cx="50" cy="36" r="5" fill="#E58A8A"/>',
    flower: '<path d="M50 52 v40" stroke="#5FA86B" stroke-width="8"/><path d="M50 74 q-20 2 -26 -14 q18 -4 26 8z M50 82 q20 2 26 -14 q-18 -4 -26 8z" fill="#7FBF7F"/><circle cx="50" cy="22" r="14" fill="#F4B8C6"/><circle cx="28" cy="38" r="14" fill="#F4B8C6"/><circle cx="72" cy="38" r="14" fill="#F4B8C6"/><circle cx="38" cy="56" r="13" fill="#F4B8C6"/><circle cx="62" cy="56" r="13" fill="#F4B8C6"/><circle cx="50" cy="40" r="13" fill="#FFD66E"/><circle cx="45" cy="38" r="2.5" fill="#3B4252"/><circle cx="55" cy="38" r="2.5" fill="#3B4252"/><path d="M44 45 q6 5 12 0" fill="none"/>',
    sea: '<path d="M4 42 q14 -14 28 0 q14 14 28 0 q14 -14 28 0" fill="none" stroke="#4E9BC4" stroke-width="9"/><path d="M4 66 q14 -14 28 0 q14 14 28 0 q14 -14 28 0" fill="none" stroke="#7FC4DC" stroke-width="9"/><path d="M4 90 q14 -14 28 0 q14 14 28 0 q14 -14 28 0" fill="none" stroke="#A8DCEC" stroke-width="9"/><circle cx="80" cy="18" r="11" fill="#FFD66E"/>',
    bridge: '<path d="M4 70 q46 -40 92 0" fill="none" stroke="#B07B4F" stroke-width="10"/><path d="M4 84 h92" stroke="#8A5A3B" stroke-width="9"/><path d="M24 58 v26 M50 48 v36 M76 58 v26" stroke="#B07B4F" stroke-width="8"/><path d="M8 96 q12 -8 24 0 q12 8 24 0 q12 -8 24 0" fill="none" stroke="#7FC4DC" stroke-width="6"/>',
    shirt: '<path d="M36 14 q14 12 28 0 l24 14 -12 20 -8 -6 v44 a6 6 0 0 1 -6 6 h-24 a6 6 0 0 1 -6 -6 v-44 l-8 6 -12 -20z" fill="#7FB3D5"/><path d="M36 14 q14 12 28 0 q-4 12 -14 12 q-10 0 -14 -12z" fill="#BFE3F2"/><path d="M32 72 h36" stroke="#5E97BE" stroke-width="6"/>',
    shoes: '<path d="M10 66 q20 2 30 -14 l6 -10 q10 12 24 16 q16 4 20 12 v10 a6 6 0 0 1 -6 6 h-68 a6 6 0 0 1 -6 -6z" fill="#E56B6B"/><path d="M10 80 h80" stroke="#FFFFFF" stroke-width="9"/><path d="M42 52 l10 6 M50 44 l10 6" stroke="#FFFFFF" stroke-width="6"/>',
    hat: '<path d="M24 62 a26 26 0 0 1 52 0z" fill="#E58A8A"/><rect x="8" y="60" width="84" height="13" rx="6" fill="#C96A6A"/><circle cx="50" cy="32" r="8" fill="#FFFFFF"/><path d="M24 56 h52" stroke="#F4B8C6" stroke-width="7"/>',
    gloves: '<path d="M30 88 V40 q0 -8 8 -8 q7 0 7 8 V26 q0 -8 8 -8 q8 0 8 8 v14 q10 -8 16 -2 q5 6 -3 15 l-9 10 v25z" fill="#B9A7D9"/><rect x="26" y="84" width="44" height="12" rx="6" fill="#9A84C4"/><path d="M40 56 q8 8 16 0" fill="none" stroke="#FFFFFF" stroke-width="6"/>',
    head: '<circle cx="50" cy="48" r="34" fill="#F7CFA9"/><path d="M16 44 a34 34 0 0 1 68 0 q-10 -18 -34 -18 q-24 0 -34 18z" fill="#6E4A2F"/><circle cx="38" cy="50" r="4.5" fill="#3B4252"/><circle cx="62" cy="50" r="4.5" fill="#3B4252"/><path d="M50 52 q4 8 -2 12" fill="none"/><path d="M40 72 q10 9 20 0" fill="none"/><ellipse cx="28" cy="64" rx="7" ry="5" fill="#F5A3A3"/><ellipse cx="72" cy="64" rx="7" ry="5" fill="#F5A3A3"/>',
    hand: '<path d="M34 92 V48 q0 -7 7 -7 q6 0 6 7 V26 q0 -8 7 -8 q7 0 7 8 v-4 q0 -8 7 -8 q7 0 7 8 v22 q9 -9 15 -3 q5 6 -3 16 l-11 13 v22z" fill="#F7CFA9"/><path d="M34 92 h42" stroke="#D99A6C" stroke-width="7"/>',
    eye: '<path d="M6 50 q24 -30 44 -30 q20 0 44 30 q-24 30 -44 30 q-20 0 -44 -30z" fill="#FFFFFF"/><circle cx="50" cy="50" r="17" fill="#6FA8D8"/><circle cx="50" cy="50" r="8" fill="#3B4252"/><circle cx="55" cy="44" r="3.5" fill="#FFFFFF"/><path d="M28 26 l-6 -10 M50 20 V8 M72 26 l6 -10" stroke="#3B4252" stroke-width="6"/>',
    ear: '<path d="M62 12 q26 10 22 40 q-3 24 -22 34 q-16 8 -28 -2 q-11 -10 -4 -24 q5 -10 16 -12 q-8 -22 16 -36z" fill="#F7CFA9"/><path d="M58 32 q14 6 11 22 q-2 13 -14 17" fill="none" stroke="#D99A6C" stroke-width="7"/><path d="M44 52 q8 2 7 11" fill="none" stroke="#D99A6C" stroke-width="6"/>',
    nose: '<path d="M56 8 q6 30 14 48 q6 14 -6 20 q-14 7 -30 0" fill="none" stroke="#D99A6C" stroke-width="10"/><circle cx="42" cy="72" r="4" fill="#D99A6C"/><circle cx="62" cy="72" r="4" fill="#D99A6C"/><path d="M30 88 q20 8 40 0" fill="none" stroke="#F4B8C6" stroke-width="6"/>',
    mouth: '<path d="M14 42 q18 -18 36 -4 q18 -14 36 4 q-6 34 -36 34 q-30 0 -36 -34z" fill="#E58AA5"/><path d="M22 46 q28 12 56 0 q-6 22 -28 22 q-22 0 -28 -22z" fill="#8A4B4B"/><path d="M34 62 q16 -8 32 0 q-6 8 -16 8 q-10 0 -16 -8z" fill="#F4B8C6"/><path d="M30 48 h40" stroke="#FFFFFF" stroke-width="8"/>',
    foot: '<path d="M38 8 v44 q0 10 12 16 q22 9 34 16 q8 5 3 12 q-4 6 -14 6 h-42 a10 10 0 0 1 -10 -10 q0 -8 8 -14 q9 -6 9 -18z" fill="#F7CFA9"/><circle cx="82" cy="82" r="8" fill="#F7CFA9"/><circle cx="68" cy="90" r="7" fill="#F7CFA9"/><path d="M38 30 h14" stroke="#D99A6C" stroke-width="6"/>',
    ball: '<circle cx="50" cy="50" r="40" fill="#FFFFFF"/><path d="M50 32 l17 12 -6 20 h-22 l-6 -20z" fill="#3B4252"/><path d="M50 32 V12 M67 44 l20 -6 M61 64 l12 17 M39 64 L27 81 M33 44 L13 38" stroke="#3B4252" stroke-width="6"/>',
    music: '<path d="M38 78 V22 l44 -10 v52" fill="none" stroke="#9A84C4" stroke-width="9"/><ellipse cx="28" cy="80" rx="13" ry="10" fill="#B9A7D9"/><ellipse cx="72" cy="66" rx="13" ry="10" fill="#E58A8A"/><path d="M38 34 l44 -10" stroke="#B9A7D9" stroke-width="12"/>',
    gift: '<rect x="18" y="42" width="64" height="50" rx="8" fill="#7FB3D5"/><rect x="12" y="28" width="76" height="18" rx="8" fill="#E58A8A"/><path d="M50 28 v64" stroke="#F2C14E" stroke-width="11"/><path d="M50 28 q-24 2 -24 -12 q0 -12 14 -8 q10 3 10 20z M50 28 q24 2 24 -12 q0 -12 -14 -8 q-10 3 -10 20z" fill="#F6C453"/>',
    camera: '<rect x="10" y="30" width="80" height="56" rx="14" fill="#6E7C90"/><path d="M34 30 l8 -14 h16 l8 14z" fill="#6E7C90"/><circle cx="50" cy="58" r="19" fill="#BFE3F2"/><circle cx="50" cy="58" r="10" fill="#4E86BC"/><circle cx="44" cy="52" r="4" fill="#FFFFFF"/><circle cx="78" cy="42" r="5" fill="#F2C14E"/>',
    umbrella: '<path d="M6 54 a44 44 0 0 1 88 0 q-11 -10 -22 0 q-11 -10 -22 0 q-11 -10 -22 0 q-11 -10 -22 0z" fill="#E56B6B"/><path d="M50 10 v62 q0 16 -16 16 q-12 0 -12 -12" fill="none" stroke="#8A5A3B" stroke-width="8"/><path d="M50 10 q-18 14 -22 44 M50 10 q18 14 22 44" fill="none" stroke="#C94F4F" stroke-width="6"/>',
    glasses: '<circle cx="28" cy="54" r="19" fill="#EAF4FB"/><circle cx="72" cy="54" r="19" fill="#EAF4FB"/><circle cx="28" cy="54" r="19" fill="none" stroke="#3B4252" stroke-width="7"/><circle cx="72" cy="54" r="19" fill="none" stroke="#3B4252" stroke-width="7"/><path d="M47 50 q3 -6 6 0 M10 46 L2 34 M90 46 l8 -12" fill="none" stroke="#3B4252" stroke-width="7"/>',
    watch: '<path d="M38 6 h24 l4 24 h-32z M34 70 h32 l-4 24 h-24z" fill="#E58A8A"/><circle cx="50" cy="50" r="27" fill="#FFFFFF"/><circle cx="50" cy="50" r="27" fill="none" stroke="#C96A6A" stroke-width="8"/><path d="M50 36 v14 l10 7" fill="none" stroke="#3B4252" stroke-width="7"/>',
    battery: '<rect x="12" y="30" width="68" height="42" rx="12" fill="#FFFFFF"/><path d="M88 42 v18" stroke="#6E7C90" stroke-width="10"/><rect x="20" y="38" width="38" height="26" rx="7" fill="#7FBF7F"/><path d="M66 40 l-10 13 h8 l-6 12 16 -16 h-9 l7 -9z" fill="#F2C14E"/>',
    wifi: '<path d="M12 40 q38 -32 76 0 M24 58 q26 -22 52 0 M36 74 q14 -12 28 0" fill="none" stroke="#4E9BC4" stroke-width="10"/><circle cx="50" cy="88" r="7" fill="#4E9BC4"/>',
    monkey: '<circle cx="24" cy="46" r="15" fill="#B9835A"/><circle cx="76" cy="46" r="15" fill="#B9835A"/><circle cx="24" cy="46" r="7" fill="#F7CFA9"/><circle cx="76" cy="46" r="7" fill="#F7CFA9"/><ellipse cx="50" cy="54" rx="31" ry="32" fill="#A9744F"/><ellipse cx="50" cy="62" rx="21" ry="19" fill="#F7CFA9"/><circle cx="40" cy="48" r="4.5" fill="#3B4252"/><circle cx="60" cy="48" r="4.5" fill="#3B4252"/><path d="M42 68 q8 7 16 0" fill="none"/><path d="M50 34 q10 -14 24 -10" fill="none" stroke="#8A5A3B" stroke-width="6"/>',
    tent: '<path d="M50 12 L92 86 h-84z" fill="#7FBF7F"/><path d="M50 12 L50 86 M50 44 L70 86 h-40z" fill="#4E937A"/><path d="M50 12 V4" stroke="#8A5A3B" stroke-width="6"/><path d="M50 4 h20 l-5 7 5 7 h-20z" fill="#E56B6B"/><path d="M6 92 h88" stroke="#5FA86B" stroke-width="7"/>',
    man: '<circle cx="50" cy="30" r="19" fill="#F7CFA9"/><path d="M31 28 a19 19 0 0 1 38 0 q-8 -12 -19 -12 q-11 0 -19 12z" fill="#3B4252"/><circle cx="43" cy="32" r="3.5" fill="#3B4252"/><circle cx="57" cy="32" r="3.5" fill="#3B4252"/><path d="M43 41 q7 6 14 0" fill="none"/><path d="M28 92 v-22 q0 -16 22 -16 q22 0 22 16 v22z" fill="#4E9BC4"/><path d="M42 56 l8 10 8 -10" fill="none" stroke="#FFFFFF" stroke-width="6"/>',
    woman: '<circle cx="50" cy="30" r="19" fill="#F7CFA9"/><path d="M28 44 q-4 -30 22 -32 q26 2 22 32 l-8 18 h-28z" fill="#8A4B4B"/><circle cx="50" cy="32" r="15" fill="#F7CFA9"/><circle cx="44" cy="32" r="3.2" fill="#3B4252"/><circle cx="56" cy="32" r="3.2" fill="#3B4252"/><path d="M44 41 q6 5 12 0" fill="none"/><path d="M32 92 l10 -34 h16 l10 34z" fill="#E58AA5"/><circle cx="50" cy="66" r="5" fill="#FFD66E"/>',
    family: '<circle cx="32" cy="32" r="14" fill="#F7CFA9"/><path d="M18 92 v-18 q0 -14 14 -14 q14 0 14 14 v18z" fill="#4E9BC4"/><circle cx="68" cy="32" r="14" fill="#F7CFA9"/><path d="M54 92 l8 -30 h12 l8 30z" fill="#E58AA5"/><circle cx="50" cy="58" r="11" fill="#F7CFA9"/><path d="M38 92 v-12 q0 -11 12 -11 q12 0 12 11 v12z" fill="#F2C14E"/><path d="M50 14 q-6 -8 -14 -4 q2 9 14 12 q12 -3 14 -12 q-8 -4 -14 4z" fill="#E56B6B"/>',
    zebra: '<ellipse cx="50" cy="56" rx="32" ry="34" fill="#FFFFFF"/><path d="M30 30 q6 14 2 28 M44 24 q5 16 1 32 M58 24 q-4 16 0 32 M72 32 q-6 14 -2 28" fill="none" stroke="#3B4252" stroke-width="8"/><path d="M38 14 q12 -10 24 0 l-4 14 h-16z" fill="#3B4252"/><ellipse cx="50" cy="76" rx="17" ry="12" fill="#F4B8C6"/><circle cx="43" cy="76" r="3.5" fill="#3B4252"/><circle cx="57" cy="76" r="3.5" fill="#3B4252"/><circle cx="38" cy="50" r="4" fill="#3B4252"/><circle cx="62" cy="50" r="4" fill="#3B4252"/>',
    number: '<rect x="14" y="18" width="72" height="64" rx="16" fill="#BFE3F2"/><text x="50" y="68" text-anchor="middle" font-family="sans-serif" font-size="42" font-weight="900" fill="#0057b8">123</text>',
    check: '<circle cx="50" cy="50" r="40" fill="#7FBF7F"/><path d="M30 52 l14 14 28 -32" fill="none" stroke="#FFFFFF" stroke-width="11"/>',
    cross: '<circle cx="50" cy="50" r="40" fill="#E56B6B"/><path d="M34 34 l32 32 M66 34 L34 66" fill="none" stroke="#FFFFFF" stroke-width="11"/>',
    'color-blue': '<circle cx="50" cy="54" r="36" fill="#4E9BC4"/><ellipse cx="36" cy="40" rx="10" ry="14" fill="#A8DCEC"/><path d="M50 18 q2 -10 12 -12" fill="none" stroke="#5FA86B" stroke-width="7"/>',
    'color-red': '<circle cx="50" cy="54" r="36" fill="#E56B6B"/><ellipse cx="36" cy="40" rx="10" ry="14" fill="#F5A3A3"/><path d="M50 18 q2 -10 12 -12" fill="none" stroke="#5FA86B" stroke-width="7"/>',
    hungry: '<circle cx="50" cy="52" r="38" fill="#FFFFFF"/><circle cx="50" cy="52" r="25" fill="none" stroke="#C9D4DF" stroke-width="6"/><path d="M22 16 v22 M30 16 v22 M22 27 h8 M26 38 v34" fill="none" stroke="#9AA7B8" stroke-width="6"/><path d="M78 16 q-10 12 0 24 v32" fill="none" stroke="#9AA7B8" stroke-width="7"/><path d="M42 48 q8 -8 16 0" fill="none" stroke="#E58A8A" stroke-width="6"/>',
    towel: '<path d="M24 10 h52 v72 a10 10 0 0 1 -10 10 h-32 a10 10 0 0 1 -10 -10z" fill="#BFE3F2"/><path d="M24 28 h52 M24 72 h52" stroke="#7FC4DC" stroke-width="8"/><path d="M36 44 q7 -7 14 0 q7 7 14 0" fill="none" stroke="#FFFFFF" stroke-width="6"/><circle cx="82" cy="22" r="6" fill="#FFFFFF"/><circle cx="88" cy="38" r="5" fill="#FFFFFF"/>',
    big: '<circle cx="50" cy="50" r="17" fill="#F2C14E"/><path d="M50 8 v18 M50 74 v18 M8 50 h18 M74 50 h18 M20 20 l13 13 M67 67 l13 13 M80 20 L67 33 M33 67 L20 80" stroke="#E58A8A" stroke-width="9"/>',
    small: '<circle cx="50" cy="50" r="12" fill="#7FB3D5"/><path d="M50 14 v14 M43 22 l7 8 7 -8 M50 86 V72 M43 78 l7 -8 7 8 M14 50 h14 M22 43 l8 7 -8 7 M86 50 H72 M78 43 l-8 7 8 7" fill="none" stroke="#4E86BC" stroke-width="7"/>',
    'color-green': '<circle cx="50" cy="54" r="36" fill="#5FA86B"/><ellipse cx="36" cy="40" rx="10" ry="14" fill="#BFE8C8"/><path d="M50 18 q2 -10 12 -12" fill="none" stroke="#3E7C4F" stroke-width="7"/>',
    'color-yellow': '<circle cx="50" cy="54" r="36" fill="#F2C14E"/><ellipse cx="36" cy="40" rx="10" ry="14" fill="#FFE3A3"/><path d="M50 18 q2 -10 12 -12" fill="none" stroke="#5FA86B" stroke-width="7"/>',
    'color-black': '<circle cx="50" cy="54" r="36" fill="#3B4252"/><ellipse cx="36" cy="40" rx="10" ry="14" fill="#6E7C90"/><path d="M50 18 q2 -10 12 -12" fill="none" stroke="#5FA86B" stroke-width="7"/>',
    'color-white': '<circle cx="50" cy="54" r="36" fill="#FFFFFF"/><ellipse cx="36" cy="40" rx="10" ry="14" fill="#EAF4FB"/><path d="M50 18 q2 -10 12 -12" fill="none" stroke="#5FA86B" stroke-width="7"/>',
    help: '<circle cx="50" cy="50" r="38" fill="#FFE3A3"/><path d="M38 36 q2 -14 14 -12 q12 2 10 14 q-2 10 -12 12 v8" fill="none" stroke="#B97A1E" stroke-width="9"/><circle cx="50" cy="72" r="6" fill="#B97A1E"/>',
    boss: '<circle cx="50" cy="32" r="18" fill="#F7CFA9"/><path d="M30 26 q20 -18 40 0 l-4 -14 h-32z" fill="#4E9BC4"/><circle cx="43" cy="32" r="3.2" fill="#3B4252"/><circle cx="57" cy="32" r="3.2" fill="#3B4252"/><path d="M43 42 q7 5 14 0" fill="none"/><path d="M24 92 v-16 q0 -18 26 -18 q26 0 26 18 v16z" fill="#7FB3D5"/><path d="M50 58 l-7 10 7 22 7 -22z" fill="#E56B6B"/><circle cx="78" cy="24" r="11" fill="#FFD66E"/><path d="M78 18 v6 l5 4" fill="none" stroke="#B97A1E" stroke-width="4"/>',
    tired: '<circle cx="50" cy="52" r="36" fill="#F7CFA9"/><path d="M30 48 q6 6 12 0 M58 48 q6 6 12 0" fill="none" stroke="#3B4252" stroke-width="5"/><path d="M42 70 q8 -6 16 0" fill="none" stroke="#3B4252" stroke-width="5"/><path d="M72 18 h14 l-14 12 h14" fill="none" stroke="#4E9BC4" stroke-width="6"/>',
    cold: '<path d="M50 12 v76 M22 28 l56 44 M78 28 L22 72" stroke="#7FC4DC" stroke-width="8"/><path d="M50 12 l-10 12 M50 12 l10 12 M50 88 l-10 -12 M50 88 l10 -12" fill="none" stroke="#4E9BC4" stroke-width="6"/><circle cx="50" cy="50" r="9" fill="#BFE3F2"/>',
    warm: '<circle cx="50" cy="50" r="24" fill="#FFD66E"/><path d="M50 8 v14 M50 78 v14 M8 50 h14 M78 50 h14 M20 20 l10 10 M70 70 l10 10 M80 20 L70 30 M30 70 L20 80" stroke="#F2A541" stroke-width="8"/><circle cx="42" cy="46" r="3.5" fill="#3B4252"/><circle cx="58" cy="46" r="3.5" fill="#3B4252"/><path d="M41 58 q9 7 18 0" fill="none"/>',
    belly: '<path d="M32 8 h36 l6 22 q14 10 12 30 q-2 26 -36 26 q-34 0 -36 -26 q-2 -20 12 -30z" fill="#7FB3D5"/><ellipse cx="50" cy="60" rx="20" ry="17" fill="#F7CFA9"/><circle cx="50" cy="62" r="3" fill="#C98A5E"/><path d="M26 30 h48" stroke="#4E86BC" stroke-width="6"/>',
    healthy: '<circle cx="50" cy="46" r="32" fill="#F7CFA9"/><circle cx="39" cy="42" r="4" fill="#3B4252"/><circle cx="61" cy="42" r="4" fill="#3B4252"/><path d="M38 56 q12 12 24 0" fill="none" stroke="#3B4252" stroke-width="5"/><path d="M50 92 q-20 -14 -14 -26 q4 -8 14 -2 q10 -6 14 2 q6 12 -14 26z" fill="#5FA86B"/>',
    'arrow-left': '<path d="M82 38 h-44 v-20 l-34 32 l34 32 v-20 h44z" fill="#4E9BC4"/><path d="M14 92 h72" stroke="#B9C9D9" stroke-width="6" stroke-dasharray="10 10"/>',
    'arrow-right': '<path d="M18 38 h44 v-20 l34 32 l-34 32 v-20 h-44z" fill="#4E9BC4"/><path d="M14 92 h72" stroke="#B9C9D9" stroke-width="6" stroke-dasharray="10 10"/>',
    'arrow-straight': '<path d="M38 92 v-48 h-20 l32 -36 l32 36 h-20 v48z" fill="#5FA86B"/><path d="M14 92 h72" stroke="#B9C9D9" stroke-width="6" stroke-dasharray="10 10"/>',
    back: '<circle cx="50" cy="18" r="12" fill="#F7CFA9"/><path d="M28 92 v-34 q0 -22 22 -22 q22 0 22 22 v34z" fill="#7FB3D5"/><circle cx="50" cy="46" r="3.5" fill="#3B4252"/><circle cx="50" cy="60" r="3.5" fill="#3B4252"/><circle cx="50" cy="74" r="3.5" fill="#3B4252"/><path d="M28 52 q-16 6 -14 24 M72 52 q16 6 14 24" fill="none" stroke="#F7CFA9" stroke-width="10"/>',
    hotel: '<rect x="24" y="14" width="52" height="78" rx="6" fill="#F6E3B8"/><path d="M18 16 h64 l-8 -10 h-48z" fill="#D95D5D"/><rect x="34" y="28" width="12" height="12" fill="#BFE3F2"/><rect x="54" y="28" width="12" height="12" fill="#BFE3F2"/><rect x="34" y="48" width="12" height="12" fill="#BFE3F2"/><rect x="54" y="48" width="12" height="12" fill="#BFE3F2"/><path d="M42 92 v-20 h16 v20z" fill="#B07B4F"/><text x="50" y="24" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="700" fill="#FFFFFF">H</text>',
    suitcase: '<rect x="14" y="34" width="72" height="52" rx="10" fill="#E58A8A"/><path d="M36 34 v-8 a14 10 0 0 1 28 0 v8" fill="none" stroke="#8A5A3B" stroke-width="7"/><path d="M14 56 h72 M32 34 v52 M68 34 v52" stroke="#C96A6A" stroke-width="6"/><circle cx="50" cy="70" r="8" fill="#FFF3C9"/><path d="M46 70 l3 3 l6 -6" fill="none" stroke="#5FA86B" stroke-width="4"/>',
    cough: '<circle cx="42" cy="48" r="30" fill="#F7CFA9"/><circle cx="32" cy="42" r="4" fill="#3B4252"/><circle cx="52" cy="42" r="4" fill="#3B4252"/><ellipse cx="42" cy="62" rx="8" ry="10" fill="#8A4B4B"/><path d="M76 52 q10 -4 14 4 M78 66 q10 0 14 8 M74 38 q8 -8 16 -6" fill="none" stroke="#7FC4DC" stroke-width="6"/><path d="M18 92 q24 -14 48 0" fill="none" stroke="#7FB3D5" stroke-width="10"/>',
    broken: '<path d="M14 34 a40 40 0 0 1 34 -16 l-6 18 l14 8 l-12 10 l16 6 a40 40 0 0 1 -46 14z" fill="#FFFFFF"/><path d="M58 22 a40 40 0 0 1 28 22 l-18 2 l8 14 l-16 4 a40 40 0 0 1 -14 -28 l16 -4z" fill="#E3F2F8"/><path d="M48 18 l-6 18 l14 8 l-12 10 l16 6" fill="none" stroke="#D95D5D" stroke-width="5"/>',
    wrench: '<path d="M64 10 a20 20 0 1 0 16 30 l-42 42 a12 12 0 1 1 -17 -17 l42 -42 a20 20 0 0 0 26 -20 l-16 16 l-14 -4 l-4 -14z" fill="#B9C9D9"/><path d="M78 62 l4 10 l10 2 l-8 7 l2 11 l-10 -6 l-10 6 l2 -11 l-8 -7 l10 -2z" fill="#FFD66E"/>',
    neighbourhood: '<path d="M6 52 l18 -16 l18 16 v34 h-36z" fill="#F6E3B8"/><path d="M2 54 l22 -20 l22 20" fill="none" stroke="#D95D5D" stroke-width="8"/><path d="M40 58 l18 -16 l18 16 v28 h-36z" fill="#DCEEFF"/><path d="M36 60 l22 -20 l22 20" fill="none" stroke="#4E9BC4" stroke-width="8"/><path d="M72 52 l14 -12 l14 12 v34 h-28z" fill="#F4B8C6"/><rect x="18" y="64" width="12" height="22" fill="#B07B4F"/><rect x="52" y="66" width="12" height="20" fill="#B07B4F"/><circle cx="86" cy="66" r="7" fill="#FFFFFF"/>',
    warning: '<path d="M50 10 L94 86 a6 6 0 0 1 -6 10 h-76 a6 6 0 0 1 -6 -10z" fill="#FFD66E"/><path d="M50 36 v28" stroke="#3B4252" stroke-width="9"/><circle cx="50" cy="78" r="6" fill="#3B4252"/>',
    shield: '<path d="M50 6 l34 12 v30 q0 34 -34 46 q-34 -12 -34 -46 v-30z" fill="#5FA86B"/><path d="M50 16 l24 8 v24 q0 26 -24 36 q-24 -10 -24 -36 v-24z" fill="#A9D6A5"/><path d="M34 50 l12 12 l22 -24" fill="none" stroke="#FFFFFF" stroke-width="9"/>',
    'thumbs-up': '<path d="M18 44 h16 v44 h-16z" fill="#4E9BC4"/><path d="M34 88 v-40 q14 -4 20 -22 q2 -12 12 -12 q10 2 8 16 l-4 14 h18 a8 8 0 0 1 8 10 l-6 28 a10 10 0 0 1 -10 8z" fill="#F7CFA9"/>',
    'thumbs-down': '<path d="M18 12 h16 v44 h-16z" fill="#D95D5D"/><path d="M34 12 v40 q14 4 20 22 q2 12 12 12 q10 -2 8 -16 l-4 -14 h18 a8 8 0 0 0 8 -10 l-6 -28 a10 10 0 0 0 -10 -8z" fill="#F7CFA9"/>',
    laugh: '<circle cx="50" cy="50" r="40" fill="#FFD66E"/><path d="M26 42 q8 -9 16 0 M58 42 q8 -9 16 0" fill="none" stroke="#3B4252" stroke-width="6"/><path d="M28 58 q22 26 44 0 q-4 24 -22 24 q-18 0 -22 -24z" fill="#8A4B4B"/><path d="M38 72 q12 8 24 0 q-4 10 -12 10 q-8 0 -12 -10z" fill="#E58A8A"/>',
    clipboard: '<rect x="22" y="12" width="56" height="80" rx="8" fill="#FFFFFF"/><rect x="36" y="4" width="28" height="16" rx="7" fill="#B07B4F"/><path d="M34 38 h32 M34 54 h32 M34 70 h20" stroke="#B9C9D9" stroke-width="7"/><path d="M60 78 l6 6 l12 -14" fill="none" stroke="#5FA86B" stroke-width="7"/>',
    message: '<path d="M14 14 h72 a8 8 0 0 1 8 8 v42 a8 8 0 0 1 -8 8 h-44 l-22 20 v-20 h-6 a8 8 0 0 1 -8 -8 v-42 a8 8 0 0 1 8 -8z" fill="#BFE3F2" transform="translate(-4 0)"/><circle cx="30" cy="44" r="6" fill="#4E9BC4"/><circle cx="50" cy="44" r="6" fill="#4E9BC4"/><circle cx="70" cy="44" r="6" fill="#4E9BC4"/>'
  };
  var ICON_KEYS = Object.keys(ICONS);

  function icon(key) {
    if (!Object.prototype.hasOwnProperty.call(ICONS, key)) return null;
    return svg('0 0 100 100', 'art icon icon-' + key, key,
      '<g fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
      ICONS[key] + '</g>');
  }

  /* ---------- iconFor: Norwegian/English word -> icon key ---------- */
  /* compact map: iconKey:word,word,word;iconKey:... (æøå kept as-is) */
  var MAP_SRC =
    'apple:eple,eplet,epler,apple,apples,pære,pear,jordbær,strawberry,tomat,tomato;' +
    'bread:brød,brødet,bread,loaf,rundstykke,mat,food,frokost,breakfast,lunsj,lunch,smørbrød,sandwich;' +
    'coffee:kaffe,kaffen,coffee,pause,break,kafé,kafe,kaf,cafe,kaffekopp;' +
    'milk:melk,melken,milk,fløte,cream,yoghurt,yogurt;' +
    'water:vann,vannet,water,tørst,thirsty;' +
    'rice:ris,risen,rice,pasta;' +
    'chicken:kylling,kyllingen,chicken,kjøtt,meat;' +
    'egg:egg,egget,eggs;' +
    'cheese:ost,osten,cheese,smør,butter;' +
    'fish:fisk,fisken,fish,reke,shrimp,laks,salmon;' +
    'cake:kake,kaken,cake,bursdag,birthday,kjeks,biscuit,cookie,sjokolade,chocolate,sukker,sugar,pizza;' +
    'banana:banan,bananen,banana;' +
    'orange:appelsin,appelsinen,orange,sitron,lemon;' +
    'carrot:gulrot,gulroten,carrot,grønnsak,grønnsaker,vegetable,vegetables,salat,salad,agurk,cucumber;' +
    'potato:potet,poteten,poteter,potato,potatoes,løk,onion;' +
    'soup:suppe,suppen,soup,nudler,noodles,middag,dinner,salt,pepper;' +
    'tea:te,teen,tea;' +
    'juice:juice,saft,brus,soda;' +
    'cat:katt,katten,katter,cat,cats;' +
    'dog:hund,hunden,hunder,dog,dogs;' +
    'bird:fugl,fuglen,bird,birds;' +
    'bear:bjørn,bjørnen,bear;' +
    'fox:rev,reven,fox;' +
    'fish-animal:fiskedyr;' +
    'horse:hest,hesten,horse;' +
    'cow:ku,kua,kyr,cow,cows;' +
    'sheep:sau,sauen,sheep,lam,lamb;' +
    'house:hus,huset,house,hjem,home,tak,roof,gate,street,adresse,address;' +
    'apartment:leilighet,leiligheten,apartment,flat,by,byen,city,blokk;' +
    'room:rom,rommet,room;' +
    'kitchen:kjøkken,kjøkkenet,kitchen,kjøleskap,fridge,komfyr,stove,ovn,oven;' +
    'bathroom:bad,badet,bathroom,dusj,shower,toalett,toilet,vask,sink,wc;' +
    'bed:seng,sengen,bed,soverom,bedroom,sove,sleep,trett,tired;' +
    'sofa:sofa,sofaen,stue,living;' +
    'table:bord,bordet,table;' +
    'chair:stol,stolen,chair,sitte,sit;' +
    'door:dør,døren,døra,door,åpen,open,stengt,closed,skap,cupboard;' +
    'key:nøkkel,nøkkelen,key,keys,lås,lock;' +
    'lamp:lampe,lampen,lamp,lys,light;' +
    'window:vindu,vinduet,window;' +
    'phone:telefon,telefonen,phone,mobil,mobile,ringe,call,nummer,number;' +
    'computer:datamaskin,computer,pc,laptop,nett,internett,internet;' +
    'book:bok,boken,boka,book,lese,read,lærer,teacher,ord,word,meny,menu;' +
    'pencil:blyant,blyanten,pencil,penn,pen,skrive,write,elev,student,skolearbeid;' +
    'bag:veske,vesken,bag,pose,posen,handle,shopping,kjøpe,buy,ryggsekk,backpack,jobb,job,arbeid,work;' +
    'money:penger,pengene,money,krone,kroner,pris,price,lønn,salary,pay,betaling,payment,dyr,expensive,billig,cheap;' +
    'card:kort,kortet,card,betale,kredittkort,visa;' +
    'ticket:billett,billetten,ticket,tickets;' +
    'bus:buss,bussen,bus,bussholdeplass;' +
    'train:tog,toget,train,stasjon,station,togstasjon;' +
    'car:bil,bilen,car,kjøre,drive,taxi,drosje;' +
    'plane:fly,flyet,plane,flyplass,airport,flyplassen,reise,travel,reiseplan;' +
    'bicycle:sykkel,sykkelen,bicycle,bike,sykle;' +
    'boat:båt,båten,boat,ferge,ferry,fergen,skip,ship;' +
    'sun:sol,solen,sun,solskinn,sunny,morgen,morning,dag,day,vær,weather,godmorgen,fri,off;' +
    'rain:regn,regnet,rain,regner,raining,paraplyvær;' +
    'snow:snø,snøen,snow,snør,snowing,vinter,winter,is,ice;' +
    'cloud:sky,skyen,skyer,cloud,clouds,overskyet,cloudy;' +
    'wind:vind,vinden,wind,blåser,windy,storm;' +
    'moon:måne,månen,moon,natt,night,kveld,evening,godnatt;' +
    'star:stjerne,stjernen,star,stars;' +
    'heart:hjerte,hjertet,heart,takk,thanks,venn,vennen,friend,kjærlighet,love,glad,happy,elsker,kjære,dear;' +
    'plate:tallerken,tallerkenen,plate,restaurant,oppvask,dishes,dish;' +
    'glass:glass,glasset,øl,beer,vin,wine,drikke,drink;' +
    'cup:kopp,koppen,cup;' +
    'knife:kniv,kniven,knife;' +
    'fork:gaffel,gaffelen,fork;' +
    'spoon:skje,skjeen,spoon;' +
    'soap:såpe,såpen,soap,vaske,wash,ren,clean,skitten,dirty;' +
    'machine:oppvaskmaskin,oppvaskmaskinen,maskin,machine,dishwasher,vaskemaskin;' +
    'clock:klokke,klokken,klokka,clock,tid,time,vakt,shift,timer,hour,minutt,minute;' +
    'calendar:kalender,kalenderen,calendar,uke,week,måned,month,år,year,dato,date,mandag,monday,tirsdag,tuesday,onsdag,wednesday,torsdag,thursday,fredag,friday,lørdag,saturday,søndag,sunday;' +
    'doctor:lege,legen,doctor,tannlege,dentist,syk,sick,medisin,medicine,feber,fever,helse,health,vondt,pain;' +
    'pharmacy:apotek,apoteket,pharmacy;' +
    'hospital:sykehus,sykehuset,hospital,akutt,emergency;' +
    'police:politi,politiet,police;' +
    'fire:brann,brannen,fire,brannvesen;' +
    'ambulance:ambulanse,ambulansen,ambulance;' +
    'school:skole,skolen,school,klasse,class,kurs,course,norsk,norwegian;' +
    'shop:butikk,butikken,shop,store,marked,market,selge,sell,kiosk;' +
    'bank:bank,banken,konto,account;' +
    'passport:pass,passet,passport,visum,visa;' +
    'contract:kontrakt,kontrakten,contract,avtale,agreement,signere,sign,skjema,form;' +
    'letter:brev,brevet,letter,post,mail,epost,email,kvittering,receipt,papir,paper;' +
    'map:kart,kartet,map,vei,veien,road,land,country,norge,norway,oslo,jessheim;' +
    'mountain:fjell,fjellet,mountain,fjellene;' +
    'tree:tre,treet,tree,skog,skogen,forest,park,parken;' +
    'flower:blomst,blomsten,flower,hage,hagen,garden;' +
    'sea:hav,havet,sea,fjord,fjorden,strand,stranden,beach;' +
    'bridge:bro,broen,bru,bridge;' +
    'shirt:skjorte,skjorten,shirt,klær,clothes,bukse,buksen,trousers,kjole,dress,jakke,jacket,genser,sweater,forkle,apron;' +
    'shoes:sko,skoene,shoes,shoe,sokker,socks,støvler,boots;' +
    'hat:hatt,hatten,hat,lue,luen,cap,kokk,chef;' +
    'gloves:hansker,hanskene,gloves,skjerf,scarf,votter;' +
    'head:hode,hodet,head,hår,hair,ansikt,face;' +
    'hand:hånd,hånden,hånda,hand,arm,armen,finger,fingeren,hei,hello,hallo,hi;' +
    'eye:øye,øyet,eye,eyes,se,see;' +
    'ear:øre,øret,ear,ears,høre,hear,lytte,listen;' +
    'nose:nese,nesen,nose,lukte,smell;' +
    'mouth:munn,munnen,mouth,tann,tannen,tooth,tenner,teeth,spise,eat;' +
    'foot:fot,foten,foot,feet,bein,beinet,leg,gå,walk,bevegelse;' +
    'ball:ball,ballen,barn,child,leke,play,fotball,football;' +
    'music:musikk,musikken,music,sang,song,synge,sing;' +
    'gift:gave,gaven,gift,fest,party,presang,present;' +
    'camera:kamera,kameraet,camera,bilde,picture,photo,foto;' +
    'umbrella:paraply,paraplyen,umbrella;' +
    'glasses:briller,brillene,glasses;' +
    'watch:armbåndsur,klokkeur,watch;' +
    'battery:batteri,batteriet,battery,lade,charge,strøm,power;' +
    'wifi:wifi,trådløs;' +
    'message:melding,meldingen,message,snakke,speak,språk,language,svar,answer,spørsmål,question,sms;' +
    'monkey:ape,apen,monkey;' +
    'tent:camping,telt,teltet,tent;' +
    'man:mann,mannen,man,gutt,gutten,boy,far,faren,father,jeg;' +
    'woman:kvinne,kvinnen,woman,jente,jenta,girl,mor,moren,mother,du;' +
    'family:familie,familien,family,barna,children;' +
    'zebra:zebra,zebraen;' +
    'number:null,zero,one,two,elleve,eleven,tolv,twelve,tretten,thirteen,fjorten,fourteen,femten,fifteen,seksten,sixteen,sytten,seventeen,atten,eighteen,nitten,nineteen,tjue,twenty,ti,ten,seks,six,sju,seven,åtte,eight,ni,nine,tre,three,fire,four,fem,five;' +
    'check:ja,yes,ferdig,finished,done,god,good,riktig,correct,bra,fine;' +
    'cross:nei,no,feil,wrong;' +
    'color-blue:blå,blue;' +
    'color-red:rød,red;' +
    'color-green:grønn,grønt,green;' +
    'color-yellow:gul,gult,yellow;' +
    'color-black:svart,black;' +
    'color-white:hvit,hvitt,white;' +
    'help:hjelp,hjelpe,hjelpen,help;' +
    'boss:sjef,sjefen,boss,leder,leader;' +
    'tired:trøtt,tired;' +
    'cold:kaldt,kald,cold;' +
    'warm:varmt,varm,warm;' +
    'hungry:sulten,hungry;' +
    'towel:tørke,dry,håndkle,towel;' +
    'big:stor,stort,big;' +
    'small:liten,lite,small;' +
    'house:bor,live,lives;' +
    'machine:oppvasker;' +
    'hand:ha,goodbye,møte,meet,hyggelig,nice;' +
    'money:kontanter,cash,koster,costs;' +
    'clock:kvart,quarter,forsinket,delayed,tidlig,early,sent,late;' +
    'belly:mage,magen,belly,stomach;' +
    'healthy:frisk,healthy,well;' +
    'message:quiz,vil,want;' +
    'arrow-left:venstre,left;' +
    'arrow-right:høyre,right;' +
    'arrow-straight:fram,ahead,straight;' +
    'map:sentrum,centre,center;' +
    'back:rygg,ryggen;' +
    'hotel:hotell,hotellet,hotel;' +
    'suitcase:bagasje,bagasjen,luggage,baggage;' +
    'cough:hoste,hosten,cough;' +
    'pharmacy:resept,resepten,prescription;' +
    'bed:hvile,rest;' +
    'broken:ødelagt,broken;' +
    'wrench:reparere,repair,fix;' +
    'warm:varme,heating;' +
    'neighbourhood:nabolag,nabolaget,neighbourhood,neighborhood;' +
    'money:skatt,skatten;' +
    'letter:regning,regningen,bill,invoice;' +
    'bank:skatteetaten;' +
    'warning:fare,faren,danger;' +
    'shield:trygg,trygt,safe;' +
    'thumbs-up:liker,like,likes;' +
    'thumbs-down:misliker,dislike;' +
    'laugh:morsom,morsomt,fun,funny;' +
    'mouth:spiste,ate;' +
    'glass:drakk,drank;' +
    'foot:gikk,walked;' +
    'eye:så,saw;' +
    'clipboard:plan,planen,forslag,forslaget,planlegger,suggestion,proposal;' +
    'star:viktig,viktige,important;' +
    'family:sammen,together;' +
    'house:besøke,visit;' +
    'calendar:helg,helgen,weekend,yesterday;' +
    'clock:nå,now,senere,later,lenge;' +
    'bag:kjøpte,bought';

  var WORD2KEY = {}, KEYWORDS = [];
  MAP_SRC.split(';').forEach(function (part) {
    var i = part.indexOf(':'), key = part.slice(0, i);
    part.slice(i + 1).split(',').forEach(function (w) {
      if (!WORD2KEY[w]) { WORD2KEY[w] = key; KEYWORDS.push(w); }
    });
  });
  KEYWORDS.sort(function (a, b) { return b.length - a.length; });

  function tokens(text) {
    return String(text || '').toLowerCase()
      .replace(/[^a-zæøå0-9]+/g, ' ').trim().split(/\s+/)
      .filter(function (t) { return t.length > 0; });
  }
  function lookup(tok) {
    if (WORD2KEY[tok]) return WORD2KEY[tok];
    var suffixes = ['ene', 'en', 'et', 'er', 'ne']; /* definite/plural only, not bare -e/-a */
    for (var i = 0; i < suffixes.length; i++) {
      var s = suffixes[i];
      if (tok.length > s.length + 2 && tok.slice(-s.length) === s) {
        var stem = tok.slice(0, -s.length);
        if (WORD2KEY[stem]) return WORD2KEY[stem];
      }
    }
    return null;
  }
  var PHRASE2KEY = {
    'liker ikke': 'thumbs-down',   /* negation beats first-token liker */
    'to tre': 'number',            /* numbers, not tree */
    'fire fem': 'number',          /* numbers, not fire */
    'jeg er sulten': 'hungry',
    'kan du hjelpe meg': 'help'
  };
  function iconFor(item) {
    if (!item) return null;
    var phraseKey = PHRASE2KEY[tokens(item.no || '').join(' ')];
    if (phraseKey) return icon(phraseKey);
    var toks = tokens((item.no || '') + ' ' + (item.en || '')), i, key;
    for (i = 0; i < toks.length; i++) {           /* exact / definite-form match */
      key = lookup(toks[i]);
      if (key) return icon(key);
    }
    for (i = 0; i < toks.length; i++) {           /* compound words, longest first */
      if (toks[i].length < 7) continue;
      for (var j = 0; j < KEYWORDS.length; j++) {
        var kw = KEYWORDS[j];
        /* compound part must sit at the start or end (buss-holdeplass, tann-lege),
           so e.g. "kanskje" does not match "skje" in the middle */
        if (kw.length >= 4 && toks[i].length >= kw.length + 4 &&
            (toks[i].indexOf(kw) === 0 || toks[i].slice(-kw.length) === kw)) {
          return icon(WORD2KEY[kw]);
        }
      }
    }
    return null; /* abstract word: parent shows letter-tile fallback */
  }

  /* ---------- banners (viewBox 0 0 800 220, one per lesson group) ---------- */
  var BANNERS = {
    start:    { bg: SKY2, ground: SEA, mascot: 'fox', em: 'wow', icons: ['sun', 'house', 'heart'] },
    everyday: { bg: '#FDF0DC', ground: GRASS, mascot: 'cat', em: 'happy', icons: ['coffee', 'bread', 'bus'] },
    travel:   { bg: '#E3F2F8', ground: '#A9D6A5', mascot: 'bird', em: 'wow', icons: ['plane', 'train', 'ticket'] },
    home:     { bg: '#FDF3E3', ground: '#E8CFA8', mascot: 'bear', em: 'happy', icons: ['house', 'sofa', 'lamp'] },
    work:     { bg: '#E4F0F2', ground: '#BFD9DE', mascot: 'viking', em: 'proud', icons: ['machine', 'plate', 'clock'] },
    health:   { bg: '#EAF6EC', ground: '#BFE3C8', mascot: 'bear', em: 'happy', icons: ['doctor', 'pharmacy', 'heart'] },
    official: { bg: '#EDE9F7', ground: '#D8CDEB', mascot: 'viking', em: 'thinking', icons: ['passport', 'contract', 'bank'] },
    talking:  { bg: '#FDECEC', ground: '#F4C6C6', mascot: 'fox', em: 'happy', icons: ['message', 'phone', 'hand'] },
    a2:       { bg: '#FFF6E0', ground: GRASS, mascot: 'bird', em: 'proud', icons: ['book', 'star', 'mountain'] }
  };
  function banner(group) {
    var b = BANNERS[group], name = group;
    if (!b) { b = BANNERS.start; name = 'start'; }
    var inner = '<rect width="800" height="220" fill="' + b.bg + '"/>';
    if (name === 'start' || name === 'travel' || name === 'a2') {
      inner += '<path d="M0 168 L150 52 L300 168z" fill="#7FA8A0"/>' +
        '<path d="M118 82 L150 52 L182 82 q-16 -10 -32 0 q-16 -10 -32 0z" fill="#FFFFFF"/>' +
        '<path d="M220 168 L390 34 L560 168z" fill="#5E8F84"/>' +
        '<path d="M350 66 L390 34 L430 66 q-20 -13 -40 0 q-20 -13 -40 0z" fill="#FFFFFF"/>';
    }
    inner += sunG(716, 54, 30) + cloud(120, 48, 0.72) + cloud(470, 38, 0.52) +
      '<path d="M0 220 v-44 q200 -34 400 -12 q200 -22 400 6 v50z" fill="' + b.ground + '"/>';
    if (name === 'start') inner += waves(192, '#FFFFFF', 4) + scandiHouse(548, 118, 0.62, RED, '#8A4B4B');
    if (name === 'home') inner += scandiHouse(520, 104, 0.78, '#FFFFFF', RED);
    if (name === 'work') inner += bubbles(600, 150, 6);
    if (name === 'talking') {
      inner += '<path d="M470 44 h150 a18 18 0 0 1 18 18 v44 a18 18 0 0 1 -18 18 h-96 l-36 30 v-30 h-18 a18 18 0 0 1 -18 -18 v-44 a18 18 0 0 1 18 -18z" fill="#FFFFFF"/>' +
        '<circle cx="512" cy="84" r="10" fill="#E58A8A"/><circle cx="545" cy="84" r="10" fill="#F2C14E"/><circle cx="578" cy="84" r="10" fill="#7FBF7F"/>';
    }
    if (name === 'health') {
      inner += '<circle cx="580" cy="78" r="42" fill="#FFFFFF"/><path d="M580 52 v52 M554 78 h52" stroke="#5FA86B" stroke-width="20" stroke-linecap="round"/>';
    }
    inner += pine(36, 214, 0.72) + pine(758, 216, 0.8);
    b.icons.forEach(function (k, i) {
      var x = 108 + i * 128;
      inner += '<circle cx="' + (x + 44) + '" cy="132" r="52" fill="#FFFFFF" opacity="0.92"/>' +
        place(icon(k), x, 88, 88);
    });
    inner += place(mascot(b.mascot, b.em), 616, 62, 148, 'anim-bob');
    return svg('0 0 800 220', 'art banner banner-' + name, 'Lesson banner: ' + name, inner);
  }

  window.ART = {
    mascot: mascot, scene: scene, icon: icon, iconFor: iconFor,
    banner: banner, weather: weather, ICON_KEYS: ICON_KEYS
  };
})();
