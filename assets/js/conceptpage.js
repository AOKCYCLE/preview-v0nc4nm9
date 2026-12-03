// elixir.html — the ELIXIR builds (our custom-loop line) on their own page, opened from the water-cooling film card on the home page.
// A film header (our own water-cooling film), three lines on what a Concept build is, then the five builds in black or
// white (concept.js), and a way to ask for your own.
import { initPage, initReveals, $, t, esc, ICON } from './ui.js?v=5b6f982e54';
import { conceptSection, mountConcept } from './concept.js?v=5b6f982e54';

initPage();
const main = $('[data-concept-page]');
main.innerHTML = `<section class="ccp-hero">
    <video class="ccp-film" muted loop playsinline autoplay preload="auto" poster="media/video/reel-watercool.jpg" aria-hidden="true">
      <source src="media/video/reel-watercool-1080.mp4" type="video/mp4"></video>
    <div class="ccp-hero-in"><p class="eyebrow">${t('ccp.eyebrow', 'GILTRO Atelier')}</p>
      <h1 class="ccp-title">ELIXIR</h1>
      <p class="ccp-lead">${t('ccp.lead', 'Bespoke flagships with a hand-bent hardline loop. Every tube shaped, every seal tested, every build tuned for you.')}</p>
      <a class="btn ccp-go" href="#concept">${t('ccp.see', 'See the builds')} ${ICON.arrow}</a></div></section>
  <section class="ccp-points" aria-label="${t('ccp.why', 'What makes a ELIXIR build')}">
    <article><b>${t('ccp.p1t', 'Custom hardline loop')}</b><p>${t('ccp.p1', 'A water block on the processor (and on the graphics card in ELIXIR X), hand-bent tubes and your choice of coolant colour.')}</p></article>
    <article><b>${t('ccp.p2t', 'Built and tested by hand')}</b><p>${t('ccp.p2', 'Every build is leak-tested, stress-tested and tuned by the technician who assembles it.')}</p></article>
    <article><b>${t('ccp.p3t', 'Yours alone')}</b><p>${t('ccp.p3', 'Black or white, coolant, lighting, cables and engraving chosen with you.')}</p></article>
  </section>`;
main.append(conceptSection());
main.insertAdjacentHTML('beforeend', `<section class="ccp-ask"><h2 class="h-2">${t('ccp.askT', 'Want an ELIXIR build of your own?')}</h2>
  <p>${t('ccp.ask', 'Tell us how you will use it and how you want it to look. We design the loop with you.')}</p>
  <a class="btn btn-gold" href="contact.html?topic=elixir">${t('ccp.askB', 'Talk to our builders')} ${ICON.arrow}</a></section>`);
mountConcept();
initReveals?.();
const film = $('.ccp-film');
if (film && matchMedia('(prefers-reduced-motion: reduce)').matches) film.pause();
