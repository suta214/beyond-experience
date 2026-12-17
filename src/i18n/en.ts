import { BRAND_NAME } from '../config/brand'
/**
 * English copy — the source dictionary. fr.ts must satisfy the same shape
 * (enforced by the `Dictionary` type), so a missing translation fails the build.
 *
 * Content rules: no invented customer names, statistics, contact details or
 * product claims. Proposed capabilities are labelled as concepts; all
 * operational data is simulated.
 */
const en = {
  meta: {
    langName: 'English',
    switchTo: 'Passer en français',
    concept: 'Concept demonstration',
    simulated: 'Simulated data',
    skipToContent: 'Skip to content',
  },
  nav: {
    home: 'Home',
    solutions: 'Solutions',
    technology: 'Technology',
    intelligence: 'Intelligence',
    about: 'About',
    contact: 'Contact',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    primary: 'Primary navigation',
    progress: 'Page progress',
  },
  intro: {
    skip: 'Skip intro',
    tagline: 'Beyond Banking. Beyond Limits.',
    loading: 'Preparing the experience',
  },
  hero: {
    eyebrow: `${BRAND_NAME} · Experience 3D`,
    line1: 'Beyond Banking.',
    line2: 'Beyond Limits.',
    subtitle: 'Intelligent monitoring. Connected infrastructure. A new perspective on banking operations.',
    ctaPrimary: 'Explore the Experience',
    ctaSecondary: 'Discover Our Technology',
    scroll: 'Scroll to explore',
    dragHint: 'Move your cursor to look around',
    modelNote: 'Interactive 3D model — conceptual design',
  },
  story: {
    eyebrow: 'Technology · The ATM, reimagined',
    title: 'One machine.\nEvery signal.',
    intro: 'Scroll to take the terminal apart — and see how each component becomes a source of operational insight.',
    disclaimer: 'Conceptual illustration. The internal arrangement does not represent a specific ATM model.',
    chapterLabel: 'Chapter',
    of: 'of',
    hotspotHint: 'Select a highlighted module to learn more',
    close: 'Close',
    chapters: [
      {
        key: 'monitoring',
        title: 'ATM Monitoring',
        body: 'Every terminal becomes a continuous source of operational signals — status, events and health, gathered in one place.',
      },
      {
        key: 'transactions',
        title: 'Transaction Supervision',
        body: 'The customer journey starts at the screen. Following each step end-to-end helps reveal anomalies as they emerge, not after.',
      },
      {
        key: 'availability',
        title: 'Equipment Availability',
        body: 'Connectivity modules keep the terminal in contact with supervision, so the readiness of every component stays visible.',
      },
      {
        key: 'incidents',
        title: 'Incident Detection',
        body: 'Look beneath the fascia: dispensers, cassettes, readers and printers each report their condition — and their faults.',
      },
      {
        key: 'maintenance',
        title: 'Preventive Maintenance',
        body: 'Understanding each module individually lets teams plan interventions before a failure interrupts service.',
      },
      {
        key: 'visibility',
        title: 'Operational Visibility',
        body: 'Reassembled, the terminal is one node among many. The next step: seeing the whole network at once.',
      },
    ],
    specsTitle: 'Typical characteristics',
    watchTitle: 'What supervision watches',
    specsNote: 'Illustrative values for this class of terminal, not a specific model.',
    parts: {
      Screen: {
        name: "Touchscreen display",
        body: "The customer interface, where every transaction starts.",
        specs: [{ k: "Display", v: "15-inch class LCD, 4:3, high brightness for lobbies and outdoor use" }, { k: "Input", v: "Touch overlay plus 8 function keys (4 each side)" }, { k: "Privacy", v: "Anti-glare glass with privacy filter" }],
        watch: "Display or touch faults, frozen screen, out-of-service page shown",
      },
      Keypad: {
        name: "Encrypting PIN pad (EPP)",
        body: "Secure PIN entry. The PIN is encrypted inside the keypad itself.",
        specs: [{ k: "Layout", v: "16 stainless-steel keys: 0–9, Cancel, Clear, Enter, function" }, { k: "Security", v: "PIN encrypted in the module, tamper-responsive housing" }, { k: "Accessibility", v: "Tactile dot on key 5, colour-coded function keys" }, { k: "Privacy", v: "Integrated shield against shoulder-surfing and cameras" }],
        watch: "Tamper alarms, key failures, encryption key status",
      },
      CardReader: {
        name: "Card reader & contactless",
        body: "Card acceptance by insertion or tap, with illuminated guidance.",
        specs: [{ k: "Reader", v: "Hybrid reader: EMV chip and magnetic stripe" }, { k: "Contactless", v: "NFC pad for contactless cards and mobile wallets" }, { k: "Protection", v: "Anti-skimming bezel, illuminated entry guide" }],
        watch: "Card jams, retained cards, skimming or fraud alerts",
      },
      ReceiptPrinter: {
        name: "Receipt printer",
        body: "Thermal printer with its paper roll, a frequent source of low-paper alerts.",
        specs: [{ k: "Technology", v: "Direct thermal, 80 mm paper" }, { k: "Paper", v: "Roll with low-paper and paper-out sensors" }, { k: "Option", v: "Cutter and presenter with retract" }],
        watch: "Paper low or out, print-head and jam errors",
      },
      CashDispenser: {
        name: "Cash dispenser",
        body: "Picks, checks, counts and presents notes through a shuttered mouth.",
        specs: [{ k: "Mechanism", v: "Friction pick with double-note detection" }, { k: "Presenter", v: "Motorised shutter with guidance light" }, { k: "Checks", v: "Thickness and length sensors on every note" }],
        watch: "Pick failures, jams, presenter faults, notes not taken",
      },
      CashCassettes: {
        name: "Cash cassettes",
        body: "Lockable note boxes inside the safe. Their fill level decides availability.",
        specs: [{ k: "Configuration", v: "4 cassettes, denomination set per cassette" }, { k: "Capacity", v: "Typically 1,000 to 2,000 notes each" }, { k: "Sensors", v: "Presence, low-level and empty detection" }],
        watch: "Fill levels for replenishment planning, missing or empty cassettes",
      },
      Electronics: {
        name: "PC core",
        body: "The industrial computer that drives every device in the terminal.",
        specs: [{ k: "Platform", v: "Industrial PC with a standard device-control layer" }, { k: "Links", v: "USB and serial connections to each module" }, { k: "Power", v: "Dedicated power supply, optional UPS" }],
        watch: "Heartbeat, temperature, software version and disk health",
      },
      Connectivity: {
        name: "Network & connectivity",
        body: "Keeps the terminal connected to its host and to supervision.",
        specs: [{ k: "Links", v: "Wired Ethernet, with 4G/LTE backup router" }, { k: "Antenna", v: "Roof-mounted antenna puck" }, { k: "Security", v: "Encrypted tunnel to the bank host" }],
        watch: "Link status, latency, switch-over to backup",
      },
      FrontPanel: {
        name: "Front fascia",
        body: "Brushed-metal fascia that holds every customer-facing module.",
        specs: [{ k: "Finish", v: "Brushed metal with ergonomic console" }, { k: "Access", v: "Front service access with key lock" }],
        watch: "Fascia opening events",
      },
      RearPanel: {
        name: "Rear service door",
        body: "Service access for authorised maintenance teams.",
        specs: [{ k: "Access", v: "Locked door with handle" }, { k: "Connections", v: "Power inlet and network port" }],
        watch: "Door opening events, maintenance mode",
      },
      Topper: {
        name: "Illuminated header",
        body: "Backlit header that makes the terminal visible from a distance.",
        specs: [{ k: "Lighting", v: "LED backlit sign" }, { k: "Branding", v: "Interchangeable graphics panel" }],
        watch: "Lighting fault",
      },
      Enclosure: {
        name: "Cabinet",
        body: "The steel structure that holds every module.",
        specs: [{ k: "Build", v: "Steel cabinet with powder-coat finish" }, { k: "Installation", v: "Free-standing, levelling feet, floor anchoring" }],
        watch: "Tilt and vibration sensors (where fitted)",
      },
      Safe: {
        name: "Safe",
        body: "Protected compartment around the cash cassettes.",
        specs: [{ k: "Build", v: "Reinforced steel walls and door" }, { k: "Lock", v: "Combination or electronic lock" }],
        watch: "Safe door opening, lock events",
      },
    },
  },
  ecosystem: {
    eyebrow: 'Connected Ecosystem',
    title: 'From one terminal\nto an entire network.',
    body: 'Each terminal streams its state to a central supervision platform. Select an ATM to inspect its simulated status.',
    listLabel: 'Terminals in this demonstration',
    panelTitle: 'Terminal details',
    selectPrompt: 'Select a terminal on the map or in the list.',
    fields: {
      id: 'Equipment ID',
      status: 'Operational status',
      connectivity: 'Connectivity',
      availability: 'Availability (30 days)',
      incident: 'Incident',
      lastEvent: 'Last event',
      cash: 'Cash level',
    },
    noIncident: 'None open',
    legend: 'Legend',
    hub: 'Supervision platform',
    flows: 'Live data flows',
  },
  status: {
    operational: 'Operational',
    warning: 'Warning',
    offline: 'Offline',
  },
  connectivity: {
    online: 'Online',
    degraded: 'Degraded',
    lost: 'Lost',
  },
  incidents: {
    cashLow: 'Cash cassette level low',
    readerFault: 'Card reader fault',
    latency: 'Network latency above threshold',
    paperLow: 'Receipt paper low',
    connectionLost: 'Connection lost',
    dispenserJam: 'Dispenser jam detected',
    restored: 'Connection restored',
    resolved: 'Incident resolved',
    heartbeat: 'Heartbeat received',
    transaction: 'Transaction completed',
  },
  control: {
    eyebrow: 'Operations Control Center',
    title: 'Where every signal\nbecomes a decision.',
    body: 'Step inside a supervision room built around the network: a video wall for the big picture, workstations for the detail.',
    enter: 'Entering the control center',
    consoleEyebrow: 'Interactive demonstration',
    consoleTitle: 'Monitoring console',
    consoleBody: 'Explore a simulated fleet: filter terminals, acknowledge alerts, resolve incidents — or trigger one yourself.',
    kpis: {
      availability: 'Fleet availability',
      incidents: 'Active incidents',
      online: 'Terminals online',
      activity: 'Events / min',
    },
    filters: {
      all: 'All',
      operational: 'Operational',
      warning: 'Warning',
      offline: 'Offline',
      label: 'Filter terminals by status',
    },
    table: {
      terminal: 'Terminal',
      zone: 'Zone',
      status: 'Status',
      availability: 'Avail.',
      cash: 'Cash',
    },
    alerts: 'Alerts',
    noAlerts: 'No active alerts. All clear.',
    acknowledge: 'Acknowledge',
    acknowledged: 'Acknowledged',
    resolve: 'Resolve',
    network: 'Network activity',
    networkHint: 'Events per interval, last 2 minutes',
    simulate: 'Simulate an incident',
    pause: 'Pause simulation',
    resume: 'Resume simulation',
    zone: 'Zone',
    ago: '{t} ago',
    justNow: 'just now',
    seconds: 's',
    minutes: 'min',
    disclaimer: 'All terminals, identifiers, events and figures in this console are generated in your browser for demonstration purposes.',
  },
  ai: {
    eyebrow: 'Intelligence · Concept',
    title: 'Assisted by intelligence.\nGuided by people.',
    body: 'An exploration of how artificial intelligence could support operations teams — surfacing patterns, anticipating needs and drafting answers, while people stay in charge of decisions.',
    disclaimer: `Exploratory concept. These capabilities illustrate possible directions and are not presented as existing ${BRAND_NAME} products.`,
    hint: 'Select a node to explore a use case',
    proposed: 'Proposed capability',
    useCases: [
      {
        key: 'analysis',
        title: 'Intelligent incident analysis',
        body: 'Group related alerts, highlight probable causes and summarise what happened across terminals.',
      },
      {
        key: 'predictive',
        title: 'Predictive maintenance',
        body: 'Learn from component history to flag modules likely to need attention before they fail.',
      },
      {
        key: 'assistance',
        title: 'Operational assistance',
        body: 'Suggest next steps to operators based on procedures and similar past situations.',
      },
      {
        key: 'reporting',
        title: 'Automated reporting',
        body: 'Draft availability and incident reports automatically, ready for human review.',
      },
      {
        key: 'knowledge',
        title: 'Knowledge assistance',
        body: 'Answer questions in natural language from technical documentation and internal know-how.',
      },
      {
        key: 'decision',
        title: 'Decision support',
        body: 'Compare scenarios — routes, priorities, replenishment — to help teams choose with confidence.',
      },
    ],
  },
  solutions: {
    eyebrow: 'Solutions',
    title: 'Five perspectives on\nbanking operations.',
    body: 'Conceptual solution areas explored in this demonstration.',
    explore: 'Explore',
    items: [
      {
        key: 'monitoring',
        title: 'ATM Monitoring',
        body: 'Continuous visibility of every terminal: device states, events and availability, consolidated in real time.',
        points: ['Device-level status', 'Event timelines', 'Availability tracking'],
      },
      {
        key: 'infrastructure',
        title: 'Banking Infrastructure',
        body: 'A connected view of terminals, branches and networks — understood as one living system.',
        points: ['Network topology', 'Connectivity health', 'Site overview'],
      },
      {
        key: 'incidents',
        title: 'Incident Management',
        body: 'From detection to resolution: prioritise, assign and follow every incident through its lifecycle.',
        points: ['Alert triage', 'Escalation paths', 'Resolution tracking'],
      },
      {
        key: 'intelligence',
        title: 'Operational Intelligence',
        body: 'Turn operational data into trends and indicators that inform planning and service quality.',
        points: ['Trend analysis', 'Service indicators', 'Executive dashboards'],
      },
      {
        key: 'ai',
        title: 'AI-Assisted Operations',
        body: 'A forward-looking concept: assistants that help teams analyse, anticipate and report.',
        points: ['Concept stage', 'Human in the loop', 'Explainable suggestions'],
      },
    ],
  },
  about: {
    eyebrow: 'About',
    title: 'A new perspective on\nbanking operations.',
    body: `${BRAND_NAME} operates in the banking technology and ATM monitoring sector — the world of self-service terminals, the networks that connect them and the teams that keep them running.`,
    conceptTitle: 'About this experience',
    conceptBody: 'This experience is an independent concept, created as a personal initiative to explore how immersive web technology could tell that story. Every figure, identifier and interface shown here is simulated.',
    pillars: [
      { title: 'Visibility', body: 'See the state of every terminal and every link.' },
      { title: 'Reliability', body: 'Anticipate rather than react.' },
      { title: 'Innovation', body: 'Explore what comes next, responsibly.' },
    ],
  },
  closing: {
    line1: 'Connecting Technology.',
    line2: 'Empowering Banking.',
    discover: 'Discover the Solutions',
    contact: 'Contact Us',
  },
  contact: {
    title: 'Get in touch',
    demoNotice: 'Demonstration form — no message is sent and no data leaves your browser. Verified contact details are not included in this concept.',
    name: 'Full name',
    organisation: 'Organisation',
    email: 'Email',
    message: 'Message',
    submit: 'Send (demonstration)',
    successTitle: 'Thank you',
    successBody: 'This is a demonstration: your message was not sent anywhere.',
    close: 'Close',
    required: 'Required',
    invalidEmail: 'Please enter a valid email address',
  },
  footer: {
    tagline: 'Beyond Banking. Beyond Limits.',
    rights: `${BRAND_NAME}. Concept demonstration — not an official website.`,
    data: 'All operational data is simulated.',
    backToTop: 'Back to top',
    explore: 'Explore',
    language: 'Language',
  },
  scenes: {
    loading: 'Loading 3D scene',
    unavailable: '3D view unavailable on this device — content remains fully accessible.',
    error: 'This 3D scene could not be loaded.',
  },
  screen: {
    welcome: 'Welcome',
    insert: 'Please insert your card',
    withdraw: 'Withdrawal',
    balance: 'Balance',
    deposit: 'Deposit',
    more: 'More services',
  },
}

export default en

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Widen<U>[]
    : T extends object
      ? { [K in keyof T]: Widen<T[K]> }
      : T

export type Dictionary = Widen<typeof en>
