/**
 * Hatçe Bacı Mantı Atölyesi — Animasyonlu SVG Fabrika & Sevkiyat Sahneleri
 * Her sipariş aşaması için sevimli, akıcı CSS animasyonlu özel sahneler.
 */

export function getFactorySceneSvg(stageKey) {
  switch (stageKey) {
    case 'factory':
      return `
        <svg class="factory-svg" viewBox="0 0 680 230" role="img" aria-label="Hatçe Bacı Canlı Mantı Fabrikası: Hamur açan teyzeler, paketleme elemanları ve sevkiyat aracı">
          <defs>
            <linearGradient id="bgPan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFF7EA"/>
              <stop offset="100%" stop-color="#F5E5CE"/>
            </linearGradient>
          </defs>
          <rect width="680" height="230" fill="url(#bgPan)"/>

          <!-- Zone dividers & warm top labels -->
          <rect x="12" y="10" width="212" height="24" rx="12" fill="#C4452B"/>
          <text x="118" y="26" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFDF9">1. MANTI YAPAN TEYZELER</text>

          <rect x="236" y="10" width="204" height="24" rx="12" fill="#2F6F9E"/>
          <text x="338" y="26" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFDF9">2. PAKETLEME BANDI</text>

          <rect x="452" y="10" width="216" height="24" rx="12" fill="#357A57"/>
          <text x="560" y="26" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFDF9">3. SEVKİYAT &amp; TAŞIMA</text>

          <line x1="230" y1="42" x2="230" y2="205" stroke="#DECBB4" stroke-width="2" stroke-dasharray="5 5"/>
          <line x1="446" y1="42" x2="446" y2="205" stroke="#DECBB4" stroke-width="2" stroke-dasharray="5 5"/>

          <!-- ========== ZONE 1: TEYZELER MAKING MANTI ========== -->
          <g transform="translate(80, 108)"><g class="anim-flour-puff">
            <circle cx="0" cy="0" r="7" fill="#FFFFFF" opacity="0.88"/>
            <circle cx="9" cy="-4" r="5" fill="#FFFFFF" opacity="0.78"/>
          </g></g>
          <!-- Teyze 1 (Oklava) -->
          <g transform="translate(24, 48)"><g class="anim-bob">
            <path d="M16 32 C12 4, 68 4, 64 32 L70 58 L10 58 Z" fill="#C4452B"/>
            <circle cx="28" cy="18" r="2.6" fill="#FDF3DF"/><circle cx="48" cy="16" r="2.6" fill="#F9D56E"/>
            <path d="M12 60 C12 50, 68 50, 68 60 L72 98 L8 98 Z" fill="#FFFDF9" stroke="#D8C2AA" stroke-width="1.8"/>
            <rect x="22" y="64" width="36" height="34" rx="5" fill="#FCEEE6" stroke="#C4452B" stroke-width="1.5"/>
            <circle cx="40" cy="36" r="18" fill="#FBD5B8" stroke="#D9A786" stroke-width="1.8"/>
            <circle cx="34" cy="34" r="2" fill="#2D1E17"/><circle cx="46" cy="34" r="2" fill="#2D1E17"/>
            <path d="M34 42 Q40 47 46 42" fill="none" stroke="#2D1E17" stroke-width="2" stroke-linecap="round"/>
            <g class="anim-roll-oklava">
              <rect x="-4" y="84" width="88" height="8" rx="4" fill="#B57B45" stroke="#8C592B" stroke-width="1.4"/>
              <circle cx="18" cy="88" r="6.5" fill="#FBD5B8" stroke="#D9A786" stroke-width="1.6"/>
              <circle cx="62" cy="88" r="6.5" fill="#FBD5B8" stroke="#D9A786" stroke-width="1.6"/>
            </g>
          </g></g>
          <!-- Teyze 2 (Mantı büküyor) -->
          <g transform="translate(132, 48)"><g class="anim-bob-alt">
            <path d="M16 32 C12 4, 68 4, 64 32 L70 58 L10 58 Z" fill="#357A57"/>
            <circle cx="28" cy="18" r="2.6" fill="#FDF3DF"/><circle cx="48" cy="16" r="2.6" fill="#F9D56E"/>
            <path d="M12 60 C12 50, 68 50, 68 60 L72 98 L8 98 Z" fill="#FFFDF9" stroke="#D8C2AA" stroke-width="1.8"/>
            <rect x="22" y="64" width="36" height="34" rx="5" fill="#E5F3EC" stroke="#357A57" stroke-width="1.5"/>
            <circle cx="40" cy="36" r="18" fill="#FBD5B8" stroke="#D9A786" stroke-width="1.8"/>
            <circle cx="34" cy="34" r="2" fill="#2D1E17"/><circle cx="46" cy="34" r="2" fill="#2D1E17"/>
            <path d="M34 42 Q40 47 46 42" fill="none" stroke="#2D1E17" stroke-width="2" stroke-linecap="round"/>
            <g class="anim-pinch">
              <circle cx="26" cy="82" r="6.5" fill="#FBD5B8" stroke="#D9A786" stroke-width="1.6"/>
              <circle cx="54" cy="82" r="6.5" fill="#FBD5B8" stroke="#D9A786" stroke-width="1.6"/>
              <polygon points="40,73 48,81 40,87 32,81" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/>
            </g>
          </g></g>
          <!-- Workbench + Dough -->
          <rect x="14" y="144" width="206" height="12" rx="5" fill="#C48F5A" stroke="#9B6A3B" stroke-width="1.6"/>
          <ellipse cx="64" cy="144" rx="40" ry="6" fill="#F9EBC8" stroke="#D9BE89" stroke-width="1.6"/>

          <!-- ========== ZONE 2: PACKING WORKERS & CONVEYOR ========== -->
          <g transform="translate(246, 52)"><g class="anim-bob">
            <path d="M18 28 C15 10, 65 10, 62 28 Z" fill="#FFFFFF" stroke="#B7CADE" stroke-width="1.8"/>
            <path d="M12 58 C12 48, 68 48, 68 58 L72 96 L8 96 Z" fill="#FFFFFF" stroke="#CBD8E3" stroke-width="1.8"/>
            <rect x="22" y="62" width="36" height="34" rx="5" fill="#2F6F9E"/>
            <circle cx="40" cy="36" r="16" fill="#FBD5B8" stroke="#D9A786" stroke-width="1.8"/>
            <circle cx="34" cy="34" r="2" fill="#2D1E17"/><circle cx="46" cy="34" r="2" fill="#2D1E17"/>
            <path d="M35 41 Q40 46 45 41" fill="none" stroke="#2D1E17" stroke-width="1.8" stroke-linecap="round"/>
          </g></g>
          <!-- Packing Worker 2 (Stamper) -->
          <g transform="translate(348, 52)"><g class="anim-bob-alt">
            <path d="M18 28 C15 10, 65 10, 62 28 Z" fill="#FFFFFF" stroke="#B7CADE" stroke-width="1.8"/>
            <path d="M12 58 C12 48, 68 48, 68 58 L72 96 L8 96 Z" fill="#FFFFFF" stroke="#CBD8E3" stroke-width="1.8"/>
            <rect x="22" y="62" width="36" height="34" rx="5" fill="#357A57"/>
            <circle cx="40" cy="36" r="16" fill="#FBD5B8" stroke="#D9A786" stroke-width="1.8"/>
            <circle cx="34" cy="34" r="2" fill="#2D1E17"/><circle cx="46" cy="34" r="2" fill="#2D1E17"/>
            <path d="M35 41 Q40 46 45 41" fill="none" stroke="#2D1E17" stroke-width="1.8" stroke-linecap="round"/>
            <g class="anim-stamp">
              <circle cx="56" cy="80" r="6" fill="#FBD5B8" stroke="#D9A786" stroke-width="1.6"/>
              <rect x="51" y="84" width="10" height="8" rx="2" fill="#C4452B"/>
            </g>
          </g></g>
          <!-- Scale in Zone 2 -->
          <g transform="translate(314, 108)">
            <path d="M2 10 L36 10 L31 18 L7 18 Z" fill="#D68A27"/>
            <polygon points="19,1 27,9 19,13 11,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.4"/>
            <rect x="6" y="18" width="26" height="20" rx="5" fill="#C4452B"/>
            <circle cx="19" cy="28" r="7" fill="#FFFDF9"/>
            <line class="anim-scale-needle" x1="19" y1="28" x2="24" y2="24" stroke="#C4452B" stroke-width="1.8" stroke-linecap="round" style="transform-origin: 19px 28px;"/>
          </g>

          <!-- Continuous Conveyor Belt from Zone 1 through Zone 2 -->
          <rect x="18" y="168" width="420" height="24" rx="12" fill="#4A382E"/>
          <rect x="24" y="172" width="408" height="16" rx="8" fill="#634B3E"/>
          <g class="anim-spin" style="transform-origin: 42px 180px;"><circle cx="42" cy="180" r="6.5" fill="#E8DDD0"/><line x1="42" y1="174" x2="42" y2="186" stroke="#4A382E" stroke-width="1.8"/></g>
          <g class="anim-spin" style="transform-origin: 136px 180px;"><circle cx="136" cy="180" r="6.5" fill="#E8DDD0"/><line x1="136" y1="174" x2="136" y2="186" stroke="#4A382E" stroke-width="1.8"/></g>
          <g class="anim-spin" style="transform-origin: 230px 180px;"><circle cx="230" cy="180" r="6.5" fill="#E8DDD0"/><line x1="230" y1="174" x2="230" y2="186" stroke="#4A382E" stroke-width="1.8"/></g>
          <g class="anim-spin" style="transform-origin: 324px 180px;"><circle cx="324" cy="180" r="6.5" fill="#E8DDD0"/><line x1="324" y1="174" x2="324" y2="186" stroke="#4A382E" stroke-width="1.8"/></g>
          <g class="anim-spin" style="transform-origin: 416px 180px;"><circle cx="416" cy="180" r="6.5" fill="#E8DDD0"/><line x1="416" y1="174" x2="416" y2="186" stroke="#4A382E" stroke-width="1.8"/></g>

          <!-- Raw mantıs sliding on left half of belt -->
          <clipPath id="panMantiClip"><rect x="24" y="150" width="212" height="22"/></clipPath>
          <g clip-path="url(#panMantiClip)">
            <g class="anim-belt-slide">
              <g transform="translate(26, 155)"><polygon points="9,0 18,8 9,14 0,8" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.5"/></g>
              <g transform="translate(66, 155)"><polygon points="9,0 18,8 9,14 0,8" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.5"/></g>
              <g transform="translate(106, 155)"><polygon points="9,0 18,8 9,14 0,8" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.5"/></g>
              <g transform="translate(146, 155)"><polygon points="9,0 18,8 9,14 0,8" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.5"/></g>
              <g transform="translate(186, 155)"><polygon points="9,0 18,8 9,14 0,8" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.5"/></g>
              <g transform="translate(226, 155)"><polygon points="9,0 18,8 9,14 0,8" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.5"/></g>
            </g>
          </g>

          <!-- Sealed 1kg boxes sliding on right half of belt -->
          <clipPath id="panBoxClip"><rect x="240" y="140" width="194" height="30"/></clipPath>
          <g clip-path="url(#panBoxClip)">
            <g class="anim-belt-boxes">
              <g transform="translate(245, 144)">
                <rect width="38" height="24" rx="4" fill="#E8C396" stroke="#A87C4F" stroke-width="1.8"/>
                <rect x="13" width="12" height="24" fill="#C4452B"/>
                <text x="19" y="15" text-anchor="middle" font-size="6.5" font-weight="800" fill="#FFFDF9">1KG</text>
              </g>
              <g transform="translate(360, 144)">
                <rect width="38" height="24" rx="4" fill="#E8C396" stroke="#A87C4F" stroke-width="1.8"/>
                <rect x="13" width="12" height="24" fill="#357A57"/>
                <text x="19" y="15" text-anchor="middle" font-size="6.5" font-weight="800" fill="#FFFDF9">1KG</text>
              </g>
            </g>
          </g>

          <!-- ========== ZONE 3: SEVKİYAT & TAŞIMA VAN ========== -->
          <rect x="454" y="170" width="218" height="26" rx="5" fill="#4A413D"/>
          <clipPath id="panRoadClip"><rect x="454" y="170" width="218" height="26"/></clipPath>
          <g clip-path="url(#panRoadClip)">
            <g class="anim-road-dashes">
              <rect x="464" y="181" width="32" height="4" rx="2" fill="#F7D98B"/>
              <rect x="524" y="181" width="32" height="4" rx="2" fill="#F7D98B"/>
              <rect x="584" y="181" width="32" height="4" rx="2" fill="#F7D98B"/>
              <rect x="644" y="181" width="32" height="4" rx="2" fill="#F7D98B"/>
              <rect x="704" y="181" width="32" height="4" rx="2" fill="#F7D98B"/>
            </g>
          </g>

          <!-- Mini Delivery Van in Zone 3 -->
          <g transform="translate(476, 94)"><g class="anim-van-mini">
            <!-- Mantı Roof Sign -->
            <g transform="translate(36, -15)">
              <rect x="4" y="12" width="44" height="6" rx="3" fill="#D68A27"/>
              <polygon points="26,-4 44,10 26,15 8,10" fill="#F9EBC8" stroke="#C59C62" stroke-width="2"/>
            </g>
            <rect x="4" y="4" width="114" height="68" rx="11" fill="#FFFDF9" stroke="#C4452B" stroke-width="3"/>
            <rect x="6" y="40" width="110" height="19" fill="#C4452B"/>
            <text x="61" y="22" text-anchor="middle" font-size="10.5" font-weight="900" fill="#C4452B">HATÇE BACI</text>
            <text x="61" y="34" text-anchor="middle" font-size="7.5" font-weight="800" fill="#357A57">SEVKİYAT ARACI</text>
            <text x="61" y="53" text-anchor="middle" font-size="8" font-weight="800" fill="#FFFDF9">SİTENİZE YOLDA!</text>
            <!-- Cabin -->
            <path d="M116 18 L158 18 C166 18, 173 28, 176 42 L178 68 C178 72, 174 72, 168 72 L116 72 Z" fill="#C4452B"/>
            <path d="M122 25 L154 25 C160 25, 165 32, 167 43 L122 43 Z" fill="#DFF1FB"/>
            <circle cx="139" cy="35" r="7.5" fill="#FBD5B8"/>
            <path d="M132 30 C134 25, 145 25, 147 30 Z" fill="#357A57"/>
            <rect x="169" y="50" width="8" height="8" rx="2" fill="#F9D56E"/>
            <!-- Spinning Wheels -->
            <g class="anim-spin" style="transform-origin: 40px 74px;">
              <circle cx="40" cy="74" r="14" fill="#2D1E17"/><circle cx="40" cy="74" r="6" fill="#E8DDD0"/>
              <line x1="40" y1="68" x2="40" y2="80" stroke="#2D1E17" stroke-width="2"/><line x1="34" y1="74" x2="46" y2="74" stroke="#2D1E17" stroke-width="2"/>
            </g>
            <g class="anim-spin" style="transform-origin: 146px 74px;">
              <circle cx="146" cy="74" r="14" fill="#2D1E17"/><circle cx="146" cy="74" r="6" fill="#E8DDD0"/>
              <line x1="146" y1="68" x2="146" y2="80" stroke="#2D1E17" stroke-width="2"/><line x1="140" y1="74" x2="152" y2="74" stroke="#2D1E17" stroke-width="2"/>
            </g>
          </g></g>

          <text x="340" y="218" text-anchor="middle" font-size="11" font-weight="700" fill="#685247">El açması taze pişmemiş mantı atölyemizden yürüyen bantla paketlenip sitenize sevk ediliyor!</text>
        </svg>
      `;

    case 'alindi':
      return `
        <svg class="factory-svg" viewBox="0 0 680 230" role="img" aria-label="Hatçe Bacı siparişi deftere yazıyor">
          <defs>
            <linearGradient id="bgWall1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFF7EB"/>
              <stop offset="100%" stop-color="#F7E7D2"/>
            </linearGradient>
          </defs>
          <rect width="680" height="230" fill="url(#bgWall1)"/>
          <!-- Cozy window -->
          <rect x="46" y="24" width="110" height="88" rx="14" fill="#DFF1FB" stroke="#D1B292" stroke-width="5"/>
          <line x1="101" y1="24" x2="101" y2="112" stroke="#D1B292" stroke-width="4"/>
          <line x1="46" y1="68" x2="156" y2="68" stroke="#D1B292" stroke-width="4"/>
          <circle cx="80" cy="48" r="10" fill="#F9D56E"/>
          <!-- Shelf with flour jars -->
          <rect x="490" y="54" width="146" height="9" rx="4" fill="#B58457"/>
          <rect x="506" y="22" width="28" height="32" rx="6" fill="#FFFDF9" stroke="#C9A886" stroke-width="2.5"/>
          <rect x="509" y="17" width="22" height="7" rx="3" fill="#C4452B"/>
          <text x="520" y="42" text-anchor="middle" font-size="9" font-weight="800" fill="#685247">UN</text>
          <rect x="546" y="26" width="26" height="28" rx="6" fill="#FFFDF9" stroke="#C9A886" stroke-width="2.5"/>
          <rect x="549" y="21" width="20" height="6" rx="3" fill="#357A57"/>
          <rect x="584" y="20" width="34" height="34" rx="7" fill="#FDF3DF" stroke="#C9A886" stroke-width="2.5"/>
          <rect x="588" y="15" width="26" height="7" rx="3" fill="#D68A27"/>
          <!-- Chalkboard -->
          <rect x="500" y="82" width="128" height="58" rx="8" fill="#2F3B33" stroke="#B58457" stroke-width="5"/>
          <text x="564" y="106" text-anchor="middle" font-size="11" font-weight="700" fill="#FDF3DF">TAZE SİPARİŞ!</text>
          <text x="564" y="124" text-anchor="middle" font-size="10" font-weight="600" fill="#9EE0B9">Sıraya Alındı ✓</text>

          <!-- Flour Sack on left -->
          <g transform="translate(88, 125)">
            <path d="M12 22 C4 35, 2 76, 14 88 L74 88 C86 76, 84 35, 76 22 Z" fill="#F2E4CE" stroke="#C7AC8C" stroke-width="3"/>
            <path d="M24 14 L64 14 L58 26 L30 26 Z" fill="#E6D2B5" stroke="#C7AC8C" stroke-width="2.5"/>
            <line x1="25" y1="24" x2="63" y2="24" stroke="#C4452B" stroke-width="4" stroke-linecap="round"/>
            <text x="44" y="62" text-anchor="middle" font-size="14" font-weight="800" fill="#8E6C4E">UN</text>
          </g>

          <!-- Hatce Baci Character -->
          <g transform="translate(275, 42)"><g class="anim-bob">
            <!-- Headscarf back -->
            <path d="M22 44 C18 8, 92 8, 88 44 L96 76 L14 76 Z" fill="#C4452B"/>
            <!-- Headscarf floral dots -->
            <circle cx="34" cy="28" r="3" fill="#FDF3DF"/>
            <circle cx="55" cy="20" r="3.2" fill="#F9D56E"/>
            <circle cx="76" cy="29" r="3" fill="#FDF3DF"/>
            <!-- Body & apron -->
            <path d="M16 78 C16 64, 94 64, 94 78 L100 132 L10 132 Z" fill="#FFFDF9" stroke="#D8C2AA" stroke-width="2.5"/>
            <path d="M30 82 L80 82 L84 132 L26 132 Z" fill="#F8ECE0" stroke="#C4452B" stroke-width="2"/>
            <!-- Face -->
            <circle cx="55" cy="48" r="24" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
            <!-- Hair bangs -->
            <path d="M32 42 C36 27, 74 27, 78 42 C68 34, 42 34, 32 42 Z" fill="#E6E1DC"/>
            <!-- Rosy cheeks & smile -->
            <circle cx="43" cy="53" r="4" fill="#F29B8E" opacity="0.65"/>
            <circle cx="67" cy="53" r="4" fill="#F29B8E" opacity="0.65"/>
            <circle cx="46" cy="46" r="2.5" fill="#2D1E17"/>
            <circle cx="64" cy="46" r="2.5" fill="#2D1E17"/>
            <path d="M47 56 Q55 63 63 56" fill="none" stroke="#2D1E17" stroke-width="2.3" stroke-linecap="round"/>
            <!-- Glasses -->
            <circle cx="46" cy="46" r="6" fill="none" stroke="#8A644A" stroke-width="1.5"/>
            <circle cx="64" cy="46" r="6" fill="none" stroke="#8A644A" stroke-width="1.5"/>
            <line x1="52" y1="46" x2="58" y2="46" stroke="#8A644A" stroke-width="1.5"/>
            <!-- Animated writing hand -->
            <g class="anim-write">
              <circle cx="76" cy="106" r="8" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
              <line x1="76" y1="106" x2="94" y2="92" stroke="#D68A27" stroke-width="4" stroke-linecap="round"/>
              <polygon points="73,108 77,104 71,111" fill="#2D1E17"/>
            </g>
          </g></g>

          <!-- Counter & Order Book -->
          <rect x="175" y="160" width="330" height="18" rx="6" fill="#B58457"/>
          <rect x="190" y="178" width="300" height="52" fill="#CFA174"/>
          <!-- Notepad -->
          <rect x="330" y="146" width="66" height="18" rx="4" fill="#FFFDF9" stroke="#C9A886" stroke-width="2"/>
          <line x1="340" y1="152" x2="384" y2="152" stroke="#C4452B" stroke-width="2"/>
          <line x1="340" y1="158" x2="374" y2="158" stroke="#8E766A" stroke-width="2"/>

          <!-- Ringing Service Bell -->
          <g transform="translate(226, 136)"><g class="anim-bell">
            <path d="M8 22 C8 8, 36 8, 36 22 Z" fill="#F4C24D" stroke="#B7831B" stroke-width="2"/>
            <rect x="4" y="21" width="36" height="5" rx="2.5" fill="#8A5A1A"/>
            <circle cx="22" cy="8" r="3" fill="#B7831B"/>
            <path d="M2 8 Q-4 12 0 18" fill="none" stroke="#C4452B" stroke-width="2" stroke-linecap="round"/>
            <path d="M42 8 Q48 12 44 18" fill="none" stroke="#C4452B" stroke-width="2" stroke-linecap="round"/>
          </g></g>

          <!-- Floating hearts -->
          <g transform="translate(415, 72)"><g class="anim-float-up">
            <path d="M12 20 C12 20 2 13 2 7 C2 3.5 5 1 8 1 C10 1 11.5 2.2 12 3.5 C12.5 2.2 14 1 16 1 C19 1 22 3.5 22 7 C22 13 12 20 12 20 Z" fill="#C4452B" opacity="0.88"/>
          </g></g>
          <g transform="translate(228, 66)"><g class="anim-float-up-delay">
            <path d="M9 15 C9 15 1.5 10 1.5 5.5 C1.5 2.8 3.8 1 6 1 C7.5 1 8.6 1.8 9 2.8 C9.4 1.8 10.5 1 12 1 C14.2 1 16.5 2.8 16.5 5.5 C16.5 10 9 15 9 15 Z" fill="#D68A27" opacity="0.85"/>
          </g></g>
        </svg>
      `;

    case 'hazirlaniyor':
      return `
        <svg class="factory-svg" viewBox="0 0 680 230" role="img" aria-label="Animasyonlu mantı yapan teyzeler hamur açıyor ve mantı büküyor">
          <defs>
            <linearGradient id="bgWall2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFF6E8"/>
              <stop offset="100%" stop-color="#F6E4CB"/>
            </linearGradient>
          </defs>
          <rect width="680" height="230" fill="url(#bgWall2)"/>

          <!-- Hanging workshop banner -->
          <rect x="208" y="10" width="264" height="28" rx="14" fill="#C4452B"/>
          <text x="340" y="28" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFDF9" letter-spacing="0.04em">HATÇE BACI MANTI ATÖLYESİ</text>

          <!-- Floating flour dust clouds -->
          <g transform="translate(175, 118)"><g class="anim-flour-puff">
            <circle cx="0" cy="0" r="8" fill="#FFFFFF" opacity="0.85"/>
            <circle cx="10" cy="-4" r="6" fill="#FFFFFF" opacity="0.75"/>
            <circle cx="-9" cy="-3" r="5" fill="#FFFFFF" opacity="0.7"/>
          </g></g>
          <g transform="translate(455, 112)"><g class="anim-flour-puff-delay">
            <circle cx="0" cy="0" r="7" fill="#FFFFFF" opacity="0.8"/>
            <circle cx="9" cy="-3" r="5" fill="#FFFFFF" opacity="0.7"/>
          </g></g>

          <!-- TEYZE 1 (Left): Rolling dough with oklava -->
          <g transform="translate(120, 44)"><g class="anim-bob">
            <!-- Floral headscarf (terracotta) -->
            <path d="M20 40 C16 6, 86 6, 82 40 L90 70 L12 70 Z" fill="#C4452B"/>
            <circle cx="34" cy="24" r="3" fill="#FDF3DF"/>
            <circle cx="52" cy="18" r="3" fill="#F9D56E"/>
            <circle cx="70" cy="25" r="3" fill="#FDF3DF"/>
            <!-- Body & apron -->
            <path d="M14 72 C14 58, 88 58, 88 72 L94 118 L8 118 Z" fill="#FFFDF9" stroke="#D8C2AA" stroke-width="2"/>
            <rect x="28" y="76" width="46" height="42" rx="6" fill="#FCEEE6" stroke="#C4452B" stroke-width="1.8"/>
            <!-- Face -->
            <circle cx="51" cy="44" r="22" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
            <path d="M30 38 C34 24, 68 24, 72 38 C63 31, 39 31, 30 38 Z" fill="#E6E1DC"/>
            <circle cx="40" cy="48" r="3.6" fill="#F29B8E" opacity="0.65"/>
            <circle cx="62" cy="48" r="3.6" fill="#F29B8E" opacity="0.65"/>
            <circle cx="43" cy="42" r="2.3" fill="#2D1E17"/>
            <circle cx="59" cy="42" r="2.3" fill="#2D1E17"/>
            <path d="M44 51 Q51 58 58 51" fill="none" stroke="#2D1E17" stroke-width="2.2" stroke-linecap="round"/>
            <!-- Rolling pin (oklava) + hands -->
            <g class="anim-roll-oklava">
              <rect x="-12" y="102" width="126" height="9" rx="4.5" fill="#B57B45" stroke="#8C592B" stroke-width="1.5"/>
              <circle cx="24" cy="106" r="8" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
              <circle cx="78" cy="106" r="8" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
            </g>
          </g></g>

          <!-- TEYZE 2 (Right): Pinching tiny mantı dumplings -->
          <g transform="translate(418, 44)"><g class="anim-bob-alt">
            <!-- Floral headscarf (sage green) -->
            <path d="M20 40 C16 6, 86 6, 82 40 L90 70 L12 70 Z" fill="#357A57"/>
            <circle cx="34" cy="24" r="3" fill="#FDF3DF"/>
            <circle cx="52" cy="18" r="3" fill="#F9D56E"/>
            <circle cx="70" cy="25" r="3" fill="#FDF3DF"/>
            <!-- Body & apron -->
            <path d="M14 72 C14 58, 88 58, 88 72 L94 118 L8 118 Z" fill="#FFFDF9" stroke="#D8C2AA" stroke-width="2"/>
            <rect x="28" y="76" width="46" height="42" rx="6" fill="#E5F3EC" stroke="#357A57" stroke-width="1.8"/>
            <!-- Face -->
            <circle cx="51" cy="44" r="22" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
            <path d="M30 38 C34 24, 68 24, 72 38 C63 31, 39 31, 30 38 Z" fill="#D4CFC9"/>
            <circle cx="40" cy="48" r="3.6" fill="#F29B8E" opacity="0.65"/>
            <circle cx="62" cy="48" r="3.6" fill="#F29B8E" opacity="0.65"/>
            <circle cx="43" cy="42" r="2.3" fill="#2D1E17"/>
            <circle cx="59" cy="42" r="2.3" fill="#2D1E17"/>
            <path d="M44 51 Q51 58 58 51" fill="none" stroke="#2D1E17" stroke-width="2.2" stroke-linecap="round"/>
            <!-- Pinching hands -->
            <g class="anim-pinch">
              <circle cx="34" cy="100" r="7.5" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
              <circle cx="68" cy="100" r="7.5" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
              <!-- Little manti being pinched -->
              <polygon points="51,90 60,99 51,106 42,99" fill="#F6E3BC" stroke="#C59C62" stroke-width="1.8"/>
            </g>
          </g></g>

          <!-- Wooden Workbench -->
          <rect x="40" y="154" width="600" height="16" rx="6" fill="#C48F5A" stroke="#9B6A3B" stroke-width="2"/>
          <!-- Rolled dough sheet under Teyze 1 -->
          <ellipse cx="171" cy="155" rx="64" ry="8" fill="#F9EBC8" stroke="#D9BE89" stroke-width="2"/>

          <!-- Moving Mantı Workshop Belt -->
          <rect x="64" y="178" width="552" height="28" rx="14" fill="#4A382E"/>
          <rect x="72" y="182" width="536" height="20" rx="10" fill="#634B3E"/>
          <!-- Belt Rollers -->
          <g class="anim-spin" style="transform-origin: 96px 192px;">
            <circle cx="96" cy="192" r="8" fill="#E8DDD0"/><line x1="96" y1="184" x2="96" y2="200" stroke="#4A382E" stroke-width="2"/>
          </g>
          <g class="anim-spin" style="transform-origin: 218px 192px;">
            <circle cx="218" cy="192" r="8" fill="#E8DDD0"/><line x1="218" y1="184" x2="218" y2="200" stroke="#4A382E" stroke-width="2"/>
          </g>
          <g class="anim-spin" style="transform-origin: 340px 192px;">
            <circle cx="340" cy="192" r="8" fill="#E8DDD0"/><line x1="340" y1="184" x2="340" y2="200" stroke="#4A382E" stroke-width="2"/>
          </g>
          <g class="anim-spin" style="transform-origin: 462px 192px;">
            <circle cx="462" cy="192" r="8" fill="#E8DDD0"/><line x1="462" y1="184" x2="462" y2="200" stroke="#4A382E" stroke-width="2"/>
          </g>
          <g class="anim-spin" style="transform-origin: 584px 192px;">
            <circle cx="584" cy="192" r="8" fill="#E8DDD0"/><line x1="584" y1="184" x2="584" y2="200" stroke="#4A382E" stroke-width="2"/>
          </g>

          <!-- Sliding raw mantı dumplings along conveyor -->
          <clipPath id="beltClip1"><rect x="76" y="156" width="528" height="30"/></clipPath>
          <g clip-path="url(#beltClip1)">
            <g class="anim-belt-slide">
              <g transform="translate(80, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(120, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(160, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(200, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(240, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(280, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(320, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(360, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(400, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(440, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(480, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(520, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(560, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
              <g transform="translate(600, 165)"><polygon points="10,0 20,9 10,16 0,9" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.6"/></g>
            </g>
          </g>
          <text x="340" y="220" text-anchor="middle" font-size="11" font-weight="700" fill="#755D52">Teyzelerimiz hamuru incecik açıp mantıları tek tek büküyor...</text>
        </svg>
      `;

    case 'paketlendi':
      return `
        <svg class="factory-svg" viewBox="0 0 680 230" role="img" aria-label="Paketleme elemanları mantıları tartıp özenle paketliyor">
          <defs>
            <linearGradient id="bgWall3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#F2F8FC"/>
              <stop offset="100%" stop-color="#E7F0F7"/>
            </linearGradient>
          </defs>
          <rect width="680" height="230" fill="url(#bgWall3)"/>

          <!-- Packing Station Sign -->
          <rect x="218" y="10" width="244" height="28" rx="14" fill="#2F6F9E"/>
          <text x="340" y="28" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFDF9" letter-spacing="0.04em">HİJYENİK PAKETLEME BANDI</text>

          <!-- WORKER 1 (Left): Weighing raw mantı on scale -->
          <g transform="translate(112, 46)"><g class="anim-bob">
            <!-- Hairnet / chef cap -->
            <path d="M24 34 C20 12, 82 12, 78 34 Z" fill="#FFFFFF" stroke="#B7CADE" stroke-width="2"/>
            <!-- Body & blue apron -->
            <path d="M16 70 C16 58, 86 58, 86 70 L90 116 L12 116 Z" fill="#FFFFFF" stroke="#CBD8E3" stroke-width="2"/>
            <rect x="28" y="74" width="46" height="42" rx="6" fill="#2F6F9E"/>
            <text x="51" y="98" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFDF9">TARTI</text>
            <!-- Face -->
            <circle cx="51" cy="44" r="20" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
            <circle cx="44" cy="42" r="2.2" fill="#2D1E17"/>
            <circle cx="58" cy="42" r="2.2" fill="#2D1E17"/>
            <circle cx="39" cy="47" r="3" fill="#F29B8E" opacity="0.6"/>
            <circle cx="63" cy="47" r="3" fill="#F29B8E" opacity="0.6"/>
            <path d="M45 50 Q51 56 57 50" fill="none" stroke="#2D1E17" stroke-width="2.1" stroke-linecap="round"/>
          </g></g>

          <!-- Vintage Kitchen Scale -->
          <g transform="translate(210, 108)">
            <path d="M4 12 L52 12 L46 22 L10 22 Z" fill="#D68A27"/>
            <!-- Mound of raw manti on scale -->
            <polygon points="18,4 26,11 18,14 10,11" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.4"/>
            <polygon points="34,3 42,11 34,14 26,11" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.4"/>
            <polygon points="26,-2 34,6 26,10 18,6" fill="#F9EBC8" stroke="#C59C62" stroke-width="1.4"/>
            <rect x="24" y="22" width="8" height="10" fill="#B58457"/>
            <rect x="8" y="30" width="40" height="24" rx="6" fill="#C4452B"/>
            <circle cx="28" cy="42" r="9" fill="#FFFDF9"/>
            <line class="anim-scale-needle" x1="28" y1="42" x2="34" y2="37" stroke="#C4452B" stroke-width="2" stroke-linecap="round" style="transform-origin: 28px 42px;"/>
          </g>

          <!-- WORKER 2 (Right): Sealing & Stamping Mantı Boxes -->
          <g transform="translate(362, 46)"><g class="anim-bob-alt">
            <path d="M24 34 C20 12, 82 12, 78 34 Z" fill="#FFFFFF" stroke="#B7CADE" stroke-width="2"/>
            <path d="M16 70 C16 58, 86 58, 86 70 L90 116 L12 116 Z" fill="#FFFFFF" stroke="#CBD8E3" stroke-width="2"/>
            <rect x="28" y="74" width="46" height="42" rx="6" fill="#357A57"/>
            <text x="51" y="98" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFDF9">PAKET</text>
            <circle cx="51" cy="44" r="20" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
            <circle cx="44" cy="42" r="2.2" fill="#2D1E17"/>
            <circle cx="58" cy="42" r="2.2" fill="#2D1E17"/>
            <circle cx="39" cy="47" r="3" fill="#F29B8E" opacity="0.6"/>
            <circle cx="63" cy="47" r="3" fill="#F29B8E" opacity="0.6"/>
            <path d="M45 50 Q51 56 57 50" fill="none" stroke="#2D1E17" stroke-width="2.1" stroke-linecap="round"/>
            <!-- Animated Stamp Arm -->
            <g class="anim-stamp">
              <circle cx="72" cy="94" r="7.5" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
              <rect x="66" y="98" width="12" height="10" rx="2" fill="#C4452B"/>
              <rect x="63" y="107" width="18" height="4" rx="1.5" fill="#2D1E17"/>
            </g>
          </g></g>

          <!-- Stacked Ready Boxes on far right -->
          <g transform="translate(534, 96)">
            <rect x="0" y="32" width="54" height="32" rx="5" fill="#E3BC8B" stroke="#A87C4F" stroke-width="2"/>
            <rect x="18" y="32" width="18" height="32" fill="#C4452B" opacity="0.85"/>
            <rect x="6" y="0" width="54" height="32" rx="5" fill="#E9C79C" stroke="#A87C4F" stroke-width="2"/>
            <rect x="24" y="0" width="18" height="32" fill="#357A57" opacity="0.85"/>
            <text x="33" y="20" text-anchor="middle" font-size="8" font-weight="800" fill="#FFFDF9">1 KG</text>
          </g>

          <!-- Conveyor Belt with gliding kraft boxes -->
          <rect x="52" y="162" width="576" height="30" rx="15" fill="#3C4A54"/>
          <rect x="60" y="167" width="560" height="20" rx="10" fill="#526470"/>
          <g class="anim-spin" style="transform-origin: 86px 177px;"><circle cx="86" cy="177" r="7.5" fill="#DCE6EE"/><line x1="86" y1="170" x2="86" y2="184" stroke="#3C4A54" stroke-width="2"/></g>
          <g class="anim-spin" style="transform-origin: 212px 177px;"><circle cx="212" cy="177" r="7.5" fill="#DCE6EE"/><line x1="212" y1="170" x2="212" y2="184" stroke="#3C4A54" stroke-width="2"/></g>
          <g class="anim-spin" style="transform-origin: 340px 177px;"><circle cx="340" cy="177" r="7.5" fill="#DCE6EE"/><line x1="340" y1="170" x2="340" y2="184" stroke="#3C4A54" stroke-width="2"/></g>
          <g class="anim-spin" style="transform-origin: 468px 177px;"><circle cx="468" cy="177" r="7.5" fill="#DCE6EE"/><line x1="468" y1="170" x2="468" y2="184" stroke="#3C4A54" stroke-width="2"/></g>
          <g class="anim-spin" style="transform-origin: 594px 177px;"><circle cx="594" cy="177" r="7.5" fill="#DCE6EE"/><line x1="594" y1="170" x2="594" y2="184" stroke="#3C4A54" stroke-width="2"/></g>

          <clipPath id="beltClip2"><rect x="64" y="128" width="460" height="36"/></clipPath>
          <g clip-path="url(#beltClip2)">
            <g class="anim-belt-boxes">
              <g transform="translate(70, 134)">
                <rect width="46" height="28" rx="4" fill="#E8C396" stroke="#A87C4F" stroke-width="2"/>
                <rect x="16" width="14" height="28" fill="#C4452B"/>
                <text x="23" y="17" text-anchor="middle" font-size="7" font-weight="800" fill="#FFFDF9">TAZE</text>
              </g>
              <g transform="translate(185, 134)">
                <rect width="46" height="28" rx="4" fill="#E8C396" stroke="#A87C4F" stroke-width="2"/>
                <rect x="16" width="14" height="28" fill="#357A57"/>
                <text x="23" y="17" text-anchor="middle" font-size="7" font-weight="800" fill="#FFFDF9">TAZE</text>
              </g>
              <g transform="translate(300, 134)">
                <rect width="46" height="28" rx="4" fill="#E8C396" stroke="#A87C4F" stroke-width="2"/>
                <rect x="16" width="14" height="28" fill="#C4452B"/>
                <text x="23" y="17" text-anchor="middle" font-size="7" font-weight="800" fill="#FFFDF9">TAZE</text>
              </g>
              <g transform="translate(415, 134)">
                <rect width="46" height="28" rx="4" fill="#E8C396" stroke="#A87C4F" stroke-width="2"/>
                <rect x="16" width="14" height="28" fill="#D68A27"/>
                <text x="23" y="17" text-anchor="middle" font-size="7" font-weight="800" fill="#FFFDF9">TAZE</text>
              </g>
            </g>
          </g>
          <text x="340" y="216" text-anchor="middle" font-size="11" font-weight="700" fill="#465D70">Mantılarınız kiloluk paketlere tartılıp hijyenle mühürleniyor...</text>
        </svg>
      `;

    case 'yolda':
      return `
        <svg class="factory-svg" viewBox="0 0 680 230" role="img" aria-label="Hatçe Bacı sevkiyat aracı sitenize doğru yolda">
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#DDF0FB"/>
              <stop offset="100%" stop-color="#FBF3E4"/>
            </linearGradient>
          </defs>
          <rect width="680" height="230" fill="url(#skyGrad)"/>

          <!-- Sun & drifting clouds -->
          <circle cx="596" cy="42" r="22" fill="#F9D56E"/>
          <g transform="translate(90, 32)"><g class="anim-cloud-1">
            <ellipse cx="26" cy="14" rx="26" ry="12" fill="#FFFFFF" opacity="0.9"/>
            <circle cx="18" cy="8" r="11" fill="#FFFFFF"/>
            <circle cx="34" cy="10" r="10" fill="#FFFFFF"/>
          </g></g>
          <g transform="translate(360, 24)"><g class="anim-cloud-2">
            <ellipse cx="24" cy="12" rx="24" ry="10" fill="#FFFFFF" opacity="0.85"/>
            <circle cx="18" cy="7" r="9" fill="#FFFFFF"/>
            <circle cx="32" cy="8" r="8" fill="#FFFFFF"/>
          </g></g>

          <!-- Scrolling Neighborhood / Site Apartments & Trees -->
          <g class="anim-scenery">
            <!-- Site Building 1 -->
            <g transform="translate(48, 72)">
              <rect width="74" height="94" rx="6" fill="#F3DFC7" stroke="#CBB091" stroke-width="2"/>
              <rect x="12" y="14" width="14" height="16" rx="2" fill="#9AC7E3"/>
              <rect x="46" y="14" width="14" height="16" rx="2" fill="#9AC7E3"/>
              <rect x="12" y="42" width="14" height="16" rx="2" fill="#9AC7E3"/>
              <rect x="46" y="42" width="14" height="16" rx="2" fill="#9AC7E3"/>
              <rect x="28" y="68" width="18" height="26" rx="3" fill="#B58457"/>
            </g>
            <!-- Tree -->
            <g transform="translate(154, 114)">
              <rect x="12" y="28" width="8" height="24" fill="#8C592B"/>
              <circle cx="16" cy="20" r="18" fill="#4E966F"/>
            </g>
            <!-- Site Building 2 -->
            <g transform="translate(490, 62)">
              <rect width="84" height="104" rx="6" fill="#FBE8D6" stroke="#CBB091" stroke-width="2"/>
              <rect x="12" y="14" width="16" height="16" rx="2" fill="#9AC7E3"/>
              <rect x="54" y="14" width="16" height="16" rx="2" fill="#9AC7E3"/>
              <rect x="12" y="42" width="16" height="16" rx="2" fill="#9AC7E3"/>
              <rect x="54" y="42" width="16" height="16" rx="2" fill="#9AC7E3"/>
              <rect x="32" y="74" width="20" height="30" rx="3" fill="#C4452B"/>
              <rect x="16" y="-12" width="52" height="14" rx="4" fill="#357A57"/>
              <text x="42" y="-2" text-anchor="middle" font-size="8" font-weight="800" fill="#FFFDF9">SİTENİZ</text>
            </g>
            <!-- Tree 2 -->
            <g transform="translate(606, 112)">
              <rect x="12" y="28" width="8" height="26" fill="#8C592B"/>
              <circle cx="16" cy="20" r="19" fill="#357A57"/>
            </g>
          </g>

          <!-- Asphalt Road -->
          <rect x="0" y="164" width="680" height="44" fill="#4A413D"/>
          <g class="anim-road-dashes">
            <rect x="20" y="184" width="44" height="5" rx="2.5" fill="#F7D98B"/>
            <rect x="110" y="184" width="44" height="5" rx="2.5" fill="#F7D98B"/>
            <rect x="200" y="184" width="44" height="5" rx="2.5" fill="#F7D98B"/>
            <rect x="290" y="184" width="44" height="5" rx="2.5" fill="#F7D98B"/>
            <rect x="380" y="184" width="44" height="5" rx="2.5" fill="#F7D98B"/>
            <rect x="470" y="184" width="44" height="5" rx="2.5" fill="#F7D98B"/>
            <rect x="560" y="184" width="44" height="5" rx="2.5" fill="#F7D98B"/>
            <rect x="650" y="184" width="44" height="5" rx="2.5" fill="#F7D98B"/>
          </g>

          <!-- Speed & Exhaust Puffs -->
          <g transform="translate(188, 152)"><g class="anim-exhaust">
            <circle cx="0" cy="0" r="7" fill="#FFFFFF" opacity="0.8"/>
            <circle cx="-14" cy="-5" r="5" fill="#FFFFFF" opacity="0.6"/>
          </g></g>

          <!-- Hatçe Bacı Sevkiyat Minibüsü (Delivery Van!) -->
          <g transform="translate(216, 78)"><g class="anim-van-bounce">
            <!-- Giant Cute Mantı Roof Topper -->
            <g transform="translate(66, -18)">
              <rect x="4" y="16" width="54" height="8" rx="4" fill="#D68A27"/>
              <polygon points="31,-4 52,14 31,20 10,14" fill="#F9EBC8" stroke="#C59C62" stroke-width="2.2"/>
            </g>
            <!-- Cargo Box -->
            <rect x="8" y="6" width="146" height="82" rx="14" fill="#FFFDF9" stroke="#C4452B" stroke-width="3.5"/>
            <rect x="10" y="50" width="142" height="22" fill="#C4452B"/>
            <text x="81" y="29" text-anchor="middle" font-size="13" font-weight="900" fill="#C4452B">HATÇE BACI</text>
            <text x="81" y="43" text-anchor="middle" font-size="8.5" font-weight="800" fill="#357A57">SEVKİYAT &amp; TAŞIMA</text>
            <text x="81" y="64" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFDF9">TAZE PİŞMEMİŞ MANTI</text>
            <!-- Cabin -->
            <path d="M150 24 L204 24 C214 24, 222 36, 226 52 L228 84 C228 88, 224 88, 218 88 L150 88 Z" fill="#C4452B"/>
            <!-- Cabin Window & Friendly Driver -->
            <path d="M158 32 L198 32 C205 32, 211 40, 214 54 L158 54 Z" fill="#DFF1FB"/>
            <circle cx="178" cy="44" r="9" fill="#FBD5B8"/>
            <path d="M170 39 C172 33, 185 33, 187 39 Z" fill="#357A57"/>
            <circle cx="182" cy="43" r="1.5" fill="#2D1E17"/>
            <!-- Headlight -->
            <rect x="218" y="62" width="10" height="10" rx="3" fill="#F9D56E"/>
            <!-- Wheels -->
            <g class="anim-spin" style="transform-origin: 54px 90px;">
              <circle cx="54" cy="90" r="18" fill="#2D1E17"/>
              <circle cx="54" cy="90" r="8" fill="#E8DDD0"/>
              <line x1="54" y1="82" x2="54" y2="98" stroke="#2D1E17" stroke-width="2.5"/>
              <line x1="46" y1="90" x2="62" y2="90" stroke="#2D1E17" stroke-width="2.5"/>
            </g>
            <g class="anim-spin" style="transform-origin: 186px 90px;">
              <circle cx="186" cy="90" r="18" fill="#2D1E17"/>
              <circle cx="186" cy="90" r="8" fill="#E8DDD0"/>
              <line x1="186" y1="82" x2="186" y2="98" stroke="#2D1E17" stroke-width="2.5"/>
              <line x1="178" y1="90" x2="194" y2="90" stroke="#2D1E17" stroke-width="2.5"/>
            </g>
          </g></g>
          <text x="340" y="222" text-anchor="middle" font-size="11" font-weight="700" fill="#5A463B">Sevkiyat aracımız soğuk zincirle sitenize doğru yolda!</text>
        </svg>
      `;

    case 'teslim':
    default:
      return `
        <svg class="factory-svg" viewBox="0 0 680 230" role="img" aria-label="Mantı paketiniz mutlulukla kapınızda teslim edildi">
          <defs>
            <linearGradient id="bgWall5" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#EDF8F2"/>
              <stop offset="100%" stop-color="#FAF2E4"/>
            </linearGradient>
          </defs>
          <rect width="680" height="230" fill="url(#bgWall5)"/>

          <!-- Celebration confetti -->
          <g class="anim-float-up">
            <rect x="112" y="42" width="10" height="10" rx="2" fill="#C4452B" transform="rotate(20 112 42)"/>
            <circle cx="186" cy="34" r="6" fill="#D68A27"/>
            <rect x="492" y="38" width="10" height="10" rx="2" fill="#357A57" transform="rotate(-18 492 38)"/>
            <circle cx="566" cy="52" r="6" fill="#C4452B"/>
            <polygon points="340,18 344,28 354,28 346,34 349,44 340,38 331,44 334,34 326,28 336,28" fill="#F4C24D"/>
          </g>

          <!-- Cozy Home Door on Right -->
          <rect x="430" y="56" width="96" height="136" rx="10" fill="#C9925E" stroke="#8C592B" stroke-width="4"/>
          <rect x="444" y="72" width="68" height="44" rx="5" fill="#DFB080"/>
          <circle cx="446" cy="132" r="4.5" fill="#F4C24D"/>

          <!-- Courier handing over box -->
          <g transform="translate(212, 64)"><g class="anim-bob">
            <path d="M24 30 C22 10, 74 10, 72 30 Z" fill="#C4452B"/>
            <rect x="52" y="24" width="28" height="6" rx="3" fill="#A6361F"/>
            <circle cx="48" cy="40" r="19" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
            <circle cx="42" cy="38" r="2.2" fill="#2D1E17"/>
            <circle cx="54" cy="38" r="2.2" fill="#2D1E17"/>
            <path d="M42 46 Q48 52 54 46" fill="none" stroke="#2D1E17" stroke-width="2.1" stroke-linecap="round"/>
            <rect x="24" y="60" width="48" height="66" rx="12" fill="#357A57"/>
          </g></g>

          <!-- Mantı Gift Box in center -->
          <g transform="translate(302, 114)"><g class="anim-bob-alt">
            <rect width="74" height="46" rx="7" fill="#E8C396" stroke="#A87C4F" stroke-width="2.5"/>
            <rect x="28" width="18" height="46" fill="#C4452B"/>
            <rect y="17" width="74" height="12" fill="#C4452B"/>
            <circle cx="37" cy="23" r="8" fill="#FFFDF9"/>
            <text x="37" y="26" text-anchor="middle" font-size="9" font-weight="900" fill="#C4452B">♥</text>
          </g></g>

          <!-- Happy Customer -->
          <g transform="translate(382, 66)"><g class="anim-bob">
            <circle cx="48" cy="38" r="20" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
            <path d="M28 34 C28 14, 68 14, 68 34 C58 26, 38 26, 28 34 Z" fill="#5A3928"/>
            <circle cx="42" cy="36" r="2.2" fill="#2D1E17"/>
            <circle cx="54" cy="36" r="2.2" fill="#2D1E17"/>
            <path d="M41 44 Q48 51 55 44" fill="none" stroke="#2D1E17" stroke-width="2.2" stroke-linecap="round"/>
            <rect x="24" y="58" width="48" height="66" rx="12" fill="#D68A27"/>
          </g></g>

          <!-- Floor -->
          <rect x="80" y="190" width="520" height="8" rx="4" fill="#D7C6B3"/>
          <text x="340" y="218" text-anchor="middle" font-size="12" font-weight="800" fill="#357A57">Afiyet olsun! Hatçe Bacı el açması mantınız kapınızda teslim edildi!</text>
        </svg>
      `;
  }
}

