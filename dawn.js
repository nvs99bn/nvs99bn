const $ = (s) => document.querySelector(s),
  frame = $('#frame'),
  copy = $('#copy'),
  labels = ['Home', 'Projects', 'Experience', 'Ask', 'Contact'];
const data = [
  [
    'Mobile apps',
    'A payment without a receipt',
    'A cashier submits a payment and the connection drops. Did the sale go through?',
    'I worked on employee and retail apps, from mobile attendance and HR approvals to internal chat, QR checkout, reports and payment retries on iOS and Android.',
    'Flutter · Dart · iOS · Android',
    'onexeos employee flutter ios android mobile apps app shop lite retail manager pos employee receipt testflight dark mode retry duplicate webhook failure mobile order cash thanh toan mat mang ban hang',
  ],
  [
    'Platform integrations',
    'What can each platform sync?',
    'Each connection supports a different set of records and fields.',
    'I helped build ERP permissions and inventory. I synced supported data across platforms, including products, images, prices, customers, orders and stock.',
    'React · TypeScript · ERP · APIs',
    'products images prices customers inventory orders accounting stock sync warehouse mapping partner haravan nhanh misa erp tich hop dong bo kho',
  ],
  [
    'Applied AI',
    'Search that understands Vietnamese',
    'People remember a phrase, leave out accents or describe an idea in different words.',
    'I connected an AI chatbot to CRM records and built Vietnamese document search. I later added answer quality checks, handoff to staff and AI usage reports.',
    'Python · RAG · Embeddings · NATS',
    'chatbot llm agent search documents vietnamese ai rrf keyword vector tim kiem tieng viet tri tue nhan tao',
  ],
  [
    'AWS & cloud',
    'How did my cloud work evolve?',
    'File storage, background processing, scheduling and service migrations.',
    'I worked on Cognito sign-in, IAM policies, Lambda APIs, S3 uploads and DynamoDB indexing. I connected SQS workers, scheduled work with EventBridge and checked order sync using Step Functions.',
    'Lambda · S3 · DynamoDB · SQS',
    'aws s3 dynamodb sqs lambda sts iam step functions stepfunctions api gateway cloudformation amplify cloud cognito eventbridge serverless queue migration nats minio billing cloudflare dns devops',
  ],
  [
    'MCP for ERP',
    'What can an assistant change?',
    'An ERP user may want an assistant to read records without changing them.',
    'I built MCP tools for HR, orders, inventory, accounting and integrations. I carried user permissions into each session, logged tool calls and linked revocation to ERP access.',
    'MCP · Python · React',
    'permissions authentication consent audit log tool calling quyen noi dung',
  ],
  [
    'Manufacturing',
    'Which serial belongs to this finished unit?',
    'A repair starts with a finished serial, but the original component has its own number.',
    'I built production stock entries and unit conversions, tracked scrap and yield loss, and linked component serials to finished units. I also worked on BOM approvals and material planning.',
    'Manufacturing ERP · BOM · MRP',
    'manufacturing production factory repair serial traceability bom mrp san xuat dinh muc vat tu',
  ],
  [
    'HR & payroll',
    'What changed after attendance was confirmed?',
    'A late overtime entry can change a confirmed timesheet.',
    'I integrated attendance devices from multiple vendors, synced shift assignments and flagged missing clock entries. I also worked on payroll approvals and payslip exports.',
    'HR · Attendance · Payroll',
    'payroll hr human resources attendance payroll roster overtime salary employee shift nhan su cham cong luong ca lam',
  ],
  [
    'Internal chat',
    'Can teammates see a file without leaving chat?',
    'Teams share files and need to know when colleagues are away.',
    'I built internal chat across web and mobile, from department channels, search and notifications to pinned messages, unread summaries, away replies and in-chat file previews.',
    'Team chat · Web · Mobile',
    'internal chat messaging away auto reply preview files noi bo tin nhan vang mat',
  ],
  [
    'Working together',
    'Location and availability',
    'Based in Bắc Ninh, Vietnam (UTC+7). I’m open to on-site, hybrid or remote roles in Hanoi. Elsewhere in Vietnam, I prefer remote work but can consider exceptional offers. For international roles, I work fully remotely from Vietnam.',
    'Based in Bắc Ninh, Vietnam (UTC+7). I’m open to on-site, hybrid or remote roles in Hanoi. Elsewhere in Vietnam, I prefer remote work but can consider exceptional offers. For international roles, I work fully remotely from Vietnam.',
    'Vietnam · UTC+7 · GitHub @nvs99bn',
    'freelance hire contact availability location timezone price rate contract remote lien he thue lam viec tu xa',
  ],
];
// Ordered by the earliest substantiated contribution to each area, not a launch date.
const timeline = [
  [3, 'AWS', 'May 2023'],
  [1, 'Sync', 'Jan 2024'],
  [2, 'AI', 'May 2025'],
  [5, 'Production', 'Mar 2026'],
  [6, 'HR', 'Apr 2026'],
  [0, 'Mobile', 'Aug 2026'],
  [4, 'MCP', 'Oct 2026'],
  [7, 'Chat', 'Nov 2026'],
];
const projectDate = Object.fromEntries(timeline.map(([id, , date]) => [id, date]));
let current = 0,
  project = timeline[0][0],
  year = 0,
  answer = '',
  session,
  token = 0;
window.still = matchMedia('(prefers-reduced-motion:reduce)').matches;
function motion() {
  const control = $('#pause');
  control.title = window.still ? 'Play animation' : 'Pause animation';
  control.setAttribute('aria-label', control.title);
  control.innerHTML = window.still
    ? '<i class="glyph glyph-play" aria-hidden="true"></i>'
    : '<i class="glyph glyph-pause" aria-hidden="true"></i>';
}
motion();
$('#pause').onclick = () => {
  window.still = !window.still;
  motion();
  window.movePlane(current, true);
};
$('nav').innerHTML =
  labels
    .slice(0, 4)
    .map((l, i) => '<button data-go="' + i + '">' + l + '</button>')
    .join('') +
  '<a href="overview">Quick view</a><button id="share" aria-label="Copy step link" title="Copy step link"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 14l4-4m-5-1 3-3a4.24 4.24 0 0 1 6 6l-3 3M9 9l-3 3a4.24 4.24 0 0 0 6 6l3-3"/></svg><span>Copy step link</span></button>';
