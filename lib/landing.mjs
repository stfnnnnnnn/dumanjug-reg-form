import { communityArt, icon } from './art.mjs';

export function faqMarkup(lang = 'ceb') {
  const t = (ceb, en) => (lang === 'ceb' ? ceb : en);
  return [
    [t('Kinahanglan ba og Gmail?', 'Do I need Gmail?'), t('Dili. Optional ra ang email ug walay account sign-in nga kinahanglan.', 'No. Email is optional and no account sign-in is required.')],
    [t('Pwede ba ko motabang sa lain?', 'Can I register for someone else?'), t('Oo. Pilia ang caregiver o representative sa pagsugod. Pwede usab i-copy ang address, contact number, ug emergency contact.', 'Yes. Choose caregiver or representative when starting. You can reuse shared phone, address, and emergency contact details.')],
    [t('Pwede ba mopahuway?', 'Can I take a break?'), t('Oo, basta dili nimo i-close o i-reload ang tab.', 'Yes, as long as you keep this browser tab open.')],
    [t('Miyembro na ba ko pagkahuman?', 'Am I a member when I finish?'), t('Dili. Demo ra ni ug walay ipadala nga application o tinuod nga SMS/email.', 'No. This is a demo and no real application, SMS, or email is sent.')],
  ]
    .map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`)
    .join('');
}

export function homeMarkup(lang = 'ceb', hasDraft = false) {
  const t = (ceb, en) => (lang === 'ceb' ? ceb : en);
  const b = (label, action, cl = 'secondary', attr = '') =>
    `<button type="button" class="${cl}" data-action="${action}" ${attr}>${label}</button>`;
  const arrow = icon('arrow', 20);
  const check = icon('check', 19);
  const faq = faqMarkup(lang);

  return `
    <section class="hero">
      <div class="hero-copy">
        <p class="kicker">Dumanjug, Cebu <span class="bullet">/</span> ${t('PWD community', 'PWD community')}</p>
        <h1 id="heading" tabindex="-1">${t('Mag-uban ta.', 'A community')}<br><em>${t('Apil ta.', 'for everyone.')}</em></h1>
        <p class="lead">${t('Magparehistro sa atong PWD community. Giya-giya, lakang-lakang, dili lisod sundon.', 'Join our PWD community. Calm, step-by-step membership registration built to guide you one screen at a time.')}</p>
        <div class="hero-actions">
          ${b((hasDraft ? t('Ipadayon ang registration', 'Resume registration') : t('Sugdi ang registration', 'Start registration')) + arrow, 'start', 'primary')}
          ${b(icon('book', 21) + t('Sulayi una', 'Try it first'), 'walk', 'secondary')}
        </div>
        <p class="hero-foot">
          ${icon('check', 18)} ${t('Dili kinahanglan og Gmail account.', 'No Gmail account needed.')}
          <span class="bullet">·</span>
          ${t('Pwede sa cellphone.', 'Works on mobile.')}
          <span class="bullet">·</span>
          ${t('Andam sa SMS ug email updates.', 'SMS & email update ready.')}
        </p>
        ${hasDraft ? `<div class="resume-note">${icon('clock', 20)}<span>${t('Naa kay wala pa nahuman nga demo sa tab nga ni.', 'Your unfinished demo is available in this tab.')}</span></div>` : ''}
      </div>
      <div class="art-wrap">
        ${communityArt}
        <div class="art-caption">
          <span class="art-mark">${icon('people', 26)}</span>
          <div>
            <b>${t('Para sa matag usa.', 'A place for each of us.')}</b>
            <small>${t('Dumanjug Federation of Persons with Disabilities', 'Dumanjug Federation of Persons with Disabilities')}</small>
          </div>
        </div>
      </div>
    </section>

    <section class="how">
      <div class="section-heading">
        <h2>${t('Unsaon pagparehistro?', 'How it works')}</h2>
        ${b(t('Tan-awa ang giya', 'See the walkthrough'), 'walk', 'text-button')}
      </div>
      <div class="how-grid">
        ${[
          ['person', t('Pilia ug tubaga isa-isa', 'Calm step-by-step pacing'), t('Dili ka ma-overwhelm: 1 hangtod 2 ka pangutana matag screen, o pwede tan-awon ang tibuok section.', 'Never a wall of inputs: 1 to 2 focused questions per screen, or switch to whole-section view anytime.')],
          ['book', t('Mas gamay ang pag-type', 'Less repetitive typing'), t('Naay search sa 37 ka barangay ug dali nga copy kung parehas ang numero o address.', 'Searchable 37-barangay list plus one-tap reuse for shared family phone numbers and addresses.')],
          ['check', t('I-check ug kumpirmaha', 'Review, confirm & track'), t('Pwede usbon bisan unsang section una humanon. Andam sa SMS/email confirmation kung live na.', 'Edit any section before finishing, with privacy-safe SMS and email confirmation ready for production.')],
        ].map(([ic, heading, description], i) => `
          <article>
            <span class="step-icon">${icon(ic, 24)}</span>
            <div>
              <span class="number">${t('Lakang', 'Step')} ${i + 1}</span>
              <h3>${heading}</h3>
              <p>${description}</p>
            </div>
          </article>`).join('')}
      </div>
    </section>

    <section class="support-grid">
      <div class="support-feature">
        ${icon('help', 34)}
        <h2>${t('Kinahanglan kag tabang?', 'Need a hand?')}</h2>
        <p>${t('Pwede ka mag-practice gamit ang sample answers nga dili makaguba sa imong tinuod nga draft.', 'Try the full registration with fictional sample answers first—kept separate from your main draft.')}</p>
        ${b(t('Mag-practice', 'Practice registration') + arrow, 'practice', 'primary')}
      </div>
      <div class="faq">
        <h2>${t('Kasagarang pangutana', 'Common questions')}</h2>
        ${faq}
      </div>
    </section>
  `;
}

export function initialHomeMarkup(lang = 'ceb') {
  const t = (ceb, en) => (lang === 'ceb' ? ceb : en);
  const b = (label, action, cl = 'secondary', attr = '') =>
    `<button type="button" class="${cl}" data-action="${action}" ${attr}>${label}</button>`;
  const check = icon('check', 19);

  return `
    <a class="skip" href="#main">${t('Adto sa content', 'Skip to main content')}</a>
    <header>
      <div class="header-inner">
        ${b(`<span class="mark">${icon('spark', 26)}</span><span><b>Dumanjug PWD</b><small>Federation / Membership</small></span>`, 'home', 'brand')}
        <div class="header-controls">
          <div class="language" aria-label="Language">
            ${b('Bisaya', 'ceb', 'lang', `aria-pressed="${lang === 'ceb'}" lang="ceb"`)}
            ${b('English', 'en', 'lang', `aria-pressed="${lang === 'en'}" lang="en"`)}
          </div>
          ${b(icon('settings', 19) + t('Display', 'Display'), 'settings', 'tool')}
          ${b(icon('help', 19) + t('Tabang', 'Help'), 'help', 'tool')}
        </div>
      </div>
    </header>
    <div class="demo-strip">
      <div><span class="demo-chip">DEMO</span><span>${t('Sample ra ni. Ayaw gamita ang tinuod nga impormasyon.', 'Use fictional information only. No data is submitted.')}</span></div>
    </div>
    <main id="main" tabindex="-1">${homeMarkup(lang)}</main>
    <footer>
      <div><b>Dumanjug PWD</b><span>${t('Prototype ra ni, dili opisyal nga serbisyo.', 'Prototype, not an official service.')}</span></div>
      ${b(t('Clear demo', 'Clear demo'), 'clear', 'text-button')}
    </footer>
    <dialog id="dialog" aria-labelledby="dialog-title"></dialog>
    <div id="toast" role="status" aria-live="polite" class="toast">
      <span class="toast-icon" aria-hidden="true">${check}</span>
      <span class="toast-message"></span>
    </div>
  `;
}
