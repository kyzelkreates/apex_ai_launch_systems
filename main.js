/* ============================================================
   APEX AI LAUNCH SYSTEMS — MAIN JS v3.0
   Intelligence Engine + Onboarding AI + Auth + TextBee
   ============================================================ */

'use strict';

// ── NAV SCROLL ──
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', window.scrollY > 60));
}

// ── HAMBURGER ──
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = mobileMenu.classList.contains('open');
    mobileMenu.classList.toggle('open', !isOpen);
    hamburger.classList.toggle('open', !isOpen);
    hamburger.setAttribute('aria-expanded', String(!isOpen));
    // Prevent body scroll on mobile when menu open
    document.body.style.overflow = !isOpen ? 'hidden' : '';
  });
  // Close on outside tap
  document.addEventListener('click', e => {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
  // Close on link tap
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
}

// ── NETWORK CANVAS ──
const heroCanvas = document.getElementById('heroCanvas');
if (heroCanvas) {
  const ctx = heroCanvas.getContext('2d');
  let W, H, nodes = [], raf;
  const resize = () => { W = heroCanvas.width = heroCanvas.offsetWidth; H = heroCanvas.height = heroCanvas.offsetHeight; };
  const initNodes = () => { nodes = Array.from({ length: Math.floor((W * H) / 13000) }, () => ({ x: Math.random()*W, y: Math.random()*H, vx:(Math.random()-.5)*.35, vy:(Math.random()-.5)*.35, r:Math.random()*1.8+.6 })); };
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i+1; j < nodes.length; j++) {
        const dx = nodes[i].x-nodes[j].x, dy = nodes[i].y-nodes[j].y, d = Math.sqrt(dx*dx+dy*dy);
        if (d < 140) { ctx.beginPath(); ctx.strokeStyle = `rgba(201,168,76,${(1-d/140)*.12})`; ctx.lineWidth=.7; ctx.moveTo(nodes[i].x,nodes[i].y); ctx.lineTo(nodes[j].x,nodes[j].y); ctx.stroke(); }
      }
    }
    nodes.forEach(n => { ctx.beginPath(); ctx.arc(n.x,n.y,n.r,0,Math.PI*2); ctx.fillStyle='rgba(201,168,76,.35)'; ctx.fill(); n.x+=n.vx; n.y+=n.vy; if(n.x<0||n.x>W)n.vx*=-1; if(n.y<0||n.y>H)n.vy*=-1; });
    raf = requestAnimationFrame(draw);
  };
  window.addEventListener('resize', () => { cancelAnimationFrame(raf); resize(); initNodes(); draw(); });
  resize(); initNodes(); draw();
}

// ── SCROLL REVEAL ──
const revObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); revObs.unobserve(e.target); } });
}, { threshold: 0.08 });
document.querySelectorAll('.card, .industry-card, .process-step, .stat-item, .feature-item, .integration-card, .pricing-card, .security-item, .case-study').forEach(el => {
  el.style.cssText += ';opacity:0;transform:translateY(20px);transition:opacity .55s ease,transform .55s ease';
  revObs.observe(el);
});
document.head.insertAdjacentHTML('beforeend', '<style>.revealed{opacity:1!important;transform:translateY(0)!important}</style>');

// ── DASHBOARD BARS ──
const bars = document.querySelectorAll('#dashBars .chart-bar');
if (bars.length) { let i=0; setInterval(() => { bars.forEach(b=>b.classList.remove('hi')); bars[i%bars.length].classList.add('hi'); i++; }, 1400); }

// ── COUNTER ANIMATION ──
const cntObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, raw = el.getAttribute('data-count');
    if (!raw) return;
    const target = parseInt(raw), suffix = el.textContent.replace(/[0-9,]/g,'');
    let start = null;
    const step = ts => { if(!start)start=ts; const p=Math.min((ts-start)/1800,1), ease=1-Math.pow(1-p,3); el.textContent=Math.floor(ease*target).toLocaleString()+suffix; if(p<1)requestAnimationFrame(step); };
    requestAnimationFrame(step);
    cntObs.unobserve(el);
  });
}, { threshold: .5 });
document.querySelectorAll('[data-count]').forEach(el => cntObs.observe(el));

