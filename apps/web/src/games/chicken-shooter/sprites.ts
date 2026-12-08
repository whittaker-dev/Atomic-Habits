// Bộ hình của Chicken Shooter, vẽ bằng SVG (gà phi công, phi thuyền, gà côn đồ, trùm, đạn, bong bóng
// vật phẩm). Mỗi hình được vẽ sẵn một lần thành canvas đúng cỡ hiển thị (nhân mật độ điểm ảnh), rồi
// khung hình nào cũng chỉ việc dán ảnh, nên trên điện thoại vẫn mượt dù hình nhiều chi tiết.
// Cùng một bộ hình dùng cho cả màn chọn phi thuyền (React đặt thẳng SVG vào trang).

export const DEFS = `
  <radialGradient id="g-white" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1eef8"/><stop offset="1" stop-color="#c9c3dc"/></radialGradient>
  <linearGradient id="g-comb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b57"/><stop offset="1" stop-color="#d81f14"/></linearGradient>
  <linearGradient id="g-beak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd24a"/><stop offset="1" stop-color="#ff9a12"/></linearGradient>
  <radialGradient id="g-glass" cx="35%" cy="25%" r="80%"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".3" stop-color="#bff1ff" stop-opacity=".12"/><stop offset=".8" stop-color="#7fd0ff" stop-opacity=".1"/><stop offset="1" stop-color="#3aa8e8" stop-opacity=".45"/></radialGradient>
  <linearGradient id="g-flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#8ff0ff"/><stop offset="1" stop-color="#2a7bff" stop-opacity="0"/></linearGradient>
  <linearGradient id="g-wing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd3ea"/></linearGradient>
  <linearGradient id="g-hull-y" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e88a0c"/><stop offset=".45" stop-color="#ffd23d"/><stop offset=".6" stop-color="#ffe88a"/><stop offset="1" stop-color="#f0960f"/></linearGradient>
  <linearGradient id="g-hull-b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1557c7"/><stop offset=".45" stop-color="#3aa0ff"/><stop offset=".6" stop-color="#9fd6ff"/><stop offset="1" stop-color="#1a5fd0"/></linearGradient>
  <linearGradient id="g-hull-r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b3150c"/><stop offset=".45" stop-color="#ff4a3d"/><stop offset=".6" stop-color="#ff9a8f"/><stop offset="1" stop-color="#bd1b10"/></linearGradient>
  <linearGradient id="g-hull-p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a24b8"/><stop offset=".45" stop-color="#9a5cff"/><stop offset=".6" stop-color="#d0b0ff"/><stop offset="1" stop-color="#5f28c0"/></linearGradient>
  <linearGradient id="g-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f4ff"/><stop offset=".5" stop-color="#b8bedc"/><stop offset="1" stop-color="#6e7499"/></linearGradient>
  <radialGradient id="g-alien" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#b8ff8a"/><stop offset="1" stop-color="#3fbf3a"/></radialGradient>
  <radialGradient id="g-bubble" cx="35%" cy="28%" r="78%"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".25" stop-color="#d8f2ff" stop-opacity=".35"/><stop offset=".85" stop-color="#7cc8ff" stop-opacity=".25"/><stop offset="1" stop-color="#bfe8ff" stop-opacity=".9"/></radialGradient>
  <radialGradient id="g-egg" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#fff3c4"/><stop offset="1" stop-color="#ffbf2e"/></radialGradient>
  <radialGradient id="g-plasma" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#f6ffd8"/><stop offset=".45" stop-color="#7cf05e"/><stop offset="1" stop-color="#1f9a3a"/></radialGradient>
  <linearGradient id="g-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a0"/><stop offset=".5" stop-color="#ffc21a"/><stop offset="1" stop-color="#e8890a"/></linearGradient>
  <symbol id="bubble" viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="url(#g-bubble)" stroke="#d8f2ff" stroke-width="2.5"/><path d="M12 22 a20 20 0 0 1 16 -12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></symbol>
  <symbol id="i-shield" viewBox="0 0 40 40"><path d="M20 3 L35 9 V20 C35 30 27 36 20 38 C13 36 5 30 5 20 V9z" fill="#2b8cff" stroke="#0d2a6e" stroke-width="2.5"/><path d="M20 7 L31 11 V20 C31 27 26 31 20 33z" fill="#7cc8ff"/><path d="M13 20 l5 5 9 -10" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-star" viewBox="0 0 40 40"><path d="M20 3 l5 11 12 1.5 -9 8 2.6 12 -10.6 -6 -10.6 6 2.6 -12 -9 -8 12 -1.5z" fill="url(#g-gold)" stroke="#8a4a00" stroke-width="2.5" stroke-linejoin="round"/><path d="M15 15 l3 -6" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></symbol>
  <symbol id="i-rocket" viewBox="0 0 40 40"><path d="M20 3 C28 9 29 22 26 30 H14 C11 22 12 9 20 3z" fill="#fff" stroke="#1a1440" stroke-width="2.5"/><circle cx="20" cy="15" r="4" fill="#3aa0ff" stroke="#1a1440" stroke-width="2"/><path d="M14 24 l-6 8 7 -2 M26 24 l6 8 -7 -2" fill="#ff4a3d" stroke="#1a1440" stroke-width="2"/><path d="M16 30 Q20 40 24 30z" fill="#ffb020"/></symbol>
  <symbol id="i-gun-green" viewBox="0 0 40 40"><path d="M20 3 L33 14 L28 34 H12 L7 14z" fill="#3fd35a" stroke="#0e5a20" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 3 L26 14 L20 34 L14 14z" fill="#b8ffb0"/></symbol>
  <symbol id="i-gun-blue" viewBox="0 0 40 40"><path d="M20 3 L33 14 L28 34 H12 L7 14z" fill="#3aa0ff" stroke="#0d2a6e" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 3 L26 14 L20 34 L14 14z" fill="#bfe6ff"/></symbol>
  <symbol id="i-heart" viewBox="0 0 40 36"><path d="M20 34 C8 25 2 18 2 11 C2 5 7 1 12 1 C16 1 19 4 20 7 C21 4 24 1 28 1 C33 1 38 5 38 11 C38 18 32 25 20 34z" fill="#ff4a5c" stroke="#6a0a14" stroke-width="2.5"/><path d="M9 8 q3 -4 7 -2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></symbol>
  <radialGradient id="g-hullY3" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#fff3a8"/><stop offset=".45" stop-color="#ffc928"/><stop offset="1" stop-color="#e07a06"/></radialGradient>
  <radialGradient id="g-hullB3" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#d6f0ff"/><stop offset=".45" stop-color="#3aa0ff"/><stop offset="1" stop-color="#0f45b0"/></radialGradient>
  <radialGradient id="g-hullR3" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#ffd0c8"/><stop offset=".45" stop-color="#ff4a3d"/><stop offset="1" stop-color="#a5120a"/></radialGradient>
  <radialGradient id="g-hullP3" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#eadbff"/><stop offset=".45" stop-color="#9a5cff"/><stop offset="1" stop-color="#4a1aa0"/></radialGradient>
  <radialGradient id="g-pod" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#d4d8ec"/><stop offset="1" stop-color="#8088b0"/></radialGradient>
  <radialGradient id="g-jet" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#9ff4ff"/><stop offset=".7" stop-color="#2a8cff" stop-opacity=".7"/><stop offset="1" stop-color="#2a8cff" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-fire" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23d"/><stop offset=".75" stop-color="#ff6a1a" stop-opacity=".7"/><stop offset="1" stop-color="#ff3a1a" stop-opacity="0"/></radialGradient>
  <linearGradient id="g-tail" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb020" stop-opacity="0"/><stop offset=".7" stop-color="#ffd23d" stop-opacity=".7"/><stop offset="1" stop-color="#fffbe0"/></linearGradient>
  <radialGradient id="g-hen" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#f3eefb"/><stop offset="1" stop-color="#bdb4d6"/></radialGradient>
  <radialGradient id="g-henB" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#ffe6c8"/><stop offset=".6" stop-color="#d9894a"/><stop offset="1" stop-color="#8a4a1e"/></radialGradient>
  <symbol id="hero-face" viewBox="0 0 60 60">
    <path d="M17 18 C13 6 24 2 27 11 C27 1 38 0 37 11 C41 3 52 7 45 19z" fill="url(#g-comb)" stroke="#3a1206" stroke-width="2.4" stroke-linejoin="round"/>
    <ellipse cx="30" cy="34" rx="20" ry="19" fill="url(#g-hen)" stroke="#2a1a3a" stroke-width="2.4"/>
    <path d="M11 22 Q30 12 49 22 L48 28 Q30 19 12 28z" fill="#3a3f5c" stroke="#14162a" stroke-width="2"/>
    <circle cx="21" cy="22" r="6.5" fill="#7fe3ff" stroke="#14162a" stroke-width="2"/><circle cx="39" cy="22" r="6.5" fill="#7fe3ff" stroke="#14162a" stroke-width="2"/>
    <path d="M18 20 l3 -2 M36 20 l3 -2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="23" cy="33" rx="3.2" ry="4" fill="#1a1020"/><ellipse cx="37" cy="33" rx="3.2" ry="4" fill="#1a1020"/><circle cx="24" cy="31.6" r="1.3" fill="#fff"/><circle cx="38" cy="31.6" r="1.3" fill="#fff"/>
    <path d="M22 40 Q30 35 38 40 Q30 50 22 40z" fill="url(#g-beak)" stroke="#7a3a00" stroke-width="2" stroke-linejoin="round"/>
    <path d="M24 42 Q30 46 36 42" stroke="#7a3a00" stroke-width="1.6" fill="none"/>
    <ellipse cx="17" cy="40" rx="3" ry="2" fill="#ff9aa8" opacity=".7"/><ellipse cx="43" cy="40" rx="3" ry="2" fill="#ff9aa8" opacity=".7"/>
  </symbol>
  <symbol id="hero-ship-core" viewBox="0 0 140 150" overflow="visible">
    <ellipse cx="34" cy="128" rx="11" ry="26" fill="url(#g-jet)"/><ellipse cx="106" cy="128" rx="11" ry="26" fill="url(#g-jet)"/>
    <ellipse cx="70" cy="132" rx="8" ry="18" fill="url(#g-jet)"/>
  </symbol>
  <symbol id="hero-ship-y" viewBox="0 0 140 150" overflow="visible"><use href="#hero-ship-core"/>
    <path d="M10 92 Q6 70 28 66 L52 76 L46 104 Q22 110 10 92z" fill="#fff" stroke="#1a1440" stroke-width="3.5" stroke-linejoin="round"/><path d="M130 92 Q134 70 112 66 L88 76 L94 104 Q118 110 130 92z" fill="#fff" stroke="#1a1440" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M14 88 Q22 76 34 74" stroke="#ff4a3d" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M126 88 Q118 76 106 74" stroke="#ff4a3d" stroke-width="6" fill="none" stroke-linecap="round"/>
    <rect x="22" y="70" width="24" height="50" rx="12" fill="url(#g-pod)" stroke="#1a1440" stroke-width="3.5"/><rect x="94" y="70" width="24" height="50" rx="12" fill="url(#g-pod)" stroke="#1a1440" stroke-width="3.5"/>
    <rect x="25" y="108" width="18" height="12" rx="4" fill="#3a3f5c"/><rect x="97" y="108" width="18" height="12" rx="4" fill="#3a3f5c"/>
    <path d="M70 6 C98 6 110 40 108 80 C106 112 92 124 70 124 C48 124 34 112 32 80 C30 40 42 6 70 6z" fill="url(#g-hullY3)" stroke="#1a1440" stroke-width="4"/>
    <path d="M50 20 Q60 10 72 10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>
    <path d="M40 100 Q70 112 100 100" stroke="#1a1440" stroke-width="3" fill="none" opacity=".35"/>
    <circle cx="50" cy="104" r="2.5" fill="#1a1440" opacity=".4"/><circle cx="90" cy="104" r="2.5" fill="#1a1440" opacity=".4"/>
    <circle cx="70" cy="54" r="30" fill="#1d2b5c" stroke="#1a1440" stroke-width="4"/>
    <use href="#hero-face" x="42" y="26" width="56" height="56"/>
    <circle cx="70" cy="54" r="30" fill="url(#g-glass)" stroke="#1a1440" stroke-width="4"/>
    <path d="M50 40 Q58 28 72 27" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  </symbol>
  <symbol id="hero-ship-b" viewBox="0 0 140 150" overflow="visible"><use href="#hero-ship-core"/>
    <path d="M4 96 L30 60 L50 78 L44 108 Q14 112 4 96z" fill="#fff" stroke="#1a1440" stroke-width="3.5" stroke-linejoin="round"/><path d="M136 96 L110 60 L90 78 L96 108 Q126 112 136 96z" fill="#fff" stroke="#1a1440" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M12 94 L30 70 M128 94 L110 70" stroke="#ffd23d" stroke-width="6" stroke-linecap="round"/>
    <rect x="22" y="72" width="24" height="48" rx="12" fill="url(#g-pod)" stroke="#1a1440" stroke-width="3.5"/><rect x="94" y="72" width="24" height="48" rx="12" fill="url(#g-pod)" stroke="#1a1440" stroke-width="3.5"/>
    <path d="M70 4 C96 10 108 44 108 82 C108 112 92 124 70 124 C48 124 32 112 32 82 C32 44 44 10 70 4z" fill="url(#g-hullB3)" stroke="#1a1440" stroke-width="4"/>
    <path d="M38 96 H102" stroke="#ffd23d" stroke-width="7"/>
    <path d="M52 18 Q60 10 72 8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>
    <circle cx="70" cy="54" r="30" fill="#1d2b5c" stroke="#1a1440" stroke-width="4"/><use href="#hero-face" x="42" y="26" width="56" height="56"/><circle cx="70" cy="54" r="30" fill="url(#g-glass)" stroke="#1a1440" stroke-width="4"/><path d="M50 40 Q58 28 72 27" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  </symbol>
  <symbol id="hero-ship-r" viewBox="0 0 140 150" overflow="visible"><use href="#hero-ship-core"/>
    <path d="M6 82 Q20 58 46 70 L46 106 Q16 108 6 82z" fill="#fff" stroke="#1a1440" stroke-width="3.5" stroke-linejoin="round"/><path d="M134 82 Q120 58 94 70 L94 106 Q124 108 134 82z" fill="#fff" stroke="#1a1440" stroke-width="3.5" stroke-linejoin="round"/>
    <rect x="22" y="70" width="24" height="50" rx="12" fill="url(#g-pod)" stroke="#1a1440" stroke-width="3.5"/><rect x="94" y="70" width="24" height="50" rx="12" fill="url(#g-pod)" stroke="#1a1440" stroke-width="3.5"/>
    <path d="M70 10 C100 10 112 46 108 82 C104 112 92 124 70 124 C48 124 36 112 32 82 C28 46 40 10 70 10z" fill="url(#g-hullR3)" stroke="#1a1440" stroke-width="4"/>
    <path d="M44 92 L70 106 L96 92" stroke="#ffd23d" stroke-width="6" fill="none" stroke-linejoin="round"/>
    <circle cx="70" cy="54" r="30" fill="#1d2b5c" stroke="#1a1440" stroke-width="4"/><use href="#hero-face" x="42" y="26" width="56" height="56"/><circle cx="70" cy="54" r="30" fill="url(#g-glass)" stroke="#1a1440" stroke-width="4"/><path d="M50 40 Q58 28 72 27" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  </symbol>
  <symbol id="hero-ship-p" viewBox="0 0 140 150" overflow="visible"><use href="#hero-ship-core"/>
    <path d="M2 70 L40 64 L46 104 L14 104z" fill="#fff" stroke="#1a1440" stroke-width="3.5" stroke-linejoin="round"/><path d="M138 70 L100 64 L94 104 L126 104z" fill="#fff" stroke="#1a1440" stroke-width="3.5" stroke-linejoin="round"/>
    <rect x="22" y="70" width="24" height="50" rx="12" fill="url(#g-pod)" stroke="#1a1440" stroke-width="3.5"/><rect x="94" y="70" width="24" height="50" rx="12" fill="url(#g-pod)" stroke="#1a1440" stroke-width="3.5"/>
    <path d="M70 0 L96 30 C108 60 106 100 96 118 L44 118 C34 100 32 60 44 30z" fill="url(#g-hullP3)" stroke="#1a1440" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="70" cy="58" r="28" fill="#1d2b5c" stroke="#1a1440" stroke-width="4"/><use href="#hero-face" x="44" y="32" width="52" height="52"/><circle cx="70" cy="58" r="28" fill="url(#g-glass)" stroke="#1a1440" stroke-width="4"/><path d="M51 45 Q58 34 71 33" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  </symbol>
  <symbol id="hen" viewBox="0 0 70 70" overflow="visible">
    <ellipse cx="26" cy="64" rx="5" ry="9" fill="url(#g-fire)"/><ellipse cx="44" cy="64" rx="5" ry="9" fill="url(#g-fire)"/>
    <rect x="20" y="46" width="12" height="14" rx="4" fill="#7a8099" stroke="#1a1440" stroke-width="2.5"/><rect x="38" y="46" width="12" height="14" rx="4" fill="#7a8099" stroke="#1a1440" stroke-width="2.5"/>
    <path d="M10 34 C-2 28 0 46 12 44z" fill="url(#g-hen)" stroke="#2a1a3a" stroke-width="2.4"/><path d="M60 34 C72 28 70 46 58 44z" fill="url(#g-hen)" stroke="#2a1a3a" stroke-width="2.4"/>
    <path d="M22 14 C18 2 30 0 32 9 C33 0 44 0 42 10 C47 3 56 8 48 17z" fill="url(#g-comb)" stroke="#3a1206" stroke-width="2.4" stroke-linejoin="round"/>
    <ellipse cx="35" cy="36" rx="23" ry="22" fill="url(#g-hen)" stroke="#2a1a3a" stroke-width="2.6"/>
    <path d="M20 26 L31 31 M50 26 L39 31" stroke="#1a1020" stroke-width="3.6" stroke-linecap="round"/>
    <ellipse cx="27" cy="34" rx="4.2" ry="4.6" fill="#fff" stroke="#1a1020" stroke-width="1.6"/><ellipse cx="43" cy="34" rx="4.2" ry="4.6" fill="#fff" stroke="#1a1020" stroke-width="1.6"/>
    <circle cx="28" cy="35" r="2.4" fill="#e0201a"/><circle cx="42" cy="35" r="2.4" fill="#e0201a"/>
    <path d="M27 42 L35 39 L43 42 L35 50z" fill="url(#g-beak)" stroke="#7a3a00" stroke-width="2" stroke-linejoin="round"/><path d="M28 44 H42" stroke="#7a3a00" stroke-width="1.6"/>
    <path d="M35 50 q-3 6 0 8 q3 -2 0 -8" fill="#e0261b" stroke="#7a1206" stroke-width="1.4"/>
  </symbol>
  <symbol id="hen-helm" viewBox="0 0 70 70" overflow="visible">
    <use href="#hen"/>
    <path d="M10 31 C10 2 60 2 60 31 Q35 24 10 31z" fill="url(#g-metal)" stroke="#1a1440" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M8 31 Q35 23 62 31 L61 35 Q35 28 9 35z" fill="#6e7499" stroke="#1a1440" stroke-width="2.2"/>
    <path d="M22 12 Q30 7 38 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M32 2 h6 v10 h-6z" fill="#ff4a3d" stroke="#1a1440" stroke-width="2"/>
  </symbol>
  <symbol id="hen-brown" viewBox="0 0 70 70" overflow="visible">
    <ellipse cx="26" cy="64" rx="5" ry="9" fill="url(#g-fire)"/><ellipse cx="44" cy="64" rx="5" ry="9" fill="url(#g-fire)"/>
    <rect x="20" y="46" width="12" height="14" rx="4" fill="#7a8099" stroke="#1a1440" stroke-width="2.5"/><rect x="38" y="46" width="12" height="14" rx="4" fill="#7a8099" stroke="#1a1440" stroke-width="2.5"/>
    <path d="M10 34 C-2 28 0 46 12 44z" fill="url(#g-henB)" stroke="#2a1a3a" stroke-width="2.4"/><path d="M60 34 C72 28 70 46 58 44z" fill="url(#g-henB)" stroke="#2a1a3a" stroke-width="2.4"/>
    <path d="M22 14 C18 2 30 0 32 9 C33 0 44 0 42 10 C47 3 56 8 48 17z" fill="url(#g-comb)" stroke="#3a1206" stroke-width="2.4" stroke-linejoin="round"/>
    <ellipse cx="35" cy="36" rx="23" ry="22" fill="url(#g-henB)" stroke="#2a1a3a" stroke-width="2.6"/>
    <path d="M13 24 Q35 14 57 24 L56 30 Q35 22 14 30z" fill="#e0261b" stroke="#5a0a06" stroke-width="2.2"/><path d="M56 26 l10 -4 -2 10z" fill="#e0261b" stroke="#5a0a06" stroke-width="2"/>
    <circle cx="27" cy="35" r="5" fill="#1a1020"/><path d="M20 30 L58 30" stroke="#1a1020" stroke-width="1.6"/>
    <ellipse cx="43" cy="35" rx="4.2" ry="4.6" fill="#fff" stroke="#1a1020" stroke-width="1.6"/><circle cx="42" cy="36" r="2.4" fill="#e0201a"/>
    <path d="M27 42 L35 39 L43 42 L35 50z" fill="url(#g-beak)" stroke="#7a3a00" stroke-width="2" stroke-linejoin="round"/>
  </symbol>
  <symbol id="egg-drop" viewBox="0 0 22 28"><ellipse cx="11" cy="15" rx="8.5" ry="11" fill="url(#g-white)" stroke="#5a4a6a" stroke-width="2"/><ellipse cx="8" cy="10" rx="2.2" ry="3.4" fill="#fff"/></symbol>
  <symbol id="bolt" viewBox="0 0 24 110" overflow="visible">
    <path d="M12 110 C7 80 3 40 4 22 Q12 12 20 22 C21 40 17 80 12 110z" fill="url(#g-tail)"/>
    <ellipse cx="12" cy="17" rx="10" ry="15" fill="#ffd23d" opacity=".45"/>
    <ellipse cx="12" cy="17" rx="7" ry="11" fill="#fffbe0" stroke="#ff9a12" stroke-width="2.4"/>
    <ellipse cx="10" cy="13" rx="2.4" ry="4" fill="#fff"/>
  </symbol>
  <symbol id="feather" viewBox="0 0 16 30"><path d="M8 2 C16 10 14 22 8 28 C2 22 0 10 8 2z" fill="#fff" stroke="#bdb4d6" stroke-width="1.5"/><path d="M8 4 V28" stroke="#bdb4d6" stroke-width="1.2"/></symbol>
  <linearGradient id="g-leg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc35a"/><stop offset=".55" stop-color="#e07a1e"/><stop offset="1" stop-color="#a8460c"/></linearGradient>
  <symbol id="drumstick" viewBox="0 0 44 44"><path d="M27 17 L36 28" stroke="#5a2a00" stroke-width="7.5" stroke-linecap="round"/><path d="M27 17 L36 28" stroke="#fff6e4" stroke-width="4.2" stroke-linecap="round"/><circle cx="35" cy="31" r="3.6" fill="#fff6e4" stroke="#5a2a00" stroke-width="2"/><circle cx="39" cy="27" r="3.6" fill="#fff6e4" stroke="#5a2a00" stroke-width="2"/><path d="M36.6 29.2 L37.6 28.4" stroke="#fff6e4" stroke-width="3"/><path d="M6 16 C4 6 16 2 24 6 C32 10 32 20 26 24 C20 28 8 26 6 16z" fill="url(#g-leg)" stroke="#5a2a00" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 11 C12 7 17 6 20 7" stroke="#fff1c0" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".85"/><circle cx="14" cy="18" r="1.2" fill="#a8460c" opacity=".6"/><circle cx="20" cy="15" r="1" fill="#a8460c" opacity=".6"/></symbol>
  <linearGradient id="g-tailG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3fd35a" stop-opacity="0"/><stop offset=".7" stop-color="#7cf05e" stop-opacity=".75"/><stop offset="1" stop-color="#eaffd8"/></linearGradient>
  <linearGradient id="g-tailB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3aa0ff" stop-opacity="0"/><stop offset=".7" stop-color="#7cd0ff" stop-opacity=".75"/><stop offset="1" stop-color="#eaf8ff"/></linearGradient>
  <linearGradient id="g-armor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8ecff"/><stop offset=".5" stop-color="#9aa2c8"/><stop offset="1" stop-color="#4a5078"/></linearGradient>
  <linearGradient id="g-santa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a4e"/><stop offset="1" stop-color="#c8170e"/></linearGradient>
  <symbol id="bolt-laze" viewBox="0 0 24 110" overflow="visible">
    <path d="M12 110 L6 24 L18 24z" fill="url(#g-tailG)"/>
    <rect x="5" y="2" width="14" height="34" rx="7" fill="#7cf05e" opacity=".5"/>
    <rect x="8" y="5" width="8" height="28" rx="4" fill="#eaffd8" stroke="#2fb64a" stroke-width="2.2"/>
  </symbol>
  <symbol id="bolt-set" viewBox="0 0 24 110" overflow="visible">
    <path d="M12 110 C9 80 7 60 8 44 L16 44 C17 60 15 80 12 110z" fill="url(#g-tailB)"/>
    <path d="M15 0 L4 26 L12 26 L7 48 L21 18 L13 18 L18 0z" fill="#eaf8ff" stroke="#1d6fe0" stroke-width="2.2" stroke-linejoin="round"/>
  </symbol>
  <symbol id="i-gun-yellow" viewBox="0 0 40 40"><path d="M20 3 L33 14 L28 34 H12 L7 14z" fill="#ffc21a" stroke="#7a4200" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 3 L26 14 L20 34 L14 14z" fill="#fff1a0"/></symbol>
  <symbol id="i-life" viewBox="0 0 40 40"><use href="#i-heart" x="2" y="4" width="36" height="32"/></symbol>
  <symbol id="hat" viewBox="0 0 70 70" overflow="visible"><path d="M14 22 C18 2 44 -6 60 4 C52 4 50 10 52 14 L54 22z" fill="url(#g-santa)" stroke="#5a0a06" stroke-width="2.4" stroke-linejoin="round"/><circle cx="62" cy="6" r="6" fill="#fff" stroke="#c9c3dc" stroke-width="1.6"/><rect x="10" y="18" width="48" height="10" rx="5" fill="#fff" stroke="#c9c3dc" stroke-width="1.6"/></symbol>
  <symbol id="boss" viewBox="0 0 160 150" overflow="visible">
    <ellipse cx="56" cy="138" rx="10" ry="16" fill="url(#g-fire)"/><ellipse cx="104" cy="138" rx="10" ry="16" fill="url(#g-fire)"/>
    <rect x="44" y="104" width="24" height="30" rx="8" fill="url(#g-armor)" stroke="#1a1440" stroke-width="3"/><rect x="92" y="104" width="24" height="30" rx="8" fill="url(#g-armor)" stroke="#1a1440" stroke-width="3"/>
    <path d="M18 70 C-8 52 -4 104 24 100z" fill="url(#g-hen)" stroke="#2a1a3a" stroke-width="3"/><path d="M142 70 C168 52 164 104 136 100z" fill="url(#g-hen)" stroke="#2a1a3a" stroke-width="3"/>
    <path d="M12 74 l18 4 M10 86 l18 2 M148 74 l-18 4 M150 86 l-18 2" stroke="#bdb4d6" stroke-width="3" stroke-linecap="round"/>
    <path d="M46 34 C38 6 62 -2 68 18 C70 -4 92 -4 90 20 C98 2 120 10 110 34z" fill="url(#g-comb)" stroke="#3a1206" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="80" cy="76" rx="56" ry="50" fill="url(#g-hen)" stroke="#2a1a3a" stroke-width="3.5"/>
    <path d="M30 96 Q80 132 130 96 L126 112 Q80 140 34 112z" fill="url(#g-armor)" stroke="#1a1440" stroke-width="3"/>
    <circle cx="80" cy="116" r="7" fill="#ff4a3d" stroke="#1a1440" stroke-width="2.5"/>
    <path d="M44 52 L72 64 M116 52 L88 64" stroke="#1a1020" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="60" cy="72" rx="10" ry="11" fill="#fff" stroke="#1a1020" stroke-width="2.5"/><ellipse cx="100" cy="72" rx="10" ry="11" fill="#fff" stroke="#1a1020" stroke-width="2.5"/>
    <circle cx="62" cy="74" r="5.5" fill="#e0201a"/><circle cx="98" cy="74" r="5.5" fill="#e0201a"/>
    <path d="M62 86 L80 80 L98 86 L80 104z" fill="url(#g-beak)" stroke="#7a3a00" stroke-width="3" stroke-linejoin="round"/><path d="M64 90 H96" stroke="#7a3a00" stroke-width="2.5"/>
    <path d="M80 104 q-7 14 0 18 q7 -4 0 -18" fill="#e0261b" stroke="#7a1206" stroke-width="2.4"/>
    <path d="M44 30 L56 10 L68 24 L80 4 L92 24 L104 10 L116 30z" fill="url(#g-gold)" stroke="#6a3200" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="80" cy="20" r="4" fill="#ff4a3d"/>
  </symbol>
  <symbol id="boss-noel" viewBox="0 0 160 150" overflow="visible">
    <use href="#boss"/>
    <path d="M36 34 C44 -4 100 -14 130 4 C116 6 114 16 118 22 L122 36z" fill="url(#g-santa)" stroke="#5a0a06" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="134" cy="8" r="10" fill="#fff" stroke="#c9c3dc" stroke-width="2"/>
    <rect x="30" y="28" width="98" height="16" rx="8" fill="#fff" stroke="#c9c3dc" stroke-width="2"/>
    <path d="M44 100 Q80 150 116 100 Q104 132 80 134 Q56 132 44 100z" fill="#fff" stroke="#c9c3dc" stroke-width="2"/>
  </symbol>
  <symbol id="boom" viewBox="0 0 80 80">
    <g fill="#8a7f9e" stroke="#2a1a3a" stroke-width="2.5"><circle cx="20" cy="56" r="11"/><circle cx="62" cy="22" r="8"/><circle cx="60" cy="60" r="7"/></g>
    <path d="M40 4 l7 17 18 -7 -9 16 17 9 -19 3 4 19 -15 -11 -10 16 -3 -19 -19 2 13 -13 -13 -13 19 2z" fill="#ffb514" stroke="#2a1300" stroke-width="3" stroke-linejoin="round"/>
    <path d="M40 18 l4 10 11 -4 -5 9 10 6 -11 2 2 11 -9 -7 -6 9 -2 -11 -11 1 8 -8 -8 -7 11 1z" fill="#fff1a0"/>
    <circle cx="40" cy="38" r="6" fill="#ffffff"/>
  </symbol>

`;