export const HATCE_COOKING_TIPS = [
  {
    tag: 'Pişirme İpucu',
    text: 'Kaynayan 2 litre suya 1 yemek kaşığı tuz ve 1 tatlı kaşığı sıvı yağ ekle; mantıların birbirine hiç yapışmaz kuzum!'
  },
  {
    tag: 'Teknik Bilgi',
    text: 'Çiğ mantıyı tencereye attıktan sonra kapağını kapatma; orta ateşte 12-14 dakika haşlaman tam kıvamını verir.'
  },
  {
    tag: 'Saklama Notu',
    text: 'Hemen pişirmeyeceksen paketini açmadan derin dondurucuda -18 °C’de 3 aya kadar taptaze saklayabilirsin!'
  },
  {
    tag: 'Buzluktan Pişirme',
    text: 'Dondurucudan çıkardığın mantıyı hiç çözdürmeden doğrudan kaynar suya at — dağılmadan lokum gibi pişer.'
  },
  {
    tag: 'Sos Sırrı',
    text: 'Tereyağını köpürtüp ocağı kapattıktan sonra nane ve pul biberi eklersen baharatlar yanmaz, mis gibi kokar!'
  },
  {
    tag: 'Yoğurt Kıvamı',
    text: 'Mantıyı süzünce 2 dakika ilk harının çıkmasını bekle; sarımsaklı süzme yoğurt kesilmeden ipek gibi kaplar.'
  },
  {
    tag: 'Porsiyon Hesabı',
    text: '1 kilo el açması pişmemiş mantı haşlandığında bereketlenir, 3-4 kişilik bir sofrayı rahatça doyurur!'
  },
  {
    tag: 'Lezzet Suyu',
    text: 'Mantı haşlanırken tencerenin suyundan yarım kepçe ayırıp yoğurdunla açarsan tam lokanta kıvamı yakalarsın.'
  },
  {
    tag: 'Taze Hamur Kontrolü',
    text: 'Mantılar suyun yüzeyine çıkmaya başladığında bir tanesini tadıp kontrol et; hamuru yumuşak ama diri olmalı.'
  },
  {
    tag: 'Sarımsak Dengesi',
    text: 'Sarımsağı bir tutam tuzla havanda ezip yoğurda 10 dakika önceden karıştırırsan aroması çok daha dengeli olur.'
  }
];

