import {
  questions,
  sectionInfo,
  activeQuestions,
  stepsFor,
  errorsFor,
  sampleData,
  pruneInactive,
  normalizePhone,
  escapeHTML,
} from './flow.mjs';
import { communityArt, icon } from './art.mjs';
import { faqMarkup, homeMarkup } from './landing.mjs';

const REP_TO_EMERG_REL = {
  Parent: 'Parent',
  Spouse: 'Spouse',
  Child: 'Child',
  Sibling: 'Sibling',
  Grandparent: 'Grandparent',
  'Other Relative': 'Relative',
  'Caregiver/Caretaker': 'Caregiver',
  'Legal Guardian': 'Guardian',
};

// Progressive step-by-step micro-groups: keeps each screen calm and focused instead of blowing out a long form wall.
// Conditional parent/child pairs remain together so follow-ups reveal smoothly without shifting focus.
const MICRO_GROUPS = {
  representative: [[2, 3], [4, 5, 6], [7]],
  profile: [[8, 9, 10, 11], [12, 13], [14, 15]],
  contact: [[16, 17], [18]],
  address: [[19, 20]],
  disability: [[21, 22], [23], [24]],
  daily: [[25], [26]],
  education: [[27], [28, 29]],
  employment: [[30, 31, 32], [33]],
  livelihood: [[34], [35], [36]],
  health: [[37, 38], [39], [40, 41]],
  support: [[42]],
  emergency: [[43, 44], [45, 46], [47]],
  community: [[48, 49], [50, 51], [52], [53]],
};

const MAX_LENGTHS = { text: 160, textarea: 600, email: 254, tel: 24, other: 200 };
const CTRL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function cleanInputValue(val, type = 'text') {
  let s = String(val ?? '').replace(CTRL_RE, '');
  const limit = MAX_LENGTHS[type] || 200;
  if (s.length > limit) s = s.slice(0, limit);
  return s;
}

function maskContact(val, channel) {
  const s = String(val || '').trim();
  if (!s) return '';
  if (channel === 'email' && s.includes('@')) {
    const [u, d] = s.split('@');
    return `${u.slice(0, 2)}***@${d}`;
  }
  return s.length >= 6 ? `${s.slice(0, 4)}****${s.slice(-3)}` : '***';
}

function summarizeNotificationPreview(d, lang, ref) {
  const isRep = ['caregiver', 'relative'].includes(d[1]);
  const memberPhone = normalizePhone(d[16]);
  const repPhone = isRep ? normalizePhone(d[4]) : '';
  const sms = memberPhone || repPhone || '';
  const email = (d[18] && String(d[18]).toLowerCase() !== 'none' ? String(d[18]).trim() : '') ||
    (isRep && d[6] && String(d[6]).toLowerCase() !== 'none' ? String(d[6]).trim() : '');
  const firstName = String(d[9] || (lang === 'ceb' ? 'Miyembro' : 'Applicant')).trim();
  const channels = [];
  if (sms) channels.push({ kind: 'sms', masked: maskContact('+63' + sms.slice(1), 'sms') });
  if (email) channels.push({ kind: 'email', masked: maskContact(email, 'email') });
  const sampleSms = lang === 'ceb'
    ? `Dumanjug PWD: Maayong adlaw ${firstName}! Nadawat ang imong membership application (Ref: ${ref}). I-review pa kini sa federation. Tipigi ni nga reference number.`
    : `Dumanjug PWD: Hello ${firstName}, we received your membership application (Ref: ${ref}). It is now queued for review. Please keep this reference number.`;
  return { channels, sampleSms };
}