/** Tên hình, khung nhìn (viewBox) và cỡ vẽ mặc định trên sân (px logic). Khung nhìn chừa lề cho lửa. */
export const SPRITES = {
  'ship-vang': { use: 'hero-ship-y', vb: [140, 150], box: [-6, -4, 152, 186], w: 74 },
  'ship-xanh': { use: 'hero-ship-b', vb: [140, 150], box: [-6, -4, 152, 186], w: 74 },
  'ship-do': { use: 'hero-ship-r', vb: [140, 150], box: [-6, -4, 152, 186], w: 74 },
  'ship-tim': { use: 'hero-ship-p', vb: [140, 150], box: [-6, -4, 152, 186], w: 74 },
  hen: { use: 'hen', vb: [70, 70], box: [-6, -4, 82, 84], w: 50 },
  helm: { use: 'hen-helm', vb: [70, 70], box: [-6, -4, 82, 84], w: 52 },
  brown: { use: 'hen-brown', vb: [70, 70], box: [-6, -4, 82, 84], w: 50 },
  hat: { use: 'hat', vb: [70, 70], box: [-6, -4, 82, 84], w: 50 },
  boss: { use: 'boss', vb: [160, 150], box: [-12, -4, 184, 176], w: 150 },
  'boss-noel': { use: 'boss-noel', vb: [160, 150], box: [-12, -16, 184, 188], w: 150 },
  egg: { use: 'egg-drop', vb: [22, 28], box: [0, 0, 22, 28], w: 13 },
  'bolt-vang': { use: 'bolt', vb: [24, 110], box: [-4, -2, 32, 116], w: 18 },
  bubble: { use: 'bubble', vb: [60, 60], box: [0, 0, 60, 60], w: 40 },
  'i-gun-vang': { use: 'i-gun-yellow', vb: [40, 40], box: [0, 0, 40, 40], w: 22 },
  'i-gun-laze': { use: 'i-gun-green', vb: [40, 40], box: [0, 0, 40, 40], w: 22 },
  'i-gun-set': { use: 'i-gun-blue', vb: [40, 40], box: [0, 0, 40, 40], w: 22 },
  'i-star': { use: 'i-star', vb: [40, 40], box: [0, 0, 40, 40], w: 24 },
  'i-shield': { use: 'i-shield', vb: [40, 40], box: [0, 0, 40, 40], w: 24 },
  'i-life': { use: 'i-life', vb: [40, 40], box: [0, 0, 40, 40], w: 24 },
  leg: { use: 'drumstick', vb: [44, 44], box: [0, 0, 44, 44], w: 24 },
  feather: { use: 'feather', vb: [16, 30], box: [0, 0, 16, 30], w: 9 },
  boom: { use: 'boom', vb: [80, 80], box: [0, 0, 80, 80], w: 70 },
  rocket: { use: 'i-rocket', vb: [40, 40], box: [0, 0, 40, 40], w: 26 },
} as const;
export type SpriteId = keyof typeof SPRITES;