// ── LINE CHART ──
function drawLineChart(svgId, data, color = '#C9A84C') {
  const svg = document.getElementById(svgId);
  if (!svg || !data || !data.length) return;
  const W = svg.clientWidth||500, H = svg.clientHeight||180;
  const max = Math.max(...data)*1.1||1, min = Math.min(...data)*.9;
  const px = (i) => (i/(data.length-1))*(W-40)+20;
  const py = (v) => H-20 - ((v-min)/(max-min))*(H-40);
  const pts = data.map((v,i)=>`${px(i)},${py(v)}`).join(' ');
  const areapts = `${px(0)},${H-20} ${pts} ${px(data.length-1)},${H-20}`;
  svg.innerHTML = `
    <defs>
      <linearGradient id="lg${svgId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${color}" stop-opacity="0.2"/>
        <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <polygon points="${areapts}" fill="url(#lg${svgId})"/>
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${data.map((v,i)=>`<circle cx="${px(i)}" cy="${py(v)}" r="4" fill="${color}" stroke="#0C0C14" stroke-width="2"/>`).join('')}
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  drawLineChart('revenueChart', [42,58,51,74,68,92,88,115,124,108,142,158]);
  drawLineChart('leadsChart', [8,12,9,15,14,18,16,22,21,25,28,31], '#4A9EFF');
  drawLineChart('pipelineChart', [120,180,145,210,195,260,240,310,290,355,380,420]);
});

// ── CALCULATOR ──
function updateCalc() {
  const emp = +document.getElementById('sl-emp')?.value||0;
  const admin = +document.getElementById('sl-admin')?.value||0;
  const rate = +document.getElementById('sl-rate')?.value||0;
  const software = +document.getElementById('sl-software')?.value||0;
  const wf = (+document.getElementById('sl-workflows')?.value||0)/100;
  const set = (id,v) => { const el=document.getElementById(id); if(el)el.textContent=v; };
  set('v-emp',emp); set('v-admin',admin+'h'); set('v-rate','£'+rate); set('v-software','£'+software.toLocaleString()); set('v-workflows',Math.round(wf*100)+'%');
  const annualAdminCost = emp*admin*52*rate;
  const savedLabour = annualAdminCost*wf*.75;
  const savedSoftware = software*12*.3;
  const totalSavings = savedLabour+savedSoftware;
  const hoursReclaimed = emp*admin*52*wf*.75;
  const productivity = Math.min(Math.round(wf*1.3*100),95);
  const deploymentCost = Math.max(totalSavings*.25,15000);
  const roi = Math.round(((totalSavings-deploymentCost)/deploymentCost)*100);
  const fmt = n => '£'+Math.round(n).toLocaleString();
  set('r-savings',fmt(totalSavings));
  set('r-hours',Math.round(hoursReclaimed).toLocaleString()+' hrs');
  set('r-productivity',productivity+'%');
  const roiEl = document.getElementById('r-roi');
  if(roiEl){roiEl.textContent=roi+'%';roiEl.style.color=roi>0?'var(--success)':'var(--danger)';}
  const rb = document.getElementById('rb-savings');
  if(rb)rb.style.width=Math.min(totalSavings/500000*100,100)+'%';
}
if (document.getElementById('sl-emp')) updateCalc();

// ════════════════════════════════════════════════════════════
//  APEX AI — ULTRA-SMART ONBOARDING INTELLIGENCE ENGINE
// ════════════════════════════════════════════════════════════
const APEX_AI = {

  // Deep AI knowledge base — drives intelligent responses
  intelligence: {
    healthcare: {
      painPoints: ['compliance reporting','patient intake','clinical documentation','GDPR/HIPAA','staff scheduling','referral management'],
      solutions: ['Private AI Compliance Platform','EMR/EHR Intelligence Layer','Patient Intake Automation','Clinical Operations Dashboard'],
      insight: 'Healthcare organisations typically lose 38% of operational capacity to avoidable administrative tasks. Our AI infrastructure recovers that time.',
      roi: '£280K–£650K annual operational value within 12 months'
    },
    legal: {
      painPoints: ['matter workflow','document management','billing accuracy','client communication','compliance','knowledge management'],
      solutions: ['Document Intelligence Platform','Matter & Case Workflow System','Legal AI Operational Hub','Client Communication AI'],
      insight: 'Law firms deploying operational AI see 65% faster matter processing and near-elimination of administrative rework.',
      roi: '£180K–£420K annual efficiency value per deployment'
    },
    finance: {
      painPoints: ['reporting bottlenecks','regulatory compliance','portfolio visibility','manual reconciliation','client reporting'],
      solutions: ['Financial Intelligence Platform','Portfolio Analytics AI','Automated Reporting Engine','Risk Monitoring System'],
      insight: 'Finance teams spend 47% of their time on tasks that AI can handle autonomously — at higher accuracy.',
      roi: '£220K–£800K annual operational value'
    },
    compliance: {
      painPoints: ['regulatory monitoring','audit management','evidence collection','policy management','incident response'],
      solutions: ['Proactive Compliance AI','Audit Automation Platform','Regulatory Intelligence Hub','Policy Management System'],
      insight: 'Compliance organisations deploying AI monitoring move from reactive firefighting to proactive governance in weeks.',
      roi: '£150K–£380K annual value + significant risk reduction'
    },
    'private equity': {
      painPoints: ['portfolio reporting','LP communications','deal flow management','due diligence','performance monitoring'],
      solutions: ['Portfolio Intelligence Platform','LP Reporting Automation','Deal Flow AI System','Operational Due Diligence AI'],
      insight: 'PE firms with AI portfolio intelligence make investment decisions 3x faster with significantly higher data confidence.',
      roi: '£300K–£900K+ annual value across portfolio'
    },
    default: {
      painPoints: ['manual workflows','disconnected systems','reporting overhead','operational inefficiency'],
      solutions: ['Custom AI Operational Platform','Workflow Intelligence System','Enterprise Automation Layer','Organisational Intelligence Hub'],
      insight: 'Organisations deploying private AI infrastructure typically automate 60–80% of manual workflows within 90 days.',
      roi: '£120K–£500K+ annual operational value'
    }
  },

  // Dynamic typing simulation — makes AI feel alive
  typeText(el, text, speed = 18, onDone) {
    el.textContent = '';
    let i = 0;
    const interval = setInterval(() => {
      el.textContent += text[i];
      i++;
      if (i >= text.length) { clearInterval(interval); if (onDone) onDone(); }
    }, speed);
  },

  // AI thinking animation
  showThinking(el) {
    let dots = 0;
    el.innerHTML = '<span style="color:var(--gold)">⬡ Apex AI is analysing</span><span id="thinkDots">...</span>';
    return setInterval(() => { dots=(dots+1)%4; document.getElementById('thinkDots').textContent='.'.repeat(dots+1); }, 300);
  },

  // Calculate lead intelligence score
  scoreFromAnswers(answers) {
    let score = 35;
    const budget = answers.budget_range || '';
    if (budget.includes('500K')) score += 28;
    else if (budget.includes('150K')) score += 20;
    else if (budget.includes('50K')) score += 12;
    else if (budget.includes('10K')) score += 6;
    const urgency = answers.urgency_timeline || '';
    if (urgency === 'Immediately') score += 22;
    else if (urgency.includes('1–3')) score += 15;
    else if (urgency.includes('3–6')) score += 8;
    const size = answers.company_size || '';
    if (size.includes('500+')) score += 10;
    else if (size.includes('101')) score += 8;
    else if (size.includes('26')) score += 5;
    if ((answers.operational_challenges || '').length > 30) score += 5;
    if (answers.industry) score += 3;
    return Math.min(score, 98);
  },

  // Generate hyper-personalised AI recommendations
  generateRecs(answers) {
    const ind = (answers.industry || '').toLowerCase();
    const intel = this.intelligence[ind] || this.intelligence[
      Object.keys(this.intelligence).find(k => ind.includes(k)) || 'default'
    ] || this.intelligence.default;

    const company = answers.company_name || 'your organisation';
    const size = answers.company_size || 'your team';
    const budget = answers.budget_range || 'your budget';
    const ineff = answers.biggest_inefficiencies || 'operational bottlenecks';
    const caps = answers.desired_ai_capabilities || 'AI automation';
    const urgency = answers.urgency_timeline || 'your timeline';

    const score = this.scoreFromAnswers(answers);
    const priority = score >= 80 ? 'HIGH PRIORITY' : score >= 60 ? 'PRIORITY' : 'STANDARD';
    const tier = budget.includes('500K') ? 'Full Enterprise Infrastructure' : budget.includes('150K') ? 'Professional Deployment' : budget.includes('50K') ? 'Operational Deployment' : 'Foundation Deployment';

    return {
      score,
      priority,
      tier,
      headline: `${company} — AI Infrastructure Assessment`,
      summary: `Based on your ${answers.industry || 'industry'} profile and the operational challenges you've described, Apex AI Launch's AI systems identified a significant infrastructure opportunity. ${intel.insight}`,
      recommendations: [
        `${intel.solutions[0]} — Primary system matched to your ${answers.industry || 'operational'} environment`,
        `Automate your identified inefficiency in ${ineff} — typically 60–80% time reduction within 90 days`,
        `Deploy ${caps} capabilities across your ${size} organisation with full data sovereignty`,
        `${intel.solutions[1]} — Secondary infrastructure layer for maximum operational impact`,
        urgency === 'Immediately' ? `Given your immediate timeline, we recommend a rapid-deployment engagement starting within 2 weeks` : `For your ${urgency} timeline, we recommend initiating architecture planning now`,
        `Estimated ROI for ${company}: ${intel.roi}`
      ],
      intel
    };
  },

  // Personalised contextual hints per step
  getContextualHint(stepKey, answers) {
    const hints = {
      company_name: '⬡ Apex AI Launch has deployed AI infrastructure across 10+ industries. Your profile will be matched to sector-specific systems.',
      industry: '⬡ Each industry has distinct operational AI requirements. Our recommendations will be precisely aligned to your sector.',
      company_size: '⬡ Infrastructure scale determines system architecture. We deploy for 5-person teams and 500-person enterprises.',
      operational_challenges: '⬡ The more specific you are, the more precisely our AI can identify your highest-ROI automation opportunities.',
      software_stack: '⬡ We integrate with 150+ enterprise platforms. Understanding your stack reveals immediate connection points.',
      desired_ai_capabilities: `⬡ ${answers.industry ? 'For ' + answers.industry + ' organisations, ' : ''}AI workflow automation typically delivers the fastest initial ROI.`,
      biggest_inefficiencies: '⬡ This is where AI infrastructure typically delivers 60–80% time recovery within the first 90 days.',
      monthly_operational_costs: '⬡ This allows us to calculate your specific ROI projection and recommend the optimal deployment scope.',
      urgency_timeline: `⬡ ${answers.company_name ? answers.company_name + '\'s' : 'Your'} urgency directly influences our recommended deployment approach.`,
      budget_range: '⬡ All Apex AI Launch deployments are scoped individually. This helps us recommend the right tier for your organisation.'
    };
    return hints[stepKey] || '⬡ Our AI is building your personalised infrastructure profile.';
  }
};

// ════════════════════════════════════════════════════════════
//  ONBOARDING MODAL
// ════════════════════════════════════════════════════════════
const STEPS = [
  { key:'company_name', label:'Organisation Profile', q:"What's the name of your organisation?", type:'text', placeholder:'e.g. Hartley Medical Group, Clifton & Partners LLP...' },
  { key:'industry', label:'Industry', q:"Which industry best describes your organisation?", type:'options',
    options:[{icon:'🏥',label:'Healthcare',sub:'NHS, Private Clinics, Medical Networks'},{icon:'⚖️',label:'Legal',sub:'Law Firms, In-House Legal'},{icon:'💰',label:'Finance',sub:'Investment, Banking, FinTech'},{icon:'📋',label:'Compliance',sub:'Regulatory, Risk, Governance'},{icon:'🎯',label:'Executive Coaching',sub:'Coaching, Leadership Consulting'},{icon:'👥',label:'Recruitment',sub:'Agencies, Talent Teams'},{icon:'🔐',label:'Cybersecurity',sub:'Security Firms, MSSP'},{icon:'📈',label:'Private Equity',sub:'PE, Venture, Investment'},{icon:'🚨',label:'Crisis Management',sub:'Crisis Response, Emergency'},{icon:'💎',label:'Luxury Services',sub:'High-end Services, Concierge'}]
  },
  { key:'company_size', label:'Organisation Scale', q:"How large is your organisation?", type:'options',
    options:[{icon:'👤',label:'Solo / Founder',sub:'1–5 people'},{icon:'👥',label:'Small Team',sub:'6–25 people'},{icon:'🏢',label:'SME',sub:'26–100 people'},{icon:'🏛️',label:'Mid-Market',sub:'101–500 people'},{icon:'🌐',label:'Enterprise',sub:'500+ people'},{icon:'🔗',label:'Group / Network',sub:'Multi-entity structure'}]
  },
  { key:'operational_challenges', label:'Operational Challenges', q:"What are your biggest operational challenges right now?", type:'textarea', placeholder:'e.g. Compliance reporting takes 40+ hours weekly. Patient intake is manual and error-prone. No visibility across departments...' },
  { key:'software_stack', label:'Technology Stack', q:"What software and platforms does your organisation currently use?", type:'text', placeholder:'e.g. Salesforce, Microsoft 365, Epic EMR, HubSpot, custom systems...' },
  { key:'desired_ai_capabilities', label:'AI Capabilities', q:"Which AI capabilities would create the most impact for your organisation?", type:'options', multi:true,
    options:[{icon:'⚡',label:'Workflow Automation',sub:'Eliminate manual, repetitive tasks'},{icon:'🧠',label:'Operational Intelligence',sub:'AI insights and analytics'},{icon:'🤖',label:'AI Agents',sub:'Autonomous operational agents'},{icon:'📄',label:'Document AI',sub:'Processing, extraction, routing'},{icon:'📊',label:'Executive Dashboards',sub:'Real-time operational visibility'},{icon:'🔗',label:'System Integration',sub:'Connect all your platforms'}]
  },
  { key:'biggest_inefficiencies', label:'Core Inefficiencies', q:"Where does your team lose the most time each week?", type:'options',
    options:[{icon:'📝',label:'Manual Reporting',sub:'Building reports by hand'},{icon:'✅',label:'Approval Processes',sub:'Slow, disconnected sign-offs'},{icon:'📧',label:'Email & Communications',sub:'Unstructured, high-volume comms'},{icon:'📁',label:'Document Management',sub:'Filing, searching, processing'},{icon:'🔄',label:'Data Entry & Transfer',sub:'Moving data between systems'},{icon:'📞',label:'Client Management',sub:'Tracking interactions manually'}]
  },
  { key:'monthly_operational_costs', label:'Operational Scale', q:"What are your estimated monthly operational costs?", type:'options',
    options:[{icon:'💷',label:'Under £10K/mo',sub:'Early stage'},{icon:'💷',label:'£10K–£50K/mo',sub:'Growing operations'},{icon:'💷',label:'£50K–£200K/mo',sub:'Established operations'},{icon:'💷',label:'£200K–£1M/mo',sub:'Scaling enterprise'},{icon:'💷',label:'£1M+/mo',sub:'Large enterprise'},{icon:'🔒',label:'Confidential',sub:'Prefer not to say'}]
  },
  { key:'urgency_timeline', label:'Deployment Timeline', q:"What's your timeline for deploying AI infrastructure?", type:'options',
    options:[{icon:'🚀',label:'Immediately',sub:'Ready to start within weeks'},{icon:'📅',label:'1–3 Months',sub:'Currently evaluating'},{icon:'🗓️',label:'3–6 Months',sub:'Planning phase'},{icon:'📆',label:'6–12 Months',sub:'Future roadmap'},{icon:'🔍',label:'Exploring',sub:'No fixed timeline yet'}]
  },
  { key:'budget_range', label:'Investment Range', q:"What's your estimated investment range for AI infrastructure?", type:'options',
    options:[{icon:'💷',label:'Under £10K',sub:'Starter deployment'},{icon:'💷',label:'£10K–£50K',sub:'Professional deployment'},{icon:'💷',label:'£50K–£150K',sub:'Enterprise deployment'},{icon:'💷',label:'£150K–£500K',sub:'Full infrastructure'},{icon:'💷',label:'£500K+',sub:'Large-scale enterprise'},{icon:'💬',label:"Let's Discuss",sub:'Prefer to talk first'}]
  },
  { key:'contact', label:'Contact Details', q:"Almost there — where should we send your full AI infrastructure report?", type:'contact' }
];

let step = 0;
const answers = {};
const selected = {};

function openOnboarding() {
  const modal = document.getElementById('onboardingModal');
  if (!modal) return;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  step = 0;
  renderStep(0);
}

function closeOnboarding() {
  const modal = document.getElementById('onboardingModal');
  if (modal) modal.classList.remove('open');
  document.body.style.overflow = '';
}

function renderStep(idx) {
  step = idx;
  const s = STEPS[idx];
  if (!s) return;
  const pct = Math.round(((idx+1)/STEPS.length)*100);
  const el = id => document.getElementById(id);

  el('modalProgress').style.width = pct + '%';
  el('modalStepLabel').textContent = `Step ${idx+1} of ${STEPS.length} — ${s.label}`;
  el('modalBack').style.display = idx > 0 ? 'flex' : 'none';
  el('modalNext').textContent = idx >= STEPS.length-1 ? '⬡ Generate My AI Report →' : 'Continue →';

  // Contextual hint — AI-driven
  const hint = APEX_AI.getContextualHint(s.key, answers);
  el('modalAiHint').textContent = hint;

  let html = `<div class="modal-question">${s.q}</div>`;

  // Show AI personalisation after step 2
  if (idx >= 2 && answers.company_name) {
    html += `<div style="display:flex;align-items:center;gap:.5rem;margin-bottom:1rem;font-size:.78rem;color:var(--gold);background:rgba(201,168,76,.06);border:1px solid rgba(201,168,76,.15);border-radius:8px;padding:.5rem .85rem">
      <span>⬡</span><span id="aiPersonalise">Personalising for ${answers.company_name}${answers.industry ? ' · '+answers.industry : ''}...</span>
    </div>`;
  }

  if (s.type === 'text') {
    html += `<input type="text" class="modal-input" id="mInput" placeholder="${s.placeholder}" value="${answers[s.key]||''}"/>`;
  } else if (s.type === 'textarea') {
    html += `<textarea class="modal-input" id="mInput" rows="5" placeholder="${s.placeholder}">${answers[s.key]||''}</textarea>`;
  } else if (s.type === 'options') {
    html += `<div class="option-grid">`;
    s.options.forEach((opt, i) => {
      const isSel = s.multi ? (selected[s.key]||[]).includes(i) : selected[s.key] === i;
      html += `<div class="option-btn${isSel?' selected':''}" onclick="selectOpt(${idx},'${s.key}',${i},${!!s.multi})">
        <div class="opt-check">${isSel?'✓':''}</div>
        <span class="opt-icon">${opt.icon}</span>
        <div><div class="opt-label">${opt.label}</div><div class="opt-sub">${opt.sub}</div></div>
      </div>`;
    });
    html += `</div>`;
    if (s.multi) html += `<p style="font-size:.72rem;color:var(--text-dimmer);margin-top:.75rem;text-align:center">Select all that apply</p>`;
  } else if (s.type === 'contact') {
    html += `<div style="display:flex;flex-direction:column;gap:.85rem">
      <input class="modal-input" id="c-name" type="text" placeholder="Your full name" value="${answers.contact_name||''}"/>
      <input class="modal-input" id="c-email" type="email" placeholder="Work email address" value="${answers.contact_email||''}"/>
      <input class="modal-input" id="c-phone" type="tel" placeholder="Phone number (optional)" value="${answers.contact_phone||''}"/>
      <p style="font-size:.75rem;color:var(--text-dimmer);text-align:center;line-height:1.6">Your information is confidential. We'll send your AI infrastructure report and contact you to arrange your strategy consultation.</p>
    </div>`;
  }

  el('modalBody').innerHTML = html;

  // Focus input
  const inp = el('mInput') || el('c-name');
  if (inp) {
    inp.focus();
    if (inp.tagName === 'INPUT') inp.addEventListener('keydown', e => { if (e.key === 'Enter') nextStep(); });
  }

  // Animate AI personalisation text
  const aPEl = document.getElementById('aiPersonalise');
  if (aPEl && idx >= 2 && answers.industry) {
    const intel = APEX_AI.intelligence[(answers.industry||'').toLowerCase()] || APEX_AI.intelligence.default;
    APEX_AI.typeText(aPEl, `Matching ${answers.company_name||'your organisation'} to ${answers.industry} AI infrastructure patterns...`, 25);
  }
}

function selectOpt(stepIdx, key, optIdx, multi) {
  const s = STEPS[stepIdx];
  if (multi) {
    if (!selected[key]) selected[key] = [];
    const pos = selected[key].indexOf(optIdx);
    if (pos > -1) selected[key].splice(pos,1); else selected[key].push(optIdx);
    answers[key] = selected[key].map(i => s.options[i].label).join(', ');
  } else {
    selected[key] = optIdx;
    answers[key] = s.options[optIdx].label;
    // Auto-advance for single select after brief delay
    setTimeout(() => nextStep(), 380);
    return;
  }
  renderStep(stepIdx);
}

function nextStep() {
  const s = STEPS[step];
  // Save text input
  if (s.type === 'text') { const inp = document.getElementById('mInput'); if(inp) answers[s.key] = inp.value.trim(); }
  if (s.type === 'textarea') { const inp = document.getElementById('mInput'); if(inp) answers[s.key] = inp.value.trim(); }
  if (s.type === 'contact') {
    answers.contact_name = document.getElementById('c-name')?.value.trim() || '';
    answers.contact_email = document.getElementById('c-email')?.value.trim() || '';
    answers.contact_phone = document.getElementById('c-phone')?.value.trim() || '';
  }
  if (step >= STEPS.length - 1) { showAIResults(); return; }
  renderStep(step + 1);
}

function prevStep() { if (step > 0) renderStep(step - 1); }

// ── AI RESULTS SCREEN ──
async function showAIResults() {
  const modal = {
    body: document.getElementById('modalBody'),
    progress: document.getElementById('modalProgress'),
    stepLabel: document.getElementById('modalStepLabel'),
    back: document.getElementById('modalBack'),
    next: document.getElementById('modalNext'),
    hint: document.getElementById('modalAiHint')
  };

  modal.progress.style.width = '100%';
  modal.stepLabel.textContent = 'Apex AI Launch AI — Generating Intelligence Report';
  modal.back.style.display = 'none';
  modal.next.style.display = 'none';
  modal.hint.textContent = '';

  // Thinking animation
  modal.body.innerHTML = `
    <div style="text-align:center;padding:2rem">
      <div style="font-size:3rem;margin-bottom:1rem;animation:spin 2s linear infinite;display:inline-block">⬡</div>
      <div id="aiThinkingText" style="font-size:1rem;color:var(--gold);font-family:'Space Grotesk',sans-serif;margin-bottom:.5rem">Analysing your operational profile...</div>
      <div style="font-size:.8rem;color:var(--text-dimmer)" id="aiThinkingSub">Processing ${Object.keys(answers).length} data points</div>
      <div style="height:3px;background:var(--glass-border);border-radius:2px;margin:1.5rem auto;max-width:300px;overflow:hidden">
        <div id="aiProgressBar" style="height:100%;background:linear-gradient(90deg,var(--gold-dark),var(--gold));border-radius:2px;width:0%;transition:width .4s"></div>
      </div>
    </div>`;

  // Simulated AI thinking sequence
  const thinkSteps = [
    [20, 'Matching industry patterns...'],
    [40, 'Identifying automation opportunities...'],
    [60, 'Calculating ROI projections...'],
    [78, 'Selecting optimal infrastructure tier...'],
    [92, 'Generating personalised recommendations...'],
    [100, 'Intelligence report complete.']
  ];

  for (const [pct, text] of thinkSteps) {
    await new Promise(r => setTimeout(r, 420));
    const pb = document.getElementById('aiProgressBar');
    const tt = document.getElementById('aiThinkingText');
    if (pb) pb.style.width = pct + '%';
    if (tt) tt.textContent = text;
  }

  await new Promise(r => setTimeout(r, 400));

  const result = APEX_AI.generateRecs(answers);
  const score = result.score;

  // Render results
  modal.body.innerHTML = `
    <div style="text-align:center;margin-bottom:1.5rem">
      <div style="font-size:2.5rem;margin-bottom:.75rem">⬡</div>
      <h3 style="font-size:1.3rem;margin-bottom:.5rem">${result.headline}</h3>
      <div style="display:inline-flex;align-items:center;gap:8px;background:${score>=80?'rgba(61,214,140,.1)':'rgba(201,168,76,.1)'};border:1px solid ${score>=80?'rgba(61,214,140,.25)':'rgba(201,168,76,.25)'};color:${score>=80?'var(--success)':'var(--gold)'};padding:5px 16px;border-radius:100px;font-size:.8rem;font-weight:700;margin-bottom:1rem">
        ⬡ Intelligence Score: ${score}/100 — ${result.priority}
      </div>
      <p style="font-size:.88rem;max-width:480px;margin:0 auto;line-height:1.75">${result.summary}</p>
    </div>
    <div style="background:var(--glass-gold);border:1px solid var(--border);border-radius:12px;padding:1.25rem;margin-bottom:1.25rem">
      <div style="font-size:.7rem;color:var(--gold);font-weight:700;letter-spacing:.12em;text-transform:uppercase;margin-bottom:.85rem">⬡ AI Infrastructure Recommendations</div>
      ${result.recommendations.map((r,i) => `
        <div style="display:flex;gap:.6rem;margin-bottom:.6rem;font-size:.83rem;color:var(--text-dim);align-items:flex-start">
          <span style="color:var(--gold);flex-shrink:0;margin-top:2px">⬡</span>
          <span id="rec${i}"></span>
        </div>`).join('')}
    </div>
    <div style="background:rgba(255,255,255,.02);border:1px solid var(--border-subtle);border-radius:10px;padding:1rem;margin-bottom:1.25rem;text-align:center">
      <div style="font-size:.7rem;color:var(--text-dimmer);margin-bottom:.35rem;text-transform:uppercase;letter-spacing:.1em">Recommended Deployment Tier</div>
      <div style="font-family:'Space Grotesk',sans-serif;font-size:1.1rem;font-weight:700;color:var(--gold)">${result.tier}</div>
    </div>
    <p style="font-size:.82rem;text-align:center;color:var(--text-dimmer);line-height:1.7">
      Your full infrastructure roadmap, custom deployment proposal, and pricing will be delivered during your private strategy consultation.
    </p>
  `;

  // Type each recommendation
  for (let i = 0; i < result.recommendations.length; i++) {
    await new Promise(r => setTimeout(r, 120));
    const recEl = document.getElementById('rec'+i);
    if (recEl) await new Promise(r => APEX_AI.typeText(recEl, result.recommendations[i], 12, r));
  }

  // Wire up next button
  modal.next.style.display = 'flex';
  modal.next.textContent = '⬡ Book My Strategy Call →';
  modal.next.onclick = () => {
    closeOnboarding();
    window.location.href = 'contact.html';
  };

  // Save to localStorage (via admin module if available)
  const ob = {
    company_name: answers.company_name,
    industry: answers.industry,
    operational_challenges: answers.operational_challenges,
    company_size: answers.company_size,
    software_stack: answers.software_stack,
    desired_ai_capabilities: answers.desired_ai_capabilities,
    biggest_inefficiencies: answers.biggest_inefficiencies,
    monthly_operational_costs: answers.monthly_operational_costs,
    urgency_timeline: answers.urgency_timeline,
    budget_range: answers.budget_range,
    contact_name: answers.contact_name,
    contact_email: answers.contact_email,
    contact_phone: answers.contact_phone,
    ai_recommendations: result.recommendations.join('\n'),
    lead_score: score,
    status: 'New'
  };

  if (window.AL) {
    await window.AL.onNewOB(ob);
  } else {
    // Store locally for later sync
    try {
      const pending = JSON.parse(localStorage.getItem('al_pending_ob') || '[]');
      ob.created_at = new Date().toISOString();
      pending.push(ob);
      localStorage.setItem('al_pending_ob', JSON.stringify(pending));
    } catch(e) {}
  }
}

// ── MODAL WIRING ──
document.addEventListener('DOMContentLoaded', () => {
  const mClose = document.getElementById('modalClose');
  const mNext = document.getElementById('modalNext');
  const mBack = document.getElementById('modalBack');
  const mOverlay = document.getElementById('onboardingModal');

  if (mClose) mClose.addEventListener('click', closeOnboarding);
  if (mNext) mNext.addEventListener('click', nextStep);
  if (mBack) mBack.addEventListener('click', prevStep);
  if (mOverlay) mOverlay.addEventListener('click', e => { if (e.target === mOverlay) closeOnboarding(); });
});

// ── CONTACT FORM ──
function handleFormSubmit(e) {
  e.preventDefault();
  const btn = e.target.querySelector('[type="submit"]') || e.target.querySelector('button[class*="btn-gold"]');
  if (btn) { btn.textContent = 'Submitting...'; btn.disabled = true; }

  const data = {};
  new FormData(e.target).forEach((v,k) => data[k] = v);

  // Build lead object
  const lead = {
    name: (data.firstName||'') + ' ' + (data.lastName||''),
    company: data.company || data.organisation || '',
    email: data.email || '',
    phone: data.phone || '',
    industry: data.industry || '',
    company_size: data.company_size || '',
    project_details: data.project_details || data.message || '',
    budget_range: data.budget_range || '',
    urgency: data.urgency || '',
    notes: data.notes || '',
    lead_score: calcContactScore(data),
    status: 'New',
    source: 'Contact Form'
  };

  setTimeout(async () => {
    if (window.AL) await window.AL.onNewLead(lead);
    e.target.style.display = 'none';
    const suc = document.getElementById('formSuccess');
    if (suc) suc.style.display = 'block';
  }, 900);
}

function calcContactScore(data) {
  let score = 45;
  if (data.budget_range?.includes('500K')) score += 28;
  else if (data.budget_range?.includes('150K')) score += 20;
  else if (data.budget_range?.includes('50K')) score += 12;
  if (data.urgency === 'Immediately') score += 18;
  else if (data.urgency?.includes('1–3')) score += 10;
  if (data.company_size?.includes('500')) score += 8;
  if ((data.project_details||'').length > 50) score += 5;
  return Math.min(score, 95);
}

// ── TEXTBEE HELPERS (for non-admin pages) ──
function saveTextBeeConfig() {
  const data = { apiKey: document.getElementById('tb-api-key')?.value, deviceId: document.getElementById('tb-device-id')?.value, phone: document.getElementById('tb-phone')?.value, sender: document.getElementById('tb-sender')?.value || 'Apex AI Launch' };
  localStorage.setItem('al_textbee', JSON.stringify(data));
  const s = document.getElementById('tb-status');
  if (s) { s.style.color='var(--success)'; s.textContent='✓ Configuration saved'; }
}

// ── ACCORDION ──
document.querySelectorAll('.accordion-item').forEach(item => {
  item.querySelector('.accordion-header')?.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

// ── ADMIN SIDEBAR (mobile toggle) ──
document.addEventListener('DOMContentLoaded', () => {
  const sidebar = document.getElementById('adminSidebar');
  const adminMain = document.getElementById('adminMain');
  if (!sidebar) return;

  // Create mobile toggle button
  const togBtn = document.createElement('button');
  togBtn.id = 'sidebarToggle';
  togBtn.innerHTML = '☰';
  togBtn.setAttribute('aria-label', 'Toggle sidebar');
  togBtn.style.cssText = 'display:none;position:fixed;top:1rem;left:1rem;z-index:400;background:var(--dark2);border:1px solid var(--border);border-radius:9px;width:40px;height:40px;color:var(--text);font-size:1.1rem;cursor:pointer;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(0,0,0,.4)';
  document.body.appendChild(togBtn);

  // Create overlay
  const overlay = document.createElement('div');
  overlay.id = 'sidebarOverlay';
  overlay.style.cssText = 'display:none;position:fixed;inset:0;z-index:299;background:rgba(0,0,0,.5);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)';
  document.body.appendChild(overlay);

  function showToggle() {
    const isMobile = window.innerWidth < 1025;
    togBtn.style.display = isMobile ? 'flex' : 'none';
  }
  showToggle();
  window.addEventListener('resize', showToggle);

  togBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.style.display = sidebar.classList.contains('open') ? 'block' : 'none';
    togBtn.innerHTML = sidebar.classList.contains('open') ? '✕' : '☰';
  });
  overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.style.display = 'none';
    togBtn.innerHTML = '☰';
  });

  // Auto-close sidebar nav items on mobile
  sidebar.querySelectorAll('.admin-nav-item, a').forEach(item => {
    item.addEventListener('click', () => {
      if (window.innerWidth < 1025) {
        sidebar.classList.remove('open');
        overlay.style.display = 'none';
        togBtn.innerHTML = '☰';
      }
    });
  });
});