export function mount(root) {
  let lang = 'ceb';
  let view = 'home';
  let step = 'role';
  let subStep = 0;
  let guided = true;
  // Keep each section's last guided part independent from the whole-section view.
  const guidedSubSteps = { demo: {}, practice: {} };
  let mode = 'demo';
  let data = {};
  let drafts = {
    demo: { data: {}, step: 'role', subStep: 0 },
    practice: { data: {}, step: 'role', subStep: 0 },
  };
  let errors = {};
  let large = false;
  let contrast = false;
  let dialog = '';
  let walk = 0;
  let editing = false;
  let reference = '';
  let lastNotificationPreview = null;
  let toast = '';
  let timer;
  let completed = false;
  let quietMotion = false;
  let progressValue = 0;
  let transitionDirection = 'forward';
  let reviewExpanded = true;
  let barangayQuery = '';
  let returnFocus = null;

  const t = (ceb, en) => (lang === 'ceb' ? ceb : en);
  const e = escapeHTML;
  const txt = (q) => q[lang];
  const title = (s) => sectionInfo[s][lang === 'ceb' ? 1 : 0];
  const intro = (s) => sectionInfo[s][lang === 'ceb' ? 3 : 2];
  const b = (label, a, cl = 'secondary', attr = '') =>
    `<button type="button" class="${cl}" data-action="${a}" ${attr}>${label}</button>`;
  const arrow = icon('arrow', 20);
  const check = icon('check', 19);

  const sections = () => stepsFor(data);
  const fields = (s) => activeQuestions(data).filter((q) => q.step === s);

  function subGroupsFor(s) {
    const fs = fields(s);
    if (!guided || !MICRO_GROUPS[s] || fs.length <= 1) return [fs];
    const byId = new Map(fs.map((q) => [q.id, q]));
    const groups = [];
    for (const ids of MICRO_GROUPS[s]) {
      const grp = ids.map((id) => byId.get(id)).filter(Boolean);
      if (grp.length) groups.push(grp);
    }
    return groups.length ? groups : [fs];
  }

  function visibleFields() {
    const groups = subGroupsFor(step);
    const idx = Math.min(subStep, groups.length - 1);
    return groups[idx] || [];
  }

  function errorsForVisible() {
    const allErrs = errorsFor(step, data);
    if (!guided || step === 'review' || step === 'consent') return allErrs;
    const ids = new Set(visibleFields().map((q) => String(q.id)));
    const scoped = {};
    for (const [k, v] of Object.entries(allErrs)) {
      const base = k.endsWith('-other') ? k.slice(0, -6) : k;
      if (ids.has(base)) scoped[k] = v;
    }
    return scoped;
  }

  const complete = (s) =>
    s !== 'review' && fields(s).length > 0 && Object.keys(errorsFor(s, data)).length === 0;
  const groupComplete = (grp) => {
    const errs = errorsFor(step, data);
    return grp.every((q) => !errs[q.id] && !errs[q.id + '-other']);
  };
  const requiredQuestions = () =>
    activeQuestions(data).filter((q) => q.required && !q.optional);
  const answered = () =>
    requiredQuestions().filter((q) => {
      const errs = errorsFor(q.step, data);
      return !errs[q.id] && !errs[q.id + '-other'];
    }).length;
  const hasDraft = (m) => Object.keys(drafts[m].data).length > 0;
  const isRep = () => ['caregiver', 'relative'].includes(data[1]);

  function announce(message) {
    toast = message;
    const el = root.querySelector('#toast');
    if (el) {
      el.querySelector('.toast-message').textContent = message;
      el.classList.remove('show');
      requestAnimationFrame(() => {
        if (el.isConnected) el.classList.add('show');
      });
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      toast = '';
      root.querySelector('#toast')?.classList.remove('show');
    }, 3400);
  }

  function save() {
    if (view === 'apply') drafts[mode] = { data, step, subStep };
  }

  function rememberGuidedSubStep(s = step, index = subStep) {
    if (guided && !['review', 'consent'].includes(s)) {
      guidedSubSteps[mode][s] = Math.max(0, index);
    }
  }

  function restoredGuidedSubStep(s) {
    const groups = subGroupsFor(s);
    const maxSub = Math.max(groups.length - 1, 0);
    return Math.max(0, Math.min(guidedSubSteps[mode][s] ?? 0, maxSub));
  }

  function start(m) {
    save();
    clearTimeout(timer);
    toast = '';
    progressValue = 0;
    transitionDirection = 'forward';
    barangayQuery = '';
    mode = m;
    ({ data, step, subStep = 0 } = drafts[m]);
    view = 'apply';
    errors = {};
    editing = false;
    completed = false;
    render(true);
  }

  function move(s, nextSub = 0, explicitDir = null) {
    const ss = sections();
    rememberGuidedSubStep();
    if (explicitDir) {
      transitionDirection = explicitDir;
    } else if (s === step) {
      transitionDirection = nextSub < subStep ? 'back' : 'forward';
    } else {
      transitionDirection = ss.indexOf(s) < ss.indexOf(step) ? 'back' : 'forward';
    }
    step = s;
    const maxSub = Math.max(subGroupsFor(s).length - 1, 0);
    subStep = Math.max(0, Math.min(nextSub, maxSub));
    rememberGuidedSubStep(s, subStep);
    errors = {};
    barangayQuery = '';
    save();
    render(true);
  }

  function home() {
    return homeMarkup(lang, hasDraft('demo'));
  }

  function walkthroughPreview(idx) {
    if (idx === 0) {
      return `
        <div class="walk-preview" aria-hidden="true">
          <div class="mini-progress"><span class="on"></span><span></span><span></span></div>
          <h3>${t('Kinsa ang nag-answer?', 'Who is filling this out?')}</h3>
          <div class="mini-choice selected">${check}<span>${t('PWD member', 'PWD member')}</span></div>
          <div class="mini-choice"><span>${t('Caregiver / paryente', 'Caregiver / relative')}</span></div>
          <div class="mini-next"><span>${t('Padayon', 'Continue')}</span>${arrow}</div>
        </div>
      `;
    }
    if (idx === 1) {
      return `
        <div class="walk-preview" aria-hidden="true">
          <div class="mini-progress"><span class="on"></span><span class="on"></span><span></span></div>
          <h3>${t('Bahin 1 sa 2 · Contact', 'Part 1 of 2 · Contact')}</h3>
          <small>${t('Pananglitan', 'Example')}: 0912 345 6789</small>
          <div class="mini-input">0912 345 6789</div>
          <small>${t('Pwede gamiton ang shared number sa pamilya.', 'Shared family numbers are welcome.')}</small>
        </div>
      `;
    }
    return `
      <div class="walk-preview" aria-hidden="true">
        <div class="mini-progress"><span class="on"></span><span class="on"></span><span class="on"></span></div>
        <h3>${t('Tan-awa imong mga tubag', 'Review your answers')}</h3>
        <div class="mini-review"><div><small>${t('Pangalan', 'Name')}</small><b>Alex Reyes</b></div>${icon('edit', 18)}</div>
        <div class="mini-review"><div><small>Barangay</small><b>Tangil</b></div>${icon('edit', 18)}</div>
        <div class="mini-next"><span>${t('Kumpirmaha', 'Confirm')}</span>${check}</div>
      </div>
    `;
  }

  function walkthrough() {
    const cards = [
      [t('Pilia kung kinsa ang nag-register', 'Choose who is applying'), t('Pwede para sa imong kaugalingon o para sa usa ka PWD member. Ang mga pangutana mag-adjust sa imong tubag.', 'Apply for yourself or help a PWD member. Only relevant questions are shown.')],
      [t('Lakang-lakang, dili makalipong', 'Step-by-step, never overwhelming'), t('Gipahimutang ang mga pangutana sa ginagmay nga bahin aron sayon basahon. Pwede pud mobalhin sa tibuok section bisan kanus-a.', 'Sections are paced into calm micro-steps so nothing feels overwhelming, with a one-tap switch to view the whole section.')],
      [t('I-check ug usba una humanon', 'Review and edit before finishing'), t('Makita nimo ang tanan nimong tubag sa usa ka lugar ug pwede nimo usbon bisan unsang section.', 'Check every section in one collapsible view and jump back to edit anything before confirming.')],
    ];
    const [h, p] = cards[walk];
    return `
      <section class="walk-page">
        <div class="walk-top">
          ${b(icon('back', 20) + t('Balik', 'Back'), 'home', 'text-button')}
          <span>${walk + 1} / 3</span>
        </div>
        <div class="walk-layout">
          <div class="walk-visual">
            ${walkthroughPreview(walk)}
            <div class="walk-dots">
              ${cards
                .map((_, i) =>
                  b(
                    i + 1,
                    'walk:' + i,
                    'dot',
                    `aria-current="${i === walk ? 'step' : 'false'}" aria-label="${t('Giya', 'Guide')} ${i + 1}"`
                  )
                )
                .join('')}
            </div>
          </div>
          <div class="walk-copy">
            <h1 id="heading" tabindex="-1">${h}</h1>
            <p class="lead">${p}</p>
            <div class="hero-actions">
              ${b(walk === 2 ? t('Sugdi ang practice', 'Start practice') + arrow : t('Sunod', 'Next') + arrow, walk === 2 ? 'practice' : 'walk:' + (walk + 1), 'primary')}
              ${b(t('Laktawi ang giya', 'Skip walkthrough'), 'practice', 'text-button')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  const errText = (k) =>
    ({
      required: t('Palihog tubaga ni.', 'Please answer this question.'),
      phone: t('I-check ang numero: 11 ka digits nga magsugod sa 09, o +63.', 'Enter 11 digits starting with 09, or use +63.'),
      email: t('I-check ang email address, o pasagdi nga blangko.', 'Check the email address, or leave it blank.'),
      date: t('Pilia ang sakto nga petsa sa pagkatawo.', 'Enter a valid date of birth, not in the future.'),
      other: t('Isulat kung unsa ang uban pa.', 'Please specify your other answer.'),
      choice: t('Pilia ang angay nga tubag.', 'Choose a valid answer.'),
      consent: t('Kinahanglan mouyon ka aron mahuman. Pwede ra ka mohunong.', 'To finish, you must agree. You can stop without agreeing.'),
    })[k];

  function errorHtml(k) {
    return `<p id="err-${k}" class="inline-error" ${errors[k] ? '' : 'hidden'}>${errors[k] ? e(errText(errors[k])) : ''}</p>`;
  }

  function declaration() {
    return `
      <div class="declaration">
        <h2>${t('Basaha una', 'Please read first')}</h2>
        <p>${t('Gipamatud-an nako nga tinuod, kompleto ug sakto ang tanan nakong gihatag nga impormasyon.', 'I certify that all information I have provided is true, complete, and accurate.')}</p>
        <p>${t('Gitugotan nako ang Dumanjug Federation of Persons with Disabilities ug ang Municipal Government of Dumanjug sa pagkolekta, pagproseso, pagtipig ug paggamit sa akong personal nga impormasyon para sa membership registration, pagplano, pagpatuman sa mga programa ug serbisyo, ug uban pang lehitimong katuyoan subay sa Data Privacy Act of 2012.', 'I authorize the Dumanjug Federation of Persons with Disabilities and the Municipal Government of Dumanjug to collect, process, store, and use my personal information for membership registration, planning, implementation of programs and services, and other legitimate purposes in accordance with the Data Privacy Act of 2012.')}</p>
        <p>${t('Nasabtan nako nga ang pagpasa sa application dili garantiya nga maaprubahan ang akong membership.', 'I understand that submission of this application does not automatically guarantee approval of my membership.')}</p>
        <p class="demo-warning">${t('Sa demo ra ni. Ang imong pagpili dili opisyal nga consent ug walay data nga ipadala.', 'Demo only. Your choice is not actual consent and no data is sent.')}</p>
      </div>
    `;
  }

  function reuseBannerForField(q, v) {
    if (q.id === 16 && isRep() && data[4] && data[4] !== 'none' && !String(v || '').trim()) {
      return `
        <div class="reuse-answer">
          ${b(icon('copy', 18) + t('Gamita ang numero sa representative', 'Use representative’s mobile number'), 'reuse-rep-phone', 'secondary')}
          <small>${t('Shared family numbers pwede ra; mahimo gihapon usbon.', 'Shared family numbers are allowed; you can edit anytime.')}</small>
        </div>
      `;
    }
    if (q.id === 19 && isRep() && String(data[7] || '').trim() && !String(v || '').trim()) {
      return `
        <div class="reuse-answer">
          ${b(icon('copy', 18) + t('Parehas sa address sa representative', 'Same as representative’s address'), 'reuse-rep-address', 'secondary')}
          <small>${t('I-copy ang address ug pwede pa usbon.', 'Copies the address so you can edit if needed.')}</small>
        </div>
      `;
    }
    if (q.id === 47 && String(data[19] || '').trim() && !String(v || '').trim()) {
      return `
        <div class="reuse-answer">
          ${b(icon('copy', 18) + t('Parehas sa address sa PWD member', 'Same as PWD member’s address'), 'reuse-member-address', 'secondary')}
          <small>${t('I-copy ang address sa balay para dili na mag-type pag-usab.', 'Copies the member’s home address to save typing.')}</small>
        </div>
      `;
    }
    if (q.id === 52 && Array.isArray(data[39]) && data[39].length && !(Array.isArray(v) && v.length)) {
      return `
        <div class="reuse-answer">
          ${b(icon('copy', 18) + t('Gamita ang akong mga gipili sa Health & support', 'Reuse my Health & support interests'), 'reuse-interests', 'secondary')}
          <small>${t('Pwede gihapon nimo usbon ang mga gipili.', 'You can change the selections after copying.')}</small>
        </div>
      `;
    }
    return '';
  }

  function stepReuseBanner() {
    if (
      step === 'emergency' &&
      subStep === 0 &&
      isRep() &&
      String(data[2] || '').trim() &&
      !String(data[43] || '').trim() &&
      !String(data[45] || '').trim() &&
      !String(data[47] || '').trim()
    ) {
      return `
        <div class="reuse-answer">
          ${b(icon('copy', 18) + t('Gamita ang impormasyon sa representative isip emergency contact', 'Use representative details as emergency contact'), 'reuse-rep-emergency', 'secondary')}
          <small>${t('I-copy ang pangalan, relasyon, numero ug address. Pwede ra usbon.', 'Copies name, relationship, phone, and address. All fields stay editable.')}</small>
        </div>
      `;
    }
    return '';
  }

  function field(q) {
    const k = q.id;
    const v = data[k] ?? '';
    const isNone = q.none && v === 'none';
    const optional = !q.required || q.optional;
    const desc = `hint-${k} err-${k}`;
    const a = `name="${k}" id="q-${k}" aria-describedby="${desc}" ${errors[k] ? 'aria-invalid="true"' : ''}`;
    let control = '';
    const selected = (o) => (Array.isArray(v) ? v.includes(o.value) : v === o.value);
    const selectedCount = Array.isArray(v) ? v.length : 0;
    const roleIcons = ['person', 'heart', 'people'];

    if (q.type === 'radio' || q.type === 'multi') {
      control = `
        <div class="options ${q.type === 'multi' ? 'multi-options' : ''} ${q.id === 1 ? 'role-options' : ''}">
          ${q.options
            .map(
              (o, i) => `
                <label class="pick ${selected(o) ? 'is-selected' : ''}">
                  <input type="${q.type === 'multi' ? 'checkbox' : 'radio'}" name="${k}" id="q-${k}-${i}" value="${e(o.value)}" ${selected(o) ? 'checked' : ''} aria-describedby="${desc}" ${errors[k] ? 'aria-invalid="true"' : ''}>
                  <span>
                    ${q.id === 1 ? `<span class="role-medallion" aria-hidden="true">${icon(roleIcons[i] === 'heart' ? 'shield' : roleIcons[i], 19)}</span><br>` : ''}
                    ${e(o[lang])}
                    ${q.id === 1 ? `<small>${[t('Ako ang PWD member.', 'I am the PWD member.'), t('Nag-atiman ko sa PWD.', 'I care for the PWD member.'), t('Nag-register ko para sa akong kapamilya.', 'I’m helping a family member.')][i]}</small>` : ''}
                  </span>
                </label>`
            )
            .join('')}
        </div>
      `;
    } else if (q.type === 'select' && q.id === 20) {
      const term = barangayQuery.trim().toLowerCase();
      const filtered = q.options.filter(
        (o) => !term || o.value.toLowerCase().includes(term) || o[lang].toLowerCase().includes(term) || o.value === v
      );
      control = `
        <div class="select-filter-wrap">
          <label class="sr" for="filter-20">${t('Pangitaa ang barangay', 'Filter barangay list')}</label>
          <div class="select-filter-box">
            <span class="select-filter-icon" aria-hidden="true">${icon('search', 18)}</span>
            <input id="filter-20" class="select-filter-input" type="search" data-filter="20" value="${e(barangayQuery)}" maxlength="60" placeholder="${t('Pangitaa ang barangay (pananglitan: Tangil)…', 'Search barangay (e.g. Tangil)…')}" autocomplete="off" spellcheck="false">
          </div>
          <span class="select-filter-status" id="filter-status-20" role="status" aria-live="polite">${term ? `${filtered.length} ${t('ka barangay ang nakita', 'matching barangays')}` : `${q.options.length} ${t('ka barangay sa Dumanjug', 'barangays in Dumanjug')}`}</span>
          <select ${a}>
            <option value="">${t('Pagpili…', 'Choose an option…')}</option>
            ${filtered.map((o) => `<option value="${e(o.value)}" ${selected(o) ? 'selected' : ''}>${e(o[lang])}</option>`).join('')}
          </select>
        </div>
      `;
    } else if (q.type === 'select') {
      control = `
        <select ${a}>
          <option value="">${t('Pagpili…', 'Choose an option…')}</option>
          ${q.options.map((o) => `<option value="${e(o.value)}" ${selected(o) ? 'selected' : ''}>${e(o[lang])}</option>`).join('')}
        </select>
      `;
    } else if (q.type === 'textarea') {
      control = `<textarea ${a} rows="3" maxlength="${MAX_LENGTHS.textarea}" autocomplete="off" ${isNone ? 'disabled' : ''}>${isNone ? '' : e(v)}</textarea>`;
    } else {
      const maxLen = MAX_LENGTHS[q.type] || MAX_LENGTHS.text;
      control = `<input ${a} type="${q.type}" value="${isNone ? '' : e(v)}" maxlength="${maxLen}" autocomplete="off" ${q.type === 'tel' ? 'inputmode="tel"' : q.type === 'email' ? 'spellcheck="false"' : ''} ${q.type === 'date' ? `min="1900-01-01" max="${new Date().toISOString().slice(0, 10)}"` : ''} ${isNone ? 'disabled' : ''}>`;
    }

    const label = `${e(txt(q))} ${optional ? `<small class="optional">(${t('Optional', 'Optional')})</small>` : `<span class="required" aria-label="${t('Kinahanglan tubagon', 'Required')}"><span aria-hidden="true">*</span> <small class="required-label" aria-hidden="true">${t('Kinahanglan', 'Required')}</small></span>`}`;
    const countBadge =
      q.type === 'multi'
        ? `<span class="selection-badge" data-count-for="${k}" aria-live="polite">${selectedCount} ${t('napili', 'selected')}</span>`
        : '';

    const hintText = q.hint
      ? e(q.hint[lang === 'ceb' ? 1 : 0])
      : q.type === 'multi'
      ? q.other && !q.exclusiveNone
        ? t('Pilia ang tanan nga angay. Kung wala, pilia ang Uban pa ug isulat nga wala.', 'Select all that apply. If none apply, choose Other and write none.')
        : t('Pilia ang tanan nga angay.', 'Select all that apply.')
      : q.example
      ? `${t('Pananglitan', 'Example')}: ${e(q.example)}`
      : '';

    return `
      <fieldset class="field ${q.type === 'multi' || q.type === 'textarea' || q.id === 1 || q.id === 54 ? 'wide' : ''} ${errors[k] ? 'invalid' : ''}" data-field="${k}">
        ${q.type === 'radio' || q.type === 'multi'
          ? `<div class="field-head-row"><legend>${label}</legend>${countBadge}</div>`
          : `<legend class="sr">${label}</legend><label class="field-label" for="q-${k}">${label}</label>`}
        <p class="field-hint" id="hint-${k}">${hintText}</p>
        ${reuseBannerForField(q, v)}
        ${control}
        ${q.none && !optional ? `<label class="none-option"><input type="checkbox" data-none="${k}" ${isNone ? 'checked' : ''}> ${q.type === 'tel' ? t('Walay numero nga magamit', 'No number available') : t('Dili applicable / wala', 'Not applicable / none')}</label>` : ''}
        ${q.other && (Array.isArray(v) ? v.includes('Other') : v === 'Other')
          ? `<div class="other-box"><label for="q-${k}-other">${t('Isulat ang uban pa', 'Please specify')}</label><input id="q-${k}-other" name="${k}-other" maxlength="${MAX_LENGTHS.other}" value="${e(data[k + '-other'] ?? '')}" aria-describedby="err-${k}-other" autocomplete="off">${errorHtml(k + '-other')}</div>`
          : ''}
        ${errorHtml(k)}
      </fieldset>
    `;
  }

  function valueFor(q) {
    const v = data[q.id];
    if (!v || v.length === 0) return t('Walay tubag', 'Not provided');
    if (v === 'none') return t('Wala / dili applicable', 'None / not applicable');
    const label = (x) => q.options?.find((o) => o.value === x)?.[lang] ?? x;
    return (Array.isArray(v) ? v : [v])
      .map((x) => (x === 'Other' ? `${label(x)}: ${data[q.id + '-other'] ?? ''}` : label(x)))
      .join(', ');
  }

  function review() {
    const reviewSections = sections().filter((s) => !['review', 'consent'].includes(s));
    const splitAt = Math.ceil(reviewSections.length / 2);
    const reviewColumns = [reviewSections.slice(0, splitAt), reviewSections.slice(splitAt)];
    const reviewCard = (s) => `
      <details class="review-section" ${reviewExpanded ? 'open' : ''}>
        <summary>
          <span class="review-head-inline">
            <h2>${title(s)}</h2>
          </span>
        </summary>
        <div class="review-body">
          <dl>
            ${fields(s).map((q, i) => `<div class="${i === 0 ? 'review-first-answer' : ''}"><div><dt>${e(txt(q))}</dt><dd>${e(valueFor(q))}</dd></div>${i === 0 ? `<div class="review-edit-row">${b(icon('edit', 17) + t('Usba', 'Edit'), 'edit:' + s, 'text-button', `aria-label="${t('Usba', 'Edit')} ${title(s)}"`)}</div>` : ''}</div>`).join('')}
          </dl>
        </div>
      </details>`;
    return `
      <div class="review-toolbar">
        <span>${reviewSections.length} ${t('ka section ang pwede i-check', 'sections ready to check')}</span>
        ${b(reviewExpanded ? t('I-collapse tanan', 'Collapse all') : t('I-expand tanan', 'Expand all'), 'toggle-review-all', 'text-button')}
      </div>
      <div class="review-list">
        ${reviewColumns.map((column) => `<div class="review-column">${column.map(reviewCard).join('')}</div>`).join('')}
      </div>
    `;
  }

  function application() {
    const ss = sections();
    const i = ss.indexOf(step);
    const n = requiredQuestions().length;
    const a = answered();
    const groups = subGroupsFor(step);
    const hasMicroSteps = guided && groups.length > 1 && !['review', 'consent'].includes(step);
    const activeGroup = visibleFields();
    const isLastSub = subStep >= groups.length - 1;
    const canTogglePacing = Boolean(MICRO_GROUPS[step] && MICRO_GROUPS[step].length > 1);

    const submitLabel =
      step === 'consent'
        ? t('Kumpirmaha ang demo', 'Confirm demo')
        : step === 'review'
        ? t('Basaha ang deklarasyon', 'Read declaration')
        : hasMicroSteps && !isLastSub
        ? t('Sunod nga pangutana', 'Next question')
        : editing
        ? t('Balik sa review', 'Return to review')
        : t('Padayon', 'Continue');

    const upNextText =
      hasMicroSteps && !isLastSub
        ? `${t('Sunod sa section', 'Next in this section')}: ${t('Bahin', 'Part')} ${subStep + 2} ${t('sa', 'of')} ${groups.length}`
        : step !== 'consent' && step !== 'review' && !editing && ss[i + 1]
        ? `${t('Sunod', 'Up next')}: ${title(ss[i + 1])}`
        : '';

    return `
      <div class="application-shell">
        <div class="app-top">
          <div class="app-breadcrumb">
            ${b(icon('back', 20) + t('Home', 'Home'), 'pause', 'text-button')}
            <span>/</span>
            <strong>${mode === 'practice' ? t('Practice registration', 'Practice registration') : t('Membership demo', 'Membership demo')}</strong>
          </div>
          ${b(icon('clock', 20) + t('Pahuway sa', 'Take a break'), 'pause', 'text-button')}
        </div>

        <div class="progress-card">
          <div class="progress-top">
            <div>
              <span class="step-label">${t('Lakang', 'Step')} ${i + 1} ${t('sa', 'of')} ${ss.length}</span>
              <strong>${title(step)}</strong>
            </div>
            <div class="count"><b>${a}/${n}</b> ${t('required nga natubag', 'required answered')}</div>
          </div>
          <div class="progress-track" role="progressbar" aria-label="${t('Required nga mga pangutana nga natubag', 'Required questions answered')}" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${a}">
            <div class="progress-fill" style="transform:scaleX(${a / Math.max(n, 1)})"></div>
          </div>
          <div class="step-strip" role="navigation" aria-label="${t('Mga lakang sa registration', 'Registration steps')}">
            ${ss
              .map(
                (s, idx) =>
                  `<button type="button" class="step-pill ${complete(s) ? 'is-done' : ''}" data-action="jump:${s}" title="${idx + 1}. ${e(title(s))}" aria-label="${idx + 1}. ${e(title(s))}" ${step === s ? 'aria-current="step"' : ''}></button>`
              )
              .join('')}
          </div>
          <div class="progress-bottom">
            <span>${t('Ang mga tubag magpabilin samtang abli ni nga tab.', 'Answers stay in this tab while it’s open.')}</span>
            ${b(t('Tanang section', 'All sections') + ' ' + icon('chevron', 18), 'sections', 'text-button')}
          </div>
        </div>

        <section class="form-sheet">
          <div class="sheet-heading">
            <div>
              <h1 id="heading" tabindex="-1">${title(step)}</h1>
              <p>${intro(step)}</p>
            </div>
            <div class="sheet-controls">
              ${canTogglePacing
                ? `<div class="pacing-toggle" role="group" aria-label="${t('Layout sa pangutana', 'Question pacing')}">
                    ${b(t('Isa-isa', 'Guided'), 'pacing:guided', 'mode-btn', `aria-pressed="${guided}"`)}
                    ${b(t('Tibuok section', 'Whole section'), 'pacing:all', 'mode-btn', `aria-pressed="${!guided}"`)}
                   </div>`
                : ''}
              ${b(icon('help', 20) + t('Tabang', 'Help'), 'help', 'secondary')}
            </div>
          </div>

          ${hasMicroSteps
            ? `<div class="micro-bar" aria-label="${t('Mga bahin sa section', 'Section parts')}">
                <div class="micro-meta">
                  <span class="micro-pill-label">${t('Bahin', 'Part')} ${subStep + 1} ${t('sa', 'of')} ${groups.length}</span>
                  <span>${t('Dili dungan-dungan: tubaga una ni nga bahin.', 'Focused step: answer just this part first.')}</span>
                </div>
                <div class="micro-dots">
                  ${groups
                    .map(
                      (grp, idx) =>
                        `<button type="button" class="micro-dot ${groupComplete(grp) ? 'is-done' : ''}" data-action="sub:${idx}" aria-current="${idx === subStep ? 'step' : 'false'}" aria-label="${t('Bahin', 'Part')} ${idx + 1}">${groupComplete(grp) && idx !== subStep ? check : idx + 1}</button>`
                    )
                    .join('')}
                </div>
               </div>`
            : ''}

          ${mode === 'practice'
            ? `<div class="practice-bar"><span>${icon('book', 22)} ${t('Practice ra ni. Walay tinuod nga data.', 'Practice mode. No real data.')}</span><div>${b(t('Sample sa section', 'Fill this section'), 'sample', 'secondary')}${b(t('Sample sa tanan', 'Fill all samples'), 'sample-all', 'text-button')}</div></div>`
            : ''}

          <form novalidate>
            <div id="error-summary" class="error-summary" role="alert" tabindex="-1" ${Object.keys(errors).length ? '' : 'hidden'}>
              ${t('Naay tubag nga kinahanglan i-check.', 'Check the highlighted answers below.')}
            </div>
            ${step === 'review'
              ? review()
              : `${step === 'consent' ? declaration() : ''}${stepReuseBanner()}<div class="field-grid ${activeGroup.length === 1 ? 'is-guided-single' : ''}">${activeGroup.map(field).join('')}</div>`}

            <div class="form-actions">
              <div>${b(icon('back', 20) + t('Balik', 'Back'), 'back', 'secondary')}</div>
              <button class="primary next" type="submit">
                ${submitLabel}
                ${step === 'consent' ? check : arrow}
              </button>
            </div>
            ${upNextText ? `<p class="next-cue">${upNextText}</p>` : ''}
          </form>
        </section>
      </div>
    `;
  }

  function done() {
    const np = lastNotificationPreview;
    return `
      <section class="done panel narrow">
        <div class="success-icon" aria-hidden="true">
          <svg viewBox="0 0 80 80" width="80" height="80">
            <circle class="success-ring" cx="40" cy="40" r="33" fill="none" stroke="currentColor" stroke-width="2.5"/>
            <path class="success-tick" d="M24 41l11 11 23-25" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/>
          </svg>
        </div>
        <h1 id="heading" tabindex="-1">${mode === 'practice' ? t('Maayo! Nahuman na ang practice.', 'You finished the practice!') : t('Nahuman na ang demo!', 'Your demo is complete!')}</h1>
        <p>${t('Na-review nimo ang mga tubag ug nahuman ang tanang lakang. Walay aktuwal nga application nga gipadala.', 'You reviewed your answers and completed the steps. No real application was submitted.')}</p>
        <div class="ref-card">
          <small>${t('Sample reference number', 'Sample reference number')}</small>
          <strong>${reference}</strong>
          ${b(icon('copy', 18) + t('Kopyaha', 'Copy reference'), 'copy', 'secondary')}
          <p class="copy-feedback" role="status" aria-live="polite"></p>
        </div>
        ${np
          ? `<div class="notify-preview">
              <h2>${icon('phone', 19)} ${t('Notification readiness (demo preview)', 'Notification readiness (demo preview)')}</h2>
              <p>${np.channels.length
                ? t('Sa live nga sistema, andam ang privacy-safe confirmation (walay health o disability details) para sa:', 'In production, privacy-safe confirmation (omitting health/disability data) is mapped to:')
                : t('Walay cellphone o email nga gihatag — sa live nga sistema i-queue kini para sa barangay focal person follow-up.', 'No mobile or email provided — in production this queues for barangay focal person follow-up.')}</p>
              <div class="notify-chips">
                ${np.channels.length
                  ? np.channels.map((ch) => `<span class="notify-chip">${ch.kind.toUpperCase()}: ${e(ch.masked)}</span>`).join('')
                  : `<span class="notify-chip">${t('Barangay desk follow-up', 'Barangay desk follow-up')}</span>`}
              </div>
              <details>
                <summary>${t('Tan-awa ang sample confirmation message', 'Preview sample confirmation message')}</summary>
                <div class="notify-sample">${e(np.sampleSms)}</div>
              </details>
            </div>`
          : ''}
        <div class="hero-actions">
          ${b(t('Balik sa home', 'Return home'), 'home', 'primary')}
          ${b(t('Sugdi pag-usab', 'Start again'), 'again', 'secondary')}
        </div>
      </section>
    `;
  }

  function dialogBody() {
    if (dialog === 'sections') {
      return `
        <h2 id="dialog-title">${t('Mga section sa registration', 'Registration sections')}</h2>
        <p>${t('Pwede nimo balikan ang bisan unsang section. I-check ang kulang una mahuman.', 'You can revisit any section. Missing answers will be checked before finishing.')}</p>
        <div class="section-list">
          ${sections()
            .map((s, i) =>
              b(
                `<span class="section-number">${complete(s) ? check : i + 1}</span><span>${title(s)}</span><small>${step === s ? t('Karon', 'Current') : complete(s) ? t('Human', 'Complete') : t('Wala pa', 'To do')}</small>`,
                'jump:' + s,
                'section-link',
                step === s ? 'aria-current="step"' : ''
              )
            )
            .join('')}
        </div>
      `;
    }
    if (dialog === 'settings') {
      return `
        <h2 id="dialog-title">${t('Display settings', 'Display settings')}</h2>
        <p>${t('Pilia kung unsay komportable para nimo.', 'Choose what works best for you.')}</p>
        <div class="dialog-buttons">
          ${b(t('Mas dakong text', 'Larger text'), 'large', 'secondary', `aria-pressed="${large}"`)}
          ${b(t('High contrast', 'High contrast'), 'contrast', 'secondary', `aria-pressed="${contrast}"`)}
          ${b(t('Gamayi ang animation', 'Reduce motion'), 'motion', 'secondary', `aria-pressed="${quietMotion}"`)}
        </div>
      `;
    }
    if (dialog === 'pause') {
      return `
        <h2 id="dialog-title">${t('Pahuway sa?', 'Take a break?')}</h2>
        <p>${t('Magpabilin ang tubag samtang abli ni nga tab. Kung i-close o i-refresh, mawala kini.', 'Your answers stay in this tab. Closing or refreshing it will clear them.')}</p>
        <div class="dialog-buttons">
          ${b(t('Balik sa home', 'Return home'), 'leave', 'primary')}
          ${b(t('Padayon sa form', 'Keep going'), 'close', 'secondary')}
        </div>
      `;
    }
    if (dialog === 'clear') {
      return `
        <h2 id="dialog-title">${t('I-clear ang demo?', 'Clear your demo?')}</h2>
        <p>${t('Mawala ang tanang sample answers.', 'All sample answers will be removed.')}</p>
        <div class="dialog-buttons">
          ${b(t('I-clear', 'Clear answers'), 'clear-confirm', 'primary')}
          ${b(t('Cancel', 'Cancel'), 'close', 'secondary')}
        </div>
      `;
    }
    if (dialog === 'confirm') {
      return `
        <h2 id="dialog-title">${t('Humanon na ang demo?', 'Finish this demo?')}</h2>
        <p>${t('Walay data nga ipadala. Makuha nimo ang sample reference number.', 'Nothing will be sent. You’ll receive a sample reference number.')}</p>
        <div class="confirm-summary">
          ${check}
          <div>
            <strong>${t('Kompleto na ang kinahanglan nga mga tubag.', 'All required answers are complete.')}</strong>
            <p>${t('Pwede pa ka mobalik kung naa kay usbon.', 'You can still go back to make a change.')}</p>
          </div>
        </div>
        <div class="dialog-buttons">
          ${b(t('Oo, humanon', 'Yes, finish demo'), 'finish', 'primary')}
          ${b(t('Balik sa form', 'Back to form'), 'close', 'secondary')}
        </div>
      `;
    }
    if (dialog === 'sample') {
      return `
        <h2 id="dialog-title">${t('Gamita ang tanang sample?', 'Fill all sample answers?')}</h2>
        <p>${t('Ilisan niini ang imong practice answers. Dili maapektuhan ang laing demo.', 'This replaces your practice answers, not your separate registration demo.')}</p>
        <div class="dialog-buttons">
          ${b(t('Gamita ang samples', 'Fill sample answers'), 'sample-confirm', 'primary')}
          ${b(t('Cancel', 'Cancel'), 'close', 'secondary')}
        </div>
      `;
    }
    return `
      <h2 id="dialog-title">${t('Naa ra mi para motabang', 'We’re here to help')}</h2>
      <p>${view === 'apply' ? intro(step) : t('Sulayi ang practice una kung gusto ka.', 'Try the practice registration first if you like.')}</p>
      <p>${t('Tan-awa ang sample sa matag field. Pwede magpatabang sa pamilya o sa inyong PWD representative.', 'Look at the example beside each field. You can ask a family member or your PWD representative for help.')}</p>
      ${faqMarkup(lang)}
    `;
  }

  function openDialog(d) {
    clearTimeout(timer);
    toast = '';
    root.querySelector('#toast')?.classList.remove('show');
    returnFocus = document.activeElement;
    dialog = d;
    renderDialog();
  }

  function renderDialog() {
    const node = root.querySelector('#dialog');
    if (node.open) node.close();
    node.innerHTML = `<div class="dialog-inner"><div class="dialog-top">${b(icon('close', 24), 'close', 'tool', `aria-label="${t('Isira', 'Close')}"`)}</div>${dialogBody()}</div>`;
    node.showModal();
    const heading = node.querySelector('#dialog-title');
    heading.setAttribute('tabindex', '-1');
    heading.focus();
  }

  function closeDialog() {
    dialog = '';
    const node = root.querySelector('#dialog');
    if (node?.open) node.close();
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  }

  function render(focus = false) {
    document.documentElement.lang = lang;
    root.className = `site ${view === 'apply' ? 'registration v3' : ''} ${large ? 'large' : ''} ${contrast ? 'contrast' : ''} ${quietMotion ? 'quiet-motion' : ''}`;
    root.innerHTML = `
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
      <main id="main" tabindex="-1">
        ${view === 'home' ? home() : view === 'walk' ? walkthrough() : view === 'done' ? done() : application()}
      </main>
      <footer>
        <div><b>Dumanjug PWD</b><span>${t('Prototype ra ni, dili opisyal nga serbisyo.', 'Prototype, not an official service.')}</span></div>
        ${b(t('Clear demo', 'Clear demo'), 'clear', 'text-button')}
      </footer>
      <dialog id="dialog" aria-labelledby="dialog-title"></dialog>
      <div id="toast" role="status" aria-live="polite" class="toast ${toast ? 'show' : ''}">
        <span class="toast-icon" aria-hidden="true">${check}</span>
        <span class="toast-message">${e(toast)}</span>
      </div>
    `;
    root.querySelector('#dialog').addEventListener('cancel', (ev) => {
      ev.preventDefault();
      closeDialog();
    });
    if (view === 'apply') updateProgress();
    else if (view === 'done') {
      clearTimeout(timer);
      toast = '';
      root.querySelector('#toast')?.classList.remove('show');
    }
    if (focus) {
      window.scrollTo(0, 0);
      root.querySelector('#heading')?.focus({ preventScroll: true });
      const panel = root.querySelector('.form-sheet,.done,.walk-layout,.hero');
      panel?.classList.add('entering', transitionDirection === 'back' ? 'enter-back' : 'enter-forward');
    }
  }

  function recheck() {
    if (!Object.keys(errors).length) return;
    errors = errorsForVisible();
    for (const el of root.querySelectorAll('.inline-error')) {
      const key = el.id.slice(4);
      el.hidden = !errors[key];
      el.textContent = errors[key] ? errText(errors[key]) : '';
    }
    for (const f of root.querySelectorAll('[data-field]')) {
      const key = f.dataset.field;
      f.classList.toggle('invalid', !!errors[key] || !!errors[key + '-other']);
      for (const ctrl of f.querySelectorAll('input,select,textarea')) {
        if (errors[ctrl.name]) ctrl.setAttribute('aria-invalid', 'true');
        else ctrl.removeAttribute('aria-invalid');
      }
    }
    const summary = root.querySelector('#error-summary');
    if (summary) summary.hidden = !Object.keys(errors).length;
  }

  function updateProgress() {
    const a = answered();
    const n = requiredQuestions().length;
    const el = root.querySelector('.count b');
    if (el) el.textContent = `${a}/${n}`;
    const p = root.querySelector('.progress-track');
    if (p) {
      p.setAttribute('aria-valuenow', a);
      p.setAttribute('aria-valuemax', n);
      const fill = p.firstElementChild;
      const next = a / Math.max(n, 1);
      const previous = progressValue;
      fill.style.transform = `scaleX(${next})`;
      if (
        previous !== next &&
        !quietMotion &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        fill.animate
      ) {
        fill.getAnimations().forEach((x) => x.cancel());
        fill.animate(
          [{ transform: `scaleX(${previous})` }, { transform: `scaleX(${next})` }],
          { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
      progressValue = next;
    }
  }

  function filterBarangay(term) {
    barangayQuery = cleanInputValue(term, 'text').slice(0, 60);
    const q = questions.find((x) => x.id === 20);
    const select = root.querySelector('select[name="20"]');
    const status = root.querySelector('#filter-status-20');
    if (!q || !select) return;
    const clean = barangayQuery.trim().toLowerCase();
    const current = data[20] ?? '';
    const filtered = q.options.filter(
      (o) => !clean || o.value.toLowerCase().includes(clean) || o[lang].toLowerCase().includes(clean) || o.value === current
    );
    select.innerHTML = `<option value="">${t('Pagpili…', 'Choose an option…')}</option>${filtered
      .map((o) => `<option value="${e(o.value)}" ${o.value === current ? 'selected' : ''}>${e(o[lang])}</option>`)
      .join('')}`;
    if (status) {
      status.textContent = clean
        ? `${filtered.length} ${t('ka barangay ang nakita', 'matching barangays')}`
        : `${q.options.length} ${t('ka barangay sa Dumanjug', 'barangays in Dumanjug')}`;
    }
  }

  function input(ev) {
    if (view !== 'apply') return;
    const el = ev.target;
    if (el.dataset.filter === '20') {
      filterBarangay(el.value);
      return;
    }
    if (!el.name && !el.dataset.none) return;

    const previousFields = new Set([...root.querySelectorAll('[data-field]')].map((x) => x.dataset.field));
    const hadOther = !!root.querySelector('[name="' + el.name + '-other"]');
    let k = el.name;
    const q = questions.find((x) => String(x.id) === k);
    let rerender = false;

    if (el.dataset.none) {
      k = el.dataset.none;
      data[k] = el.checked ? 'none' : '';
      rerender = true;
    } else if (el.type === 'radio') {
      data[k] = el.value;
      rerender = [1, 15, 28, 37, 38, 48].includes(Number(k));
    } else if (el.type === 'checkbox') {
      const vals = new Set(Array.isArray(data[k]) ? data[k] : []);
      if (el.checked) {
        if (q?.exclusiveNone) {
          if (el.value === 'None') vals.clear();
          else vals.delete('None');
        }
        vals.add(el.value);
      } else {
        vals.delete(el.value);
      }
      data[k] = [...vals];
      rerender = (q?.other && el.value === 'Other') || q?.exclusiveNone || Number(k) === 52;
    } else {
      const fieldType = k.endsWith('-other') ? 'other' : q?.type || 'text';
      data[k] = cleanInputValue(el.value, fieldType);
      if (Number(k) === 30) rerender = true;
    }

    pruneInactive(data);
    if (k !== '54') delete data[54];
    save();

    if (rerender) {
      if (Object.keys(errors).length) errors = errorsForVisible();
      const id = el.id;
      const y = window.scrollY;
      render();
      for (const node of root.querySelectorAll('[data-field]')) {
        if (!previousFields.has(node.dataset.field)) node.classList.add('revealed');
      }
      if (!hadOther) root.querySelector(`[name="${k}-other"]`)?.closest('.other-box')?.classList.add('revealed');
      window.scrollTo(0, y);
      (id ? document.getElementById(id) : root.querySelector(`[data-none="${k}"]`))?.focus({ preventScroll: true });
    } else {
      for (const item of root.querySelectorAll('.pick')) {
        item.classList.toggle('is-selected', item.querySelector('input').checked);
      }
      const badge = root.querySelector(`[data-count-for="${k}"]`);
      if (badge && Array.isArray(data[k])) {
        badge.textContent = `${data[k].length} ${t('napili', 'selected')}`;
      }
      recheck();
      updateProgress();
    }
  }

  function showErrors(s, errs) {
    step = s;
    const key = Object.keys(errs)[0];
    const baseId = Number(key.endsWith('-other') ? key.slice(0, -6) : key);
    const groups = subGroupsFor(s);
    const foundIdx = groups.findIndex((grp) => grp.some((q) => q.id === baseId));
    if (foundIdx >= 0) subStep = foundIdx;
    rememberGuidedSubStep(s, subStep);
    errors = errs;
    save();
    render();
    let el = root.querySelector(`[name="${key}"]`);
    if (el?.disabled) el = root.querySelector(`[data-none="${key}"]`);
    (el || root.querySelector('#error-summary'))?.focus();
    (el || root.querySelector('#error-summary'))?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  function firstInvalid() {
    return sections()
      .filter((s) => !['review', 'consent'].includes(s))
      .find((s) => Object.keys(errorsFor(s, data)).length);
  }

  function submit(ev) {
    ev.preventDefault();
    const groups = subGroupsFor(step);
    const isLastSub = subStep >= groups.length - 1;

    // Validate visible micro-step first
    const visibleErrs = errorsForVisible();
    if (Object.keys(visibleErrs).length) {
      showErrors(step, visibleErrs);
      return;
    }

    // Advance within section micro-steps before jumping to next section
    if (guided && !isLastSub && !['review', 'consent'].includes(step)) {
      move(step, subStep + 1, 'forward');
      return;
    }

    // Full section check before leaving section
    const fullErrs = errorsFor(step, data);
    if (Object.keys(fullErrs).length) {
      showErrors(step, fullErrs);
      return;
    }

    if (step === 'review' || step === 'consent' || editing) {
      const bad = firstInvalid();
      if (bad) {
        editing = false;
        showErrors(bad, errorsFor(bad, data));
        return;
      }
    }
    if (step === 'consent') {
      openDialog('confirm');
      return;
    }
    if (editing) {
      editing = false;
      move('review', 0, 'forward');
      announce(t('Na-update ang tubag.', 'Answers updated.'));
      return;
    }
    const ss = sections();
    const finished = title(step);
    move(ss[ss.indexOf(step) + 1], 0, 'forward');
    announce(`${finished} — ${t('nahuman.', 'complete.')}`);
  }

  function click(ev) {
    const el = ev.target.closest('[data-action]');
    if (!el || !root.contains(el)) return;
    const a = el.dataset.action;

    if (a === 'ceb' || a === 'en') {
      lang = a;
      render();
      root.querySelector(`[data-action="${a}"]`)?.focus();
    } else if (a === 'pacing:guided' || a === 'pacing:all') {
      rememberGuidedSubStep();
      guided = a === 'pacing:guided';
      subStep = guided ? restoredGuidedSubStep(step) : 0;
      errors = {};
      save();
      render();
      root.querySelector(`[data-action="${a}"]`)?.focus({ preventScroll: true });
    } else if (a.startsWith('sub:')) {
      const targetSub = Number(a.slice(4));
      move(step, targetSub);
    } else if (['settings', 'help', 'sections', 'clear'].includes(a)) {
      openDialog(a);
    } else if (a === 'close') {
      closeDialog();
    } else if (['large', 'contrast', 'motion'].includes(a)) {
      if (a === 'large') large = !large;
      else if (a === 'contrast') contrast = !contrast;
      else quietMotion = !quietMotion;
      root.classList.toggle('large', large);
      root.classList.toggle('contrast', contrast);
      root.classList.toggle('quiet-motion', quietMotion);
      if (quietMotion) root.getAnimations?.({ subtree: true }).forEach((x) => x.cancel());
      el.setAttribute('aria-pressed', a === 'large' ? large : a === 'contrast' ? contrast : quietMotion);
    } else if (a === 'start') {
      start('demo');
    } else if (a === 'practice') {
      start('practice');
    } else if (a === 'walk') {
      view = 'walk';
      walk = 0;
      render(true);
    } else if (a.startsWith('walk:')) {
      walk = Number(a.slice(5));
      render(true);
    } else if (a === 'home' || a === 'pause') {
      if (view === 'apply' && Object.keys(data).length) openDialog('pause');
      else {
        save();
        view = 'home';
        render(true);
      }
    } else if (a === 'leave') {
      save();
      closeDialog();
      view = 'home';
      render(true);
    } else if (a === 'back') {
      if (guided && subStep > 0 && !['review', 'consent'].includes(step)) {
        move(step, subStep - 1, 'back');
      } else if (editing) {
        editing = false;
        move('review', 0, 'back');
      } else {
        const ss = sections();
        const i = ss.indexOf(step);
        if (i === 0) {
          if (Object.keys(data).length) openDialog('pause');
          else {
            view = 'home';
            render(true);
          }
        } else {
          const prevStep = ss[i - 1];
          const prevGroups = subGroupsFor(prevStep);
          move(prevStep, Math.max(prevGroups.length - 1, 0), 'back');
        }
      }
    } else if (a.startsWith('jump:') || a.startsWith('edit:')) {
      editing = a.startsWith('edit:');
      if (dialog) closeDialog();
      move(a.split(':')[1], 0);
    } else if (a === 'toggle-review-all') {
      reviewExpanded = !reviewExpanded;
      render();
      root.querySelector('[data-action="toggle-review-all"]')?.focus({ preventScroll: true });
    } else if (a === 'reuse-rep-phone' && step === 'contact' && data[4] && data[4] !== 'none') {
      data[16] = data[4];
      if (!data[17] && data[5] && data[5] !== 'none') data[17] = data[5];
      delete data[54];
      save();
      if (Object.keys(errors).length) errors = errorsForVisible();
      render();
      root.querySelector('[name="16"]')?.focus({ preventScroll: true });
      announce(t('Nakopya na ang numero sa representative.', 'Representative mobile number copied.'));
    } else if (a === 'reuse-rep-address' && step === 'address' && data[7]) {
      data[19] = data[7];
      delete data[54];
      save();
      if (Object.keys(errors).length) errors = errorsForVisible();
      render();
      root.querySelector('[name="19"]')?.focus({ preventScroll: true });
      announce(t('Nakopya na ang address sa representative.', 'Representative address copied.'));
    } else if (a === 'reuse-member-address' && step === 'emergency' && data[19]) {
      data[47] = data[20] ? `${data[19]}, Brgy. ${data[20]}, Dumanjug, Cebu` : data[19];
      delete data[54];
      save();
      if (Object.keys(errors).length) errors = errorsForVisible();
      render();
      root.querySelector('[name="47"]')?.focus({ preventScroll: true });
      announce(t('Nakopya na ang address sa PWD member.', 'Member address copied.'));
    } else if (a === 'reuse-rep-emergency' && step === 'emergency' && isRep() && data[2]) {
      data[43] = data[2];
      if (data[3] && REP_TO_EMERG_REL[data[3]]) data[44] = REP_TO_EMERG_REL[data[3]];
      if (data[4] && data[4] !== 'none') data[45] = data[4];
      if (data[5] && data[5] !== 'none') data[46] = data[5];
      if (data[7]) data[47] = data[7];
      delete data[54];
      save();
      if (Object.keys(errors).length) errors = errorsForVisible();
      render();
      root.querySelector('[name="43"]')?.focus({ preventScroll: true });
      announce(t('Nakopya na ang detalye sa representative. Pwede ra usbon.', 'Representative details copied. You can edit any field.'));
    } else if (a === 'reuse-interests' && step === 'community' && Array.isArray(data[39]) && data[39].length && !data[52]?.length) {
      data[52] = [...data[39]];
      if (data[52].includes('Other') && data['39-other']) data['52-other'] = data['39-other'];
      delete data[54];
      save();
      if (Object.keys(errors).length) errors = errorsForVisible();
      render();
      root.querySelector('[name="52"]')?.focus({ preventScroll: true });
      announce(t('Nakopya na ang imong mga gipili. Pwede ra usbon.', 'Interests copied. You can edit them.'));
    } else if (a === 'sample' && mode === 'practice') {
      const sample = sampleData(data[1] || 'member');
      for (const q of fields(step)) {
        if (q.id === 54) continue;
        data[q.id] = sample[q.id];
        delete data[q.id + '-other'];
      }
      pruneInactive(data);
      delete data[54];
      errors = {};
      save();
      render();
      root.querySelector('#heading')?.focus({ preventScroll: true });
      announce(t('Nabutang na ang sample.', 'Sample answers filled.'));
    } else if (a === 'sample-all' && mode === 'practice') {
      openDialog('sample');
    } else if (a === 'sample-confirm' && mode === 'practice') {
      data = sampleData(data[1] || 'member');
      delete data[54];
      errors = {};
      save();
      closeDialog();
      render();
      root.querySelector('#heading')?.focus({ preventScroll: true });
      announce(t('Nabutang na ang tanang sample.', 'All sample answers filled.'));
    } else if (a === 'finish') {
      const bad = firstInvalid();
      if (bad || Object.keys(errorsFor('consent', data)).length) {
        closeDialog();
        showErrors(bad || 'consent', errorsFor(bad || 'consent', data));
        return;
      }
      reference = 'DEMO-' + Math.random().toString(36).slice(2, 10).toUpperCase();
      lastNotificationPreview = summarizeNotificationPreview(data, lang, reference);
      closeDialog();
      drafts[mode] = { data: {}, step: 'role', subStep: 0 };
      data = {};
      view = 'done';
      completed = true;
      render(true);
    } else if (a === 'clear-confirm') {
      drafts = { demo: { data: {}, step: 'role', subStep: 0 }, practice: { data: {}, step: 'role', subStep: 0 } };
      data = {};
      lastNotificationPreview = null;
      closeDialog();
      view = 'home';
      render(true);
      announce(t('Na-clear na.', 'Demo answers cleared.'));
    } else if (a === 'again') {
      start(mode);
    } else if (a === 'copy') {
      const fallback = () => {
        const node = root.querySelector('.ref-card strong');
        if (!node) return;
        const range = document.createRange();
        range.selectNodeContents(node);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        root.querySelector('.copy-feedback').textContent = t(
          'Napili na ang reference. Kopyaha kini gamit ang imong device.',
          'Reference selected. Use your device’s Copy action.'
        );
      };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(reference)
          .then(() => {
            const note = root.querySelector('.copy-feedback');
            if (!note) return;
            note.textContent = t('Nakopya na ang reference.', 'Reference copied.');
            el.innerHTML = check + t('Nakopya na', 'Copied');
          })
          .catch(fallback);
      } else {
        fallback();
      }
    }
  }

  const leave = (ev) => {
    if (Object.keys(drafts.demo.data).length || Object.keys(drafts.practice.data).length) {
      ev.preventDefault();
      ev.returnValue = '';
    }
  };

  root.addEventListener('click', click);
  root.addEventListener('input', input);
  root.addEventListener('submit', submit);
  window.addEventListener('beforeunload', leave);
  render();

  return () => {
    clearTimeout(timer);
    root.removeEventListener('click', click);
    root.removeEventListener('input', input);
    root.removeEventListener('submit', submit);
    window.removeEventListener('beforeunload', leave);
    root.innerHTML = '';
  };
}
