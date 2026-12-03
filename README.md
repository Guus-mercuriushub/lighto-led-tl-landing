# Lighto LED TL-buis T8 60 cm · landingspagina

Schoolopdracht: een landingspagina voor de [Lighto LED TL-buis T8 60 cm](https://gloeilampgoedkoop.nl/lighto-led-tl-buis-t8-9w-110lm-60cm-830-warm-wit-vervangt-18w-tl-buis-conventioneel-em.html) van Gloeilampgoedkoop. Geen officiële pagina.

- Statisch: `index.html`, `styles.css`, `main.js`, GSAP + ScrollTrigger + Lenis in `vendor/`.
- Hero: AI start- en eindframe (gpt_image_2_6, op basis van de echte productfoto's) → AI-video (Seedance 2.0) → WebP-frames → canvas met GSAP-scrub. Mobiel en reduced motion: statisch eindframe.
- Interactief: aan/uit-test oude TL vs LED, keuzehulp "past hij?", besparingscalculator, staffelprijs met voortgang naar gratis bezorging, uitleg van code 830, meescrollende koopbalk. CTA's met UTM-tags.
- Huisstijl: Gloeilampgoedkoop design system (Poppins, oranje actie met donkere tekst, blauw-donker voor aantal, leigrijs), Lighto-logo als productmerk.
- Assets: `scripts/assets.json` + GitHub Action `Build assets` downloadt de foto's en knipt de video in frames.
- Hosting: Vercel.