export type Baked = { img: CanvasImageSource; w: number; h: number };

/** Một tài liệu SVG đứng riêng cho hình `id`, để trình duyệt vẽ thành ảnh. */
export function spriteSvg(id: SpriteId, pxWidth: number): string {
  const s = SPRITES[id];
  const [x, y, w, h] = s.box;
  const ph = Math.round((pxWidth * h) / w);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pxWidth}" height="${ph}" viewBox="${x} ${y} ${w} ${h}"><defs>${DEFS}</defs><use href="#${s.use}" width="${s.vb[0]}" height="${s.vb[1]}"/></svg>`;
}

/**
 * Vẽ sẵn cả bộ hình theo `scale` (px thật trên một px logic). `onProgress` nhận 0..1 sau mỗi hình
 * (màn loading dùng để báo tiến độ thật).
 */
export async function bakeSprites(
  scale: number,
  onProgress?: (p: number) => void,
): Promise<Record<SpriteId, Baked>> {
  const ids = Object.keys(SPRITES) as SpriteId[];
  const out = {} as Record<SpriteId, Baked>;
  let done = 0;
  await Promise.all(
    ids.map(async (id) => {
      const s = SPRITES[id];
      const [, , bw, bh] = s.box;
      const w = s.w;
      const h = (w * bh) / bw;
      const pxW = Math.max(8, Math.round(w * scale));
      const pxH = Math.round((pxW * bh) / bw);
      const url = URL.createObjectURL(new Blob([spriteSvg(id, pxW)], { type: 'image/svg+xml' }));
      try {
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
        await img.decode();
        const cv = document.createElement('canvas');
        cv.width = pxW;
        cv.height = pxH;
        cv.getContext('2d')!.drawImage(img, 0, 0, pxW, pxH);
        out[id] = { img: cv, w, h };
      } finally {
        URL.revokeObjectURL(url);
        onProgress?.(++done / ids.length);
      }
    }),
  );
  return out;
}

const baked = new Map<number, Promise<Record<SpriteId, Baked>>>();

/**
 * Bộ hình đã vẽ sẵn cho một mức phóng to, làm tròn tới 0,5 để màn loading và màn chơi dùng chung
 * (đổi cỡ cửa sổ một chút không phải vẽ lại).
 */
export function spritesFor(scale: number, onProgress?: (p: number) => void) {
  const bucket = Math.max(1, Math.round(scale * 2) / 2);
  let p = baked.get(bucket);
  if (!p) {
    p = bakeSprites(bucket, onProgress);
    baked.set(bucket, p);
  } else onProgress?.(1);
  return p;
}