const notes = [
  'checkout-retries',
  'platform-sync',
  'vietnamese-search',
  'eventbridge-billing',
  'mcp-permissions',
  'manufacturing',
  'hr-payroll',
  'internal-chat',
];
const work = [
  ['Flutter apps for<br><em>iOS & Android.</em>', 0],
  ['Core ERP<br><em>&amp; sync.</em>', 1],
  ['AI chatbot<br><em>search.</em>', 2],
  ['AWS &amp; cloud<br><em>systems.</em>', 3],
  ['MCP for<br><em>ERP teams.</em>', 4],
  ['From parts to<br><em>finished units.</em>', 5],
  ['From shifts<br><em>to payroll.</em>', 6],
  ['Inside<br><em>team chat.</em>', 7],
];
const jobs = [
  [
    'Retail &amp;<br><em>core ERP.</em>',
    'I started with retail sign-in and orders. In 2024 I helped build the ERP foundation for permissions and inventory. I also started mentoring colleagues as the team grew.',
    'React · Redux-Saga · Python · Elasticsearch',
  ],
  [
    'Building an<br><em>AI chatbot.</em>',
    'I built document retrieval for an AI chatbot, connected conversations to CRM records and improved ERP order mappings and payments.',
    'Python · Embeddings · AWS · SQS',
  ],
  [
    'Manufacturing<br><em>& HR.</em>',
    'I focused on manufacturing and HR, built MCP tools and mobile chat, and improved chatbot search. I review code across all OneXAPIs projects.',
    'Python · AWS · React · Flutter · RAG',
  ],
  [
    'Working with<br><em>teammates.</em>',
    'I joined OneXAPIs in May 2023. Since mid-2024, I’ve helped new developers get up to speed and taken part in interviews.',
    '<a style="text-decoration:underline" href="ticket-workflow">AI ticket workflow <i class="glyph glyph-open" aria-hidden="true"></i></a> · <a style="text-decoration:underline" href="checkout-retries#leadership">Checkout design review <i class="glyph glyph-open" aria-hidden="true"></i></a>',
  ],
];
function tabs(items, type, active) {
  return (
    '<div class="tabs">' +
    items
      .map(
        (l, i) =>
          '<button data-' +
          type +
          '="' +
          i +
          '" aria-pressed="' +
          (active === i) +
          '">' +
          l +
          '</button>',
      )
      .join('') +
    '</div>'
  );
}
function panel(tag, title, desc, stack, buttons) {
  return (
    '<div class="tag">' +
    tag +
    '</div><h2>' +
    title +
    '</h2><p class="desc">' +
    desc +
    '</p><span class="stack">' +
    stack +
    '</span>' +
    buttons
  );
}
const mobileRoutes = ['employee-app', 'retail-pos', 'retail-manager', 'shop-lite'];
const mobileApps = [
  [
    'Shop Lite',
    'I built QR and cash checkout, pending-payment filters, receipt sharing and CSV sales exports in Flutter. I also worked on the iOS and Android app setup.',
  ],
  [
    'Retail Manager',
    'I built the Flutter app foundation for iOS, Android and web, with profit and loss reports, shift and staff views, and system dark mode.',
  ],
  [
    'Retail POS',
    'I built serial and lot selection, sales by weight and package pricing. The Flutter checkout keeps the payment ID on retry so the Python API can recognize a repeat.',
  ],
  [
    'Employee app',
    'OneXEOS brings HR and internal chat together. Employees check shifts, submit requests and catch up on team messages. The app also covers approvals, sales and warehouse tasks.',
  ],
].reverse();
const homeContent = copy.innerHTML;
function layout(i) {
  if (i === 0) return homeContent;
  if (i === 1)
    return panel(
      data[project][0] + ' · From ' + projectDate[project],
      work[project][0],
      project === 0 ? mobileApps[0][1] : data[project][3],
      '<span class="tools">' +
        data[project][4] +
        ' · </span><a style="text-decoration:underline" href="' +
        notes[project] +
        '">Engineering note <i class="glyph glyph-open" aria-hidden="true"></i></a><a class="product" target="_blank" rel="noopener noreferrer" hidden></a>',
      '<div class="tabs project-tabs" role="group" aria-label="Projects in order of my first contribution">' +
        timeline
          .map(
            ([key, label]) =>
              '<button data-project="' +
              key +
              '" aria-pressed="' +
              (key === project) +
              '">' +
              label +
              '</button>',
          )
          .join('') +
        '</div>',
    );
  if (i === 2)
    return panel(
      'Experience / OneXAPIs',
      ...jobs[year],
      tabs(['2023–24', '2025', '2026', 'Team'], 'year', year),
    );
  if (i === 3)
    return (
      '<div class="tag" id="mode">' +
      (session ? 'On-device AI' : 'Local portfolio search') +
      '</div><h2>Ask <em>VSean.</em></h2><p id="answer" class="desc">Search my project notes or choose “Email Sơn” to send me your question.</p><a class="note" id="source" hidden>Read engineering note <i class="glyph glyph-open" aria-hidden="true"></i></a><form><input aria-label="Portfolio question" placeholder="Try “Which apps run on iOS?”" maxlength="160"><button class="round solid" aria-label="Ask question"><i class="glyph glyph-search" aria-hidden="true"></i></button></form>' +
      tabs(['Mobile apps', 'Payroll', 'Internal chat'], 'ask', -1) +
      '<div class="ask-actions"><button class="note" data-message><i class="glyph glyph-mail" aria-hidden="true"></i>Email Sơn</button><button class="note" id="next" data-jump="4">Contact <i class="glyph glyph-next" aria-hidden="true"></i></button></div>'
    );
  return '<div class="tag">Bắc Ninh · Vietnam · UTC+7</div><h2>Let’s work<br><em>together.</em></h2><p>Hanoi — on-site, hybrid or remote. Elsewhere in Vietnam, I prefer remote work but will consider exceptional offers. International roles must be fully remote.</p><div class="actions"><a class="pill solid" href="https://www.linkedin.com/in/s%C6%A1n-nguy%E1%BB%85n-27a12a283/" target="_blank" rel="noopener">LinkedIn <i class="glyph glyph-open" aria-hidden="true"></i></a><a class="pill" href="https://github.com/nvs99bn">GitHub <i class="glyph glyph-open" aria-hidden="true"></i></a><button data-message class="note"><i class="glyph glyph-mail" aria-hidden="true"></i>Email Sơn</button></div><p class="note"><a href="mailto:hello@vsean.dev">hello@vsean.dev</a> · <a href="VSean-CV.pdf">CV (PDF)</a> · <a href="card">Contact card</a> · <a href="engineering" data-library>Architecture Explorer</a> · <a href="blog" data-library>Engineering Journal</a></p>';
}
function closeMenu() {
  $('nav').classList.remove('open');
  $('#menu').setAttribute('aria-expanded', 'false');
}
$('#menu').onclick = () =>
  $('#menu').setAttribute('aria-expanded', $('nav').classList.toggle('open'));