export function getAnimatedHatceTipAvatarSvg() {
  return `
    <svg viewBox="0 0 110 110" width="96" height="96" role="img" aria-label="Animasyonlu Hatçe Bacı pişirme ipucu veriyor">
      <circle cx="55" cy="55" r="52" fill="#FFF7EB" stroke="#E5C89E" stroke-width="3"/>
      <!-- Rising steam curls -->
      <g class="anim-steam" transform="translate(76, 26)">
        <path d="M4 16 Q0 10 4 5 Q8 0 4 -4" fill="none" stroke="#D68A27" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
      </g>
      <g class="anim-steam-delay" transform="translate(86, 30)">
        <path d="M4 14 Q8 8 4 3 Q0 -2 4 -5" fill="none" stroke="#C4452B" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
      </g>

      <!-- Body & Apron -->
      <path d="M22 86 C22 70, 88 70, 88 86 L92 104 C78 109, 32 109, 18 104 Z" fill="#FFFDF9" stroke="#D8C2AA" stroke-width="2"/>
      <path d="M34 80 L76 80 L79 105 C66 108, 44 108, 31 105 Z" fill="#FCEEE6" stroke="#C4452B" stroke-width="1.8"/>

      <!-- Gently Nodding Head -->
      <g class="anim-head-nod">
        <path d="M24 52 C20 14, 90 14, 86 52 L92 78 L18 78 Z" fill="#C4452B"/>
        <circle cx="36" cy="30" r="3" fill="#FDF3DF"/>
        <circle cx="55" cy="23" r="3.4" fill="#F9D56E"/>
        <circle cx="74" cy="31" r="3" fill="#FDF3DF"/>
        <circle cx="55" cy="52" r="22" fill="#FBD5B8" stroke="#D9A786" stroke-width="2"/>
        <path d="M34 46 C38 32, 72 32, 76 46 C67 39, 43 39, 34 46 Z" fill="#E6E1DC"/>
        <circle cx="44" cy="56" r="3.8" fill="#F29B8E" opacity="0.65"/>
        <circle cx="66" cy="56" r="3.8" fill="#F29B8E" opacity="0.65"/>
        <circle cx="47" cy="49" r="2.4" fill="#2D1E17"/>
        <circle cx="63" cy="49" r="2.4" fill="#2D1E17"/>
        <circle cx="47" cy="49" r="5.5" fill="none" stroke="#8A644A" stroke-width="1.4"/>
        <circle cx="63" cy="49" r="5.5" fill="none" stroke="#8A644A" stroke-width="1.4"/>
        <line x1="52.5" y1="49" x2="57.5" y2="49" stroke="#8A644A" stroke-width="1.4"/>
        <path d="M47 59 Q55 66 63 59" fill="none" stroke="#2D1E17" stroke-width="2.3" stroke-linecap="round"/>
      </g>

      <!-- Waving Wooden Spoon -->
      <g transform="translate(80, 56)"><g class="anim-spoon">
        <rect x="4" y="10" width="5" height="28" rx="2.5" fill="#B57B45" stroke="#8C592B" stroke-width="1.2"/>
        <ellipse cx="6.5" cy="8" rx="7" ry="9" fill="#C98F56" stroke="#8C592B" stroke-width="1.4"/>
      </g></g>
      <!-- Hand holding spoon -->
      <circle cx="84" cy="84" r="6.5" fill="#FBD5B8" stroke="#D9A786" stroke-width="1.8"/>
    </svg>
  `;
}