function show(i, sub = false, first = false, start = 0, dir = i >= current ? 1 : -1) {
  if (i < 0 || i >= labels.length) return;
  closeMenu();
  current = i;
  const demo = i === 1 ? projectScenes[project] : i === 2 && year === 3 ? 12 : i === 0 ? 5 : i + 4;
  // Restore only this browser entry. Opening a shared link starts at its own first step.
  const saved = first && history.state?.portfolio;
  if (
    saved &&
    saved.hash === location.hash &&
    saved.id === demo &&
    Number.isInteger(saved.step) &&
    saved.step >= 0 &&
    saved.step < demos[demo].length
  ) {
    start = saved.step;
    if (demo === 6) year = saved.step;
    if (demo === 1) useCatalog = saved.useCatalog === true;
  }
  sceneStep =
    demo === 6 ? year : start === -1 && demo !== 5 ? demos[demo].length - 1 : Math.max(0, start);
  window.movePlane(i, first);
  const fragment =
    i === 2 && year === 3
      ? 'team'
      : i === 1
        ? project === 0 && sceneStep
          ? mobileRoutes[sceneStep]
          : notes[project]
        : labels[i].toLowerCase();
  token++;
  window.paintPortfolioSection(current);
  document
    .querySelectorAll('nav button[data-go]')
    .forEach((b, j) => b.setAttribute('aria-current', i === j));
  // Only measure and duplicate the outgoing section when it will animate.
  const simpleMotion = matchMedia('(pointer: coarse), (max-width: 820px)').matches;
  const previous = !first && !window.still && !simpleMotion ? copy.cloneNode(true) : null;
  if (previous) {
    previous.removeAttribute('id');
    previous.removeAttribute('aria-live');
    previous.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
    previous.inert = true;
    previous.setAttribute('aria-hidden', 'true');
    previous.className = 'depart';
    previous.style.cssText =
      'position:absolute;left:0;top:' +
      copy.offsetTop +
      'px;width:' +
      copy.offsetWidth +
      'px;pointer-events:none';
  }
  // The first home view is already in the HTML.
  if (token > 1 || i !== 0) {
    copy.innerHTML = layout(i);
    copy.scrollTop = 0;
  }

  updateScene(demo, first ? location.hash : '#' + fragment);
  if (simpleMotion && !first && !window.still) {
    copy.getAnimations().forEach((animation) => animation.cancel());
    copy.animate(
      [
        { opacity: 0.65, transform: 'translateY(' + dir * 8 + 'px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 190, easing: 'ease-out' },
    );
  }
  if (previous) {
    document.querySelectorAll('.depart').forEach((x) => x.remove());
    $('main').append(previous);
    previous.animate(
      [
        { opacity: 1 },
        { opacity: 0, transform: 'translateY(' + -dir * 22 + 'px)', filter: 'blur(5px)' },
      ],
      { duration: sub ? 135 : 255, fill: 'forwards' },
    ).onfinish = () => previous.remove();
    copy.getAnimations().forEach((animation) => animation.cancel());
    copy.animate([{ transform: 'scale(.982)' }, { transform: 'none' }], {
      duration: sub ? 360 : 650,
      easing: 'cubic-bezier(.18,.75,.19,1)',
    });
    [...copy.children].forEach((node, j) =>
      node.animate(
        [
          { opacity: 0, filter: 'blur(4px)' },
          { opacity: 1, filter: 'blur(0px)' },
        ],
        {
          duration: sub ? 315 : 570,
          delay: (sub ? 75 : 155) + j * 34,
          easing: 'cubic-bezier(.18,.75,.19,1)',
          fill: 'backwards',
        },
      ),
    );
  }
  if (i === 3) {
    $('#copy form').onsubmit = (e) => {
      e.preventDefault();
      const field = $('#copy input');
      if (!field.value.trim()) {
        field.focus();
        return;
      }
      ask(field.value.trim());
    };
  }
}
let modelPromise;
async function loadLocalModel() {
  const options = { expectedOutputs: [{ type: 'text', languages: ['en'] }] };
  try {
    if ((await LanguageModel.availability(options)) === 'available')
      return await LanguageModel.create(options);
  } catch {}
  return null;
}
const words = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/retries/g, 'retry')
    .match(/[a-z0-9]+/g)
    ?.map((w) => (w.length > 4 ? w.replace(/s$/, '') : w))
    .filter(
      (w) =>
        w.length > 1 &&
        !'how what when can the your you did do in to for is of on and my with are me about have tell'
          .split(' ')
          .includes(w),
    ) || [];
data.push([
  'Team',
  'OneXAPIs',
  'What is my story?',
  'Our development team at OneXAPIs has a flat structure. Since mid-2024, I’ve mentored colleagues and reviewed code across projects.',
  'Experience',
  'lead leadership mentor architecture management assign team teamwork customer support career background collaboration nhom kinh nghiem',
]);
data.push([
  'Education',
  'HUST',
  'Where did you study?',
  'I earned an Engineer’s Degree in Information Technology at Hanoi University of Science and Technology (HUST), cohort K62. I studied for five and a half years.',
  'IT-LTU',
  'education university degree college graduate school study background hoc van truong bach khoa ha noi ky su chuyen nganh tot nghiep',
]);
data.push([
  'Code review',
  'Storefront and Web Builder',
  'What was my role?',
  'I review code across all OneXAPIs projects. My contribution to Storefront and Web Builder was code review.',
  'Review',
  'storefront webbuilder web builder review',
]);
const docs = data.map((d) => new Set(words([d[0], d[4], d[5]].join(' '))));
async function ask(q) {
  let id = ++token;
  const query = q
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const source = $('#source');
  source.textContent = 'Read engineering note';
  if ((await window.followUp?.(q, source, $('#answer'))) || id !== token) return;
  const facts = [
    [
      /\b(daily run|personal projects?|side projects?|du an ca nhan)\b/,
      'I built Daily Run, a Vietnamese daily briefing with a bilingual reading mode, using Cloudflare Workers, Workers AI and KV.',
      document.documentElement.lang === 'vi' ? 'project-daily-run-vi' : 'project-daily-run',
      'Daily Run',
    ],
    [
      /\b(team size|how many (?:people|developers|devs)|how big|interviews?|interviewing|hiring|tuyen dung|phong van|bao nhieu (?:dev|nguoi|thanh vien)|quy mo team)\b/,
      'I work in a flat development team at OneXAPIs. I mentor colleagues and take part in candidate interviews.',
    ],
    [
      /\b(requirements?|customer interviews|gather requirements|yeu cau|lam viec voi khach hang)\b/,
      'I gather requirements directly from customers for HR and manufacturing. My work includes overtime approvals and tracing components for repairs.',
    ],
    [
      /\b(how many (?:businesses|customers|companies)|customer base|bao nhieu (?:doanh nghiep|khach hang))\b/,
      'OneXEOS reports that more than 1,500 businesses use its platform.',
      'https://onexeos.com/vi',
      'OneXEOS',
    ],
    [
      /\b(releases?|ci cd|hotfix|phat hanh)\b/,
      'I automated release checks and release notes across web, API and mobile repositories, with a separate path for urgent fixes.',
      'ticket-workflow',
      'Read about the release process',
    ],
    [
      /\b(tickets?|ai coding|coding agents?|ai workflow|developer workflow|quy trinh dev|tu dong hoa)\b/,
      'I designed a workflow where AI agents implement tickets and attach test results. People approve the specification and make the final acceptance decision.',
      'ticket-workflow',
      'Read the ticket workflow',
    ],
    [
      /\b(product team|outsourc\w*|product development|phat trien san pham)\b/,
      'I work on the OneXAPIs product team. I build ERP features and keep improving them after release, from tracing sync failures to reviewing low-rated chatbot answers.',
    ],
    [
      /^(?:what did you (?:do|build|work on) in |nam |in )?(2024|2025|2026)$/,
      /\b2024\b/.test(query) ? jobs[0][1] : /\b2025\b/.test(query) ? jobs[1][1] : jobs[2][1],
    ],
    [
      /\b(github|git hub)\b(?! actions)/,
      'My GitHub profile is github.com/nvs99bn.',
      'https://github.com/nvs99bn',
      'Open GitHub',
    ],
    [
      /\b(email|e mail|gmail|contact|lien he)\b/,
      'You can email me at hello@vsean.dev.',
      'mailto:hello@vsean.dev',
      'Email Sơn',
    ],
    [
      /\b(cv|resume)\b/,
      'My one-page CV covers product engineering, code review and mentoring at OneXAPIs.',
      'VSean-CV.pdf',
      'Open CV',
    ],
    [
      /\b(english|tieng anh)\b/,
      'I read basic English. I have limited speaking practice and am working on adapting to conversations in English.',
    ],
    [
      /\b(salary expectations?|expected salary|compensation|desired salary|muc luong|luong mong muon|luong ky vong|hourly rate)\b/,
      'I discuss compensation directly based on the role and scope. You can reach me at hello@vsean.dev.',
    ],
    [
      /\b(sql|postgresql|mysql)\b/,
      'My portfolio does not document SQL experience. I can share examples of my work with MongoDB, Redis, DynamoDB and Elasticsearch.',
    ],
    [
      /\b(databases?|co so du lieu|mongodb|dynamodb|redis|elasticsearch)\b/,
      'I reduced MongoDB round trips in chat, worked with Redis caching and Elasticsearch indexing, and connected DynamoDB Streams to SQS.',
    ],
    [
      /\b(tech stack|stack|technologies|skills|cong nghe su dung|ky nang)\b/,
      'I build Python APIs, React and TypeScript interfaces, and Flutter apps. I use AWS for event processing and scheduling.',
    ],
    [
      /\b(years? of experience|how long|join|joined|start date|bao nhieu nam|bat dau|since when|tu khi nao)\b/,
      'I joined OneXAPIs in May 2023 and started mentoring colleagues in mid-2024 as the team grew.',
    ],
    [
      /\b(app store|public apps|published apps)\b/,
      'OneXEOS is available on the App Store. The employee app combines HR and internal chat with sales, approvals and warehouse tasks.',
      'https://apps.apple.com/vn/app/onexeos/id6826167643',
      'View OneXEOS',
    ],
    [
      /\b(testflight|play store|google play)\b/,
      'I worked on iOS staging builds, TestFlight notifications and Android release configuration. I have no verified Google Play link here.',
    ],
    [/\b(store ?front|web ?builder)\b/, data.at(-1)[3]],
    [
      /\b(code reviews?|review code|reviewing code|review projects|projects do you review|duyet code|review nhung du an|ra soat ma)\b/,
      'I review code across all OneXAPIs projects. My contributions to Storefront and Web Builder were limited to code review.',
    ],
    [
      /\b(hust|k62|ltu|education|university|degree|study|college|bach khoa|hoc van|tot nghiep|chuyen nganh)\b/,
      data.at(-2)[3],
    ],
    [
      /\b(remote|remotely|hybrid|onsite|on site|location|based|availability|bac ninh|ha noi|hanoi|tu xa)\b/,
      data[8][2],
    ],
    [
      /\b(leader|leads|lead|leading|leadership|mentor|mentoring|phan cong|lanh dao|truong nhom|huong dan dong nghiep)\b/,
      data[9][3],
      'checkout-retries#leadership',
      'Checkout design review',
    ],
  ].find(([pattern]) => pattern.test(query));
  if (/\b(step ?functions?|cognito|iam|api gateway|cloudformation)\b/.test(query)) {
    $('#answer').textContent = /step ?functions?/.test(query)
      ? 'I used the Step Functions API to list executions and read their inputs. This let me compare order mappings against previous runs without triggering another sync.'
      : /cloudformation/.test(query)
        ? 'I also added deployment checks for CloudFormation stack failures and rollbacks.'
        : 'I handled Cognito sign-in errors and updated IAM policies for DynamoDB tables and SQS dead-letter queues. I also worked on Lambda handlers for API Gateway requests.';
    source.hidden = false;
    source.href = notes[3];
    sceneStep = 0;
    updateScene(projectScenes[3]);
    return;
  }
  if (facts && !/\b(aws|amazon web services|cloud)\b/.test(query)) {
    $('#answer').textContent = facts[1];
    source.hidden = !facts[2];
    if (facts[2]) {
      source.href = facts[2];
      source.textContent = facts[3];
    }
    sceneStep = 0;
    updateScene(7);
    return;
  }
  let scores = docs.map((d) =>
      words(q).reduce((v, w) => v + (d.has(w) ? 1 / docs.filter((x) => x.has(w)).length : 0), 0),
    ),
    best = Math.max(...scores),
    index =
      /\b(ios|android|flutter|retail manager|shop lite|onexeos|employee app|retail pos|testflight)\b/i.test(
        q,
      )
        ? 0
        : /store\s*front|web\s*builder/i.test(q)
          ? data.length - 1
          : scores.indexOf(best);
  if (
    /\b(ung dung di dong|ung dung nhan vien|app nhan vien|ung dung nao|ios|android)\b/.test(query)
  ) {
    index = 0;
    best = 1;
  } else if (/\b(bang luong|tien luong|cham cong|nhan su)\b/.test(query)) {
    index = 6;
    best = 1;
  } else if (
    /\b(aws|amazon web services|cloud|s3|sqs|lambda|eventbridge|cognito|amplify|iam|sts|dynamodb|cloudformation|api gateway|step ?functions?)\b/.test(
      query,
    )
  ) {
    index = 3;
    best = 1;
  }
  if (
    /\b(chat ?bots?|langgraph|langfuse|crm|bot chat|ai bot|rag|vietnamese search|tim kiem tieng viet)\b/.test(
      query,
    )
  ) {
    index = 2;
    best = 1;
  } else if (/\b(chat|messaging|tin nhan)\b/.test(query)) {
    index = 7;
    best = 1;
  }
  if (index === data.length - 1) best = 1;
  $('#answer').textContent = best
    ? data[index][3]
    : 'I don’t have that detail here. Try a project topic or use “Email Sơn” to ask directly.';
  source.hidden = !best || index >= notes.length;
  if (!source.hidden) source.href = notes[index];
  if (best && index < notes.length) {
    sceneStep = 0;
    if (index === 0) {
      sceneStep = /retail manager/i.test(q)
        ? 2
        : /retry|retries|retail pos|payment id/i.test(q)
          ? 1
          : /shop lite/i.test(q)
            ? 3
            : 0;
      if (sceneStep || /onexeos|employee app|picking/i.test(q))
        $('#answer').textContent = mobileApps[sceneStep][1];
    }
    if (index === 0 && (sceneStep || /onexeos|employee app|picking/i.test(q)))
      source.href = notes[0] + '#' + mobileRoutes[sceneStep];
    updateScene(projectScenes[index]);
  }
  if (!best || index >= notes.length) {
    sceneStep = 0;
    updateScene(7);
  }
  if (best && (index === data.length - 1 || index === 0)) return;
  if (document.documentElement.lang === 'vi') return;
  if (best && window.LanguageModel && !session) {
    modelPromise ??= loadLocalModel();
    session = await modelPromise;
    if (id !== token) return;
    if (session) $('#mode').textContent = 'On-device AI';
  }
  if (session && best)
    try {
      const a = await session.prompt(
        'Answer in 35 words or fewer using only these facts: ' +
          data[index].slice(0, 5).join(' ') +
          ' Question: ' +
          q,
      );
      if (token === id && a.length < 235 && document.documentElement.lang === 'en')
        $('#answer').textContent = a;
    } catch {}
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button, .featured a[data-team], .featured a[data-project]');
  if (!b) return;
  const d = b.dataset;
  if (b.tagName === 'A') {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    if (d.team != null) {
      location.hash = 'team';
      return;
    }
  }
  if (d.go != null) enterSection(+d.go);
  if (d.project != null) {
    project = +d.project;
    show(1, current === 1);
    $('[data-project="' + project + '"]').focus({ preventScroll: true });
  }
  if (d.year != null) {
    year = +d.year;
    show(2, true);
    $('[data-year="' + year + '"]').focus({ preventScroll: true });
  }
  if (d.jump != null) show(4);
  if (d.ask != null) {
    $('#copy input').value = b.textContent;
    ask(b.textContent);
  }
});
addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]')) return;
  if (e.key === 'Escape') {
    closeMenu();
    document.activeElement.blur();
  }
  if (e.target.tagName === 'INPUT' || e.altKey || e.ctrlKey || e.metaKey) return;
  let keys = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 };
  if (keys[e.key]) {
    e.preventDefault();
    if (!e.repeat) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
        enterSection(current + keys[e.key], keys[e.key]);
      else navigateGesture(keys[e.key]);
    }
  }
  if (e.key === 'Home') show(0);
  if (e.key === 'End') show(4);
});
// Keep a single gesture on its original surface, even if the scene changes underneath it.
let wheel;
function enterSection(section, dir = 1) {
  if (section === 1) project = timeline.at(dir > 0 ? 0 : -1)[0];
  if (section === 2) year = dir > 0 ? 0 : jobs.length - 1;
  show(section, false, false, dir < 0 ? -1 : 0);
}
function navigateGesture(dir) {
  // Home is a single stop. Experience years are already handled by the year tabs.
  if (activeDemo !== 5 && activeDemo !== 6) {
    const next = sceneStep + dir;
    if (next >= 0 && next < demos[activeDemo].length) {
      setStep(next);
      return;
    }
  }
  if (current === 1) {
    const item = timeline[timeline.findIndex(([id]) => id === project) + dir];
    if (item) {
      project = item[0];
      show(1, true, false, dir < 0 ? -1 : 0, dir);
      return;
    }
  }
  if (current === 2 && jobs[year + dir]) {
    year += dir;
    show(2, true, false, 0, dir);
    return;
  }
  enterSection(current + dir, dir);
}
function scrollable(target, delta) {
  return (
    copy.contains(target) &&
    copy.scrollHeight > copy.clientHeight + 1 &&
    (delta < 0 ? copy.scrollTop > 1 : copy.scrollTop + copy.clientHeight < copy.scrollHeight - 1)
  );
}
addEventListener(
  'wheel',
  (e) => {
    if (
      e.ctrlKey ||
      e.metaKey ||
      document.querySelector('dialog[open], nav.open') ||
      e.target.closest('input,textarea,select')
    )
      return;
    const delta =
      (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) *
      (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? innerHeight : 1);
    if (!delta) return;
    const now = e.timeStamp;
    const dir = Math.sign(delta);
    const gap = wheel ? now - wheel.last : Infinity;
    if (!wheel || gap > 220 || (dir !== wheel.dir && gap > 65)) {
      wheel = {
        last: now,
        dir,
        amount: 0,
        done: false,
        native: scrollable(e.target, delta),
      };
    }
    wheel.last = now;
    if (wheel.native) return;
    e.preventDefault();
    if (wheel.done) return;
    if (dir !== wheel.dir) {
      wheel.amount = 0;
      wheel.dir = dir;
    }
    wheel.amount += Math.abs(delta);
    if (wheel.amount < 44) return;
    wheel.done = true;
    navigateGesture(dir);
  },
  { passive: false },
);
let touch;
addEventListener(
  'touchstart',
  (e) => {
    touch = null;
    if (
      e.touches.length !== 1 ||
      document.querySelector('dialog[open], nav.open') ||
      e.target.closest('input,textarea,select')
    )
      return;
    touch = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      canvas: !!e.target.closest('canvas'),
      canUp: scrollable(e.target, -1),
      canDown: scrollable(e.target, 1),
    };
  },
  { passive: true },
);
addEventListener('touchcancel', () => {
  touch = null;
});
addEventListener(
  'touchend',
  (e) => {
    if (!touch) return;
    const { x, y, canvas, canUp, canDown } = touch;
    touch = null;
    const dx = x - e.changedTouches[0].clientX,
      dy = y - e.changedTouches[0].clientY;
    if (canvas && Math.abs(dy) < Math.abs(dx) * 1.35) return;
    const vertical = Math.abs(dy) > Math.abs(dx);
    if (vertical && document.documentElement.classList.contains('snap')) return;
    if (vertical && (dy > 0 ? canDown : canUp)) return;
    const distance = vertical ? dy : dx;
    if (Math.abs(distance) > 55) navigateGesture(Math.sign(distance));
  },
  { passive: true },
);
const demos = [
  mobileApps.map(([name]) => name),
  [
    'Shop · SKU 07, price, image',
    'Map SKU and price · image unsupported',
    'ERP · SKU 07 and price saved',
  ],
  ['Request overtime', 'Compare both rankings', 'Open the request form'],
  ['S3 · file indexing', 'SQS · background jobs', 'EventBridge · reminders'],
  ['User grants read access', 'Read record · allowed', 'Edit record · blocked'],
  ['Shop → API → ERP', 'Map supported fields', 'Deliver supported records'],
  ['2023–24 · Retail & ERP', '2025 · AI chatbot', '2026 · Manufacturing & HR'],
  ['Ask about a project', 'Match portfolio entries', 'Read the relevant example'],
  ['Discuss a workflow', 'Map the integration', 'Test a working prototype'],
];
const projectScenes = [0, 1, 2, 3, 4, 9, 10, 11];
demos.push(
  ['Part P07 · received', 'Build unit F42 from P07', 'Trace repair back to P07'],
  ['Shift · 08:00 to 16:00', 'Overtime · 2 hours added', 'Earnings · pending approval'],
  ['Away until 14:00', 'Send message · auto-reply', 'Preview shift report in chat'],
  ['Approve ticket scope', 'AI · implement and test', 'Human review · one receipt'],
);
// The header tracks the whole portfolio. The smaller meter tracks one scene.
const routeOrder = [5, ...timeline.map(([id]) => projectScenes[id]), 6, 12, 7, 8].flatMap((id) =>
  id === 5 ? [id] : demos[id].map(() => id),
);
const journey = $('#journey');
journey.setAttribute('aria-valuemax', routeOrder.length);
function updateJourney(id) {
  // Project previews returned by a search still belong to Ask.
  const route = current === 3 ? 7 : id;
  const value = 1 + Math.min(routeOrder.indexOf(route) + sceneStep, routeOrder.lastIndexOf(route));
  journey.setAttribute('aria-valuenow', value);
  journey.classList.toggle('still', window.still);
  journey.style.transform = 'scaleX(' + value / routeOrder.length + ')';
  journey.hidden = false;
}
let useCatalog = false;
$('#target').onclick = () => {
  useCatalog = !useCatalog;
  if (sceneStep === 0) sceneStep = 1;
  updateScene(1);
};
function hostMode(id) {
  $('#target').hidden = id !== 1;
  $('#route strong').hidden = id === 1;
  $('#target').textContent = useCatalog ? 'Catalog' : 'ERP';
  $('#target').setAttribute(
    'aria-label',
    'Switch sync destination to ' + (useCatalog ? 'ERP' : 'Catalog'),
  );

  $('#visual').dataset.demo = id;
  $('#route strong').textContent = id === 5 ? 'VSean Studio' : 'Step ' + (sceneStep + 1) + ' / 3';
}
let sceneStep = 0,
  activeDemo = 5;
const appStore = 'https://apps.apple.com/vn/app/onexeos/id6826167643';
const productPages = {
  0: ['OneXEOS POS', 'diem-ban-pos'],
  2: ['OneXEOS AI', 'nhan-vien-ao-ai'],
  5: ['OneXEOS manufacturing', 'san-xuat'],
  6: ['OneXEOS HR', 'nhan-su-tien-luong'],
  7: ['OneXEOS on the App Store', appStore],
  12: ['OneXEOS on the App Store', appStore],
};

function productLink(link, index) {
  const page = productPages[index];
  link.hidden = !page;
  if (!page) {
    link.removeAttribute('href');
    link.textContent = '';
    return;
  }
  link.href = page[1] === appStore ? appStore : 'https://onexeos.com/vi/he-sinh-thai/' + page[1];
  link.textContent = page[0];
}
function exampleId() {
  if (project === 0) return [12, 0, 8, 9][sceneStep];
  if (project === 3) return [10, 11, 3][sceneStep];
  return project;
}
function updateScene(id, hash = location.hash) {
  if (current === 1) productLink($('#copy .product'), exampleId());

  activeDemo = id;
  if (id === 3 && current === 1) {
    $('#copy .tools').textContent =
      ['S3 · STS · DynamoDB', 'SQS · Lambda · NATS', 'EventBridge · Python'][sceneStep] + ' · ';

    $('#copy .desc').textContent = [
      'I handled Cognito sign-in errors and updated IAM policies. For file storage, I built multipart S3 uploads and a way to rebuild DynamoDB records from stored files.',
      'I connected DynamoDB Streams to SQS, configured batch processing and added dead-letter queues for failed jobs. I later helped move the RAG pipeline to NATS JetStream and MinIO.',
      'For contract billing, I replaced daily scans with EventBridge schedules for each record. I later helped move scheduling into the application. Try changing an invoice due date.',
    ][sceneStep];
  }
  if (id === 1 && current === 1 && sceneStep > 0) {
    $('#copy .desc').textContent =
      sceneStep === 1
        ? 'I worked on warehouse and unit mapping, webhook setup and field transformations across Haravan, Nhanh.vn and MISA AMIS. A destination can accept only some fields.'
        : 'I built a React view to compare source records, transformed requests and partner replies. I also worked on mapping history so operators could restore a previous version.';
  } else if (id === 1 && current === 1) $('#copy .desc').textContent = data[1][3];
  if (current === 1 && [4, 9, 10, 11].includes(id)) {
    const details = {
      4: [
        'I added tools for sales, customer and stock lookups, plus checks for sync failures. I also worked on a read-only accounting connector.',
        'I tested that read-only sessions cannot write. Tool calls are logged, and revoking the ERP session ends access for the assistant.',
      ],
      9: [
        'I worked on unit conversions, stages and stock entries for manufacturing orders. I also tracked scrap and yield loss as materials became finished units.',
        'I linked component serials to finished products so repair teams could trace a returned unit back to its parts. I also worked on reversing serial conversions.',
      ],
      10: [
        'I worked on device attendance sync, missing punches and overtime added after confirmation. Payroll staff can spot edits that require review.',
        'I routed earnings for approval and worked on payslip exports, salary advances and budget reports. Staff can see which process is handling a pay run.',
      ],
      11: [
        'I added scheduled absences with a visible return time. Each sender gets one automatic reply during the absence, even when they send several messages.',
        'I built previews for Office files, Markdown, JSON and tables. I also reduced database calls and deferred loading original media in chat timelines.',
      ],
    };
    $('#copy .desc').textContent = sceneStep === 0 ? data[project][3] : details[id][sceneStep - 1];
  }
  if (id === 2 && current === 1) {
    $('#copy .desc').textContent = [
      'I built Vietnamese document search for an AI chatbot. This English example shows how “apply for overtime” leads to a request form.',
      'The report and request form both match “overtime”. The word “apply” signals intent, so the form ranks first by meaning and second by keyword.',
      'Combining the keyword and vector rankings puts the overtime request form first. Try “overtime report” to see how the result changes.',
    ][sceneStep];
  }
  if (id === 12 && current === 2) {
    $('#copy .desc').textContent = [
      jobs[3][1],
      'Example ticket. A reviewer approves the retry rules. The agent updates Flutter and Python, opens a pull request and attaches test results.',
      'A reviewer checks that four retries produce one receipt and a changed amount is rejected. The reviewer decides whether to accept the change.',
    ][sceneStep];
  }
  if (id === 0 && current === 1) {
    $('#copy h2').innerHTML = [
      'Employee app<br><em>HR & chat.</em>',
      'Retail POS<br><em>Checkout.</em>',
      work[0][0],
      work[0][0],
    ][sceneStep];
    $('#copy .desc').textContent = mobileApps[sceneStep][1];
    $('#copy .tag').textContent = 'Mobile · ' + projectDate[0] + ' / ' + mobileApps[sceneStep][0];
    const link = $('#copy .stack a');
    link.href = notes[0] + '#' + mobileRoutes[sceneStep];
  }
  if (id !== 1) useCatalog = false;
  hostMode(id);
  $('#trace').textContent = id === 5 ? 'Trace a finished unit' : demos[id][sceneStep];
  if (id === 1 && useCatalog && sceneStep > 0)
    $('#trace').textContent =
      sceneStep === 1 ? 'Map SKU, price and image' : 'Catalog · all 3 fields saved';
  const replay = id !== 0 && id !== 5 && id !== 6 && sceneStep === 2;
  const stepButton = $('#step');
  stepButton.textContent =
    id === 5
      ? 'View project'
      : id === 6 && sceneStep === 2
        ? 'Team'
        : id === 0
          ? 'Next app'
          : replay
            ? 'Replay'
            : id === 3
              ? 'Next example'
              : 'Next step';
  stepButton.insertAdjacentHTML(
    'beforeend',
    replay
      ? '<i class="glyph glyph-replay" aria-hidden="true"></i>'
      : '<i class="glyph glyph-next" aria-hidden="true"></i>',
  );
  if (id === 3) {
    $('#route strong').textContent = 'Example ' + (sceneStep + 1) + ' / 3';
  }
  if (id === 0) {
    $('#route strong').textContent = 'App preview ' + (sceneStep + 1) + ' / 4';
  }
  const meter = $('#scene-progress');
  const count = demos[id].length;
  meter.hidden = id === 5;
  meter.setAttribute('aria-valuemax', count);
  meter.setAttribute('aria-valuenow', sceneStep + 1);
  meter.setAttribute(
    'aria-valuetext',
    sceneStep + 1 + ' of ' + count + ' · ' + $('#trace').textContent,
  );
  if (meter.childElementCount !== count)
    meter.replaceChildren(...Array.from({ length: count }, () => document.createElement('i')));
  [...meter.children].forEach((bar, i) => bar.classList.toggle('filled', i <= sceneStep));
  meter.classList.toggle('still', window.still);
  window.currentStage = { id, step: sceneStep, useCatalog };
  updateJourney(id);
  history.replaceState(
    { ...history.state, portfolio: { hash, ...window.currentStage } },
    '',
    hash || location.href,
  );
  dispatchEvent(new CustomEvent('stage', { detail: window.currentStage }));
}
$('#step').onclick = () => {
  if (activeDemo === 5) {
    project = 5;
    show(1);
    return;
  }
  if (activeDemo === 6) return navigateGesture(1);
  setStep((sceneStep + 1) % demos[activeDemo].length);
};
function setStep(next) {
  const direction = next > sceneStep ? 1 : -1;
  sceneStep = next;
  const hash =
    current === 1 && activeDemo === 0
      ? '#' + (sceneStep === 0 ? notes[0] : mobileRoutes[sceneStep])
      : location.hash.split('/')[0];
  updateScene(activeDemo, hash);
  if (!window.still) {
    for (const node of [
      $('#trace'),
      ...(current === 1 || activeDemo === 12 ? [$('#copy .desc')] : []),
    ]) {
      node.animate(
        [
          { opacity: 0.48, transform: 'translateY(' + direction * 5 + 'px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 220, easing: 'ease-out' },
      );
    }
  }
}
function openSection() {
  const [hash, number, targetMode] = location.hash.slice(1).split('/');
  const step = /^[1-3]$/.test(number) ? Number(number) - 1 : 0;
  if (hash === 'platform-sync') useCatalog = targetMode === 'catalog';
  if (hash.startsWith('demo-')) {
    const target = hash.slice(5);
    const awsStep = ['aws-storage', 'aws-queue', 'eventbridge-billing'].indexOf(target);
    if (awsStep >= 0 || mobileRoutes.includes(target) || notes.includes(target)) {
      history.replaceState(null, '', '#' + (awsStep >= 0 ? 'eventbridge-billing' : target));
      openSection();
      if (awsStep > 0) setStep(awsStep);
      const reveal = () => window.openExample(exampleId());
      if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', reveal, { once: true });
      else reveal();
      return;
    }
  }
  if (mobileRoutes.includes(hash)) {
    project = 0;
    show(1, true, true, mobileRoutes.indexOf(hash));
    return;
  }
  if (hash === 'team') {
    year = 3;
    show(2, true, true, step);
    return;
  }
  if (hash === 'experience') year = step;
  if (hash === 'projects') project = timeline[0][0];
  const index = notes.indexOf(hash);
  if (index >= 0) project = index;
  show(
    index >= 0
      ? 1
      : Math.max(
          0,
          labels.findIndex((x) => x.toLowerCase() === hash),
        ),
    false,
    true,
    index >= 0 || hash === 'ask' || hash === 'contact' ? step : 0,
  );
}
addEventListener('hashchange', openSection);
openSection();

// Make horizontal navigation discoverable without blocking the 3D canvas.
(function introduceSwipe() {
  if (!matchMedia('(pointer: coarse)').matches || current !== 0) return;
  const key = 'vsean.swipe-seen';
  try {
    if (localStorage.getItem(key)) return;
  } catch {}
  const tip = document.createElement('div');
  tip.id = 'swipe-tip';
  tip.innerHTML =
    '<span aria-hidden="true">↔</span> <span lang="en">Swipe the text to change steps</span><span lang="vi">Vuốt ngang phần chữ để đổi bước</span>';
  const dismiss = () => {
    clearTimeout(timer);
    tip.remove();
    removeEventListener('pointerdown', dismiss);
    removeEventListener('hashchange', dismiss);
  };
  const timer = setTimeout(() => {
    if (current !== 0 || document.hidden || document.querySelector('dialog[open], nav.open'))
      return dismiss();
    document.querySelector('#visual').append(tip);
    try {
      localStorage.setItem(key, '1');
    } catch {}
    setTimeout(dismiss, 4600);
  }, 950);
  addEventListener('pointerdown', dismiss);
  addEventListener('hashchange', dismiss);
})();
