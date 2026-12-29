// Shared layout and content for the walkable portfolio.
// Coordinates: +x right, +y up, -z forward (the direction you start facing).

export const PORTFOLIO_URL = 'https://kaifan00.github.io/portfolio/';

export const LAYOUT = {
  eyeHeight: 1.65,
  radius: 0.42,
  speed: 3.6,
  sprint: 6.0,
  start: { x: 0, z: 7.5, yaw: 0 },
  // Walkable rectangles overlap slightly at doorways so the player can cross them.
  spaces: [
    { id: 'corridor', name: 'THE CORRIDOR', x0: -3, x1: 3, z0: -14, z1: 10 },
    { id: 'archive', name: 'THE ARCHIVE', x0: -11, x1: -1.8, z0: -8, z1: 0 },
    { id: 'lab', name: 'THE LAB', x0: 1.8, x1: 11, z0: -10, z1: -2 },
    { id: 'hall', name: 'THE HALL', x0: -9, x1: 9, z0: -26, z1: -12 },
  ],
  // Solid props you cannot walk through (x0,x1,z0,z1).
  blockers: [
    { x0: -1.6, x1: 1.6, z0: -19.6, z1: -18.2 }, // central table in the hall
    { x0: -10.6, x1: -9.8, z0: -7.4, z1: -0.6 }, // archive shelving
    { x0: -6.4, x1: -5.6, z0: -4.4, z1: -3.6 },  // archive artifact pedestal
    { x0: 9.8, x1: 10.6, z0: -9.4, z1: -2.6 },   // lab server rack
    { x0: 5.2, x1: 7.6, z0: -7.2, z1: -5.8 },    // lab console desk
  ],
};

export const EXHIBITS = [
  {
    id: 'about',
    no: '01',
    title: 'ABOUT',
    subtitle: 'BUILDING SOFTWARE. MOVING PROJECTS.',
    copy: 'Software engineer and project administrator in Kuching, Malaysia. I work where engineering meets delivery — from the first line of code to the final handover.',
    accent: '#ff9c2b',
    glyph: 'grid',
    link: `${PORTFOLIO_URL}#about`,
    pos: [-2.94, 1.7, 3],
    rotY: Math.PI / 2,
  },
  {
    id: 'experience',
    no: '02',
    title: 'EXPERIENCE',
    subtitle: 'THE JOURNEY',
    copy: 'Project Administrator at Karuna Sarawak managing 30+ website projects, and previously a Software Engineering Intern at PETRONAS Digital building and testing a disaster recovery system.',
    accent: '#8ab4ff',
    glyph: 'steps',
    link: `${PORTFOLIO_URL}#experience`,
    pos: [2.94, 1.7, -2],
    rotY: -Math.PI / 2,
  },
  {
    id: 'toolkit',
    no: '03',
    title: 'TOOLKIT',
    subtitle: 'TOOLS OF THE TRADE',
    copy: 'Project delivery, development, QA, data and design — Asana, OutSystems, JavaScript, Python, Azure DevOps, Tableau, Power BI and Figma.',
    accent: '#a6e3a1',
    glyph: 'bars',
    link: `${PORTFOLIO_URL}#skills`,
    pos: [-2.94, 1.7, -10],
    rotY: Math.PI / 2,
  },
  {
    id: 'projects',
    no: '04',
    title: 'PROJECTS',
    subtitle: '30+ WEBSITES DELIVERED',
    copy: 'Information, e-commerce and corporate sites for SME and government clients — scoping, timelines, budgets and handover across roughly ten concurrent projects.',
    accent: '#7ee8fa',
    glyph: 'archive',
    link: `${PORTFOLIO_URL}#experience`,
    pos: [-10.94, 1.7, -4],
    rotY: Math.PI / 2,
  },
  {
    id: 'reporting',
    no: '05',
    title: 'REPORTING',
    subtitle: 'DATA & STATUS',
    copy: 'Excel, Google Sheets, Tableau and Power BI; automated Asana workflows and AI-assisted summaries that keep stakeholders informed and delivery risks visible.',
    accent: '#ffd166',
    glyph: 'bars',
    link: `${PORTFOLIO_URL}#skills`,
    pos: [-7, 1.7, -7.94],
    rotY: 0,
  },
  {
    id: 'quality',
    no: '06',
    title: 'QUALITY',
    subtitle: 'TEST. VERIFY. SHIP.',
    copy: '20+ functional and design test cases per function, input-validation defect discovery, and issue tracking in Microsoft Azure DevOps.',
    accent: '#ff6f91',
    glyph: 'rings',
    link: `${PORTFOLIO_URL}#skills`,
    pos: [10.94, 1.7, -6],
    rotY: -Math.PI / 2,
  },
  {
    id: 'background',
    no: '07',
    title: 'BACKGROUND',
    subtitle: 'WHERE IT BEGAN',
    copy: 'Bachelor of Computer Science (Software Engineering) with Honours, UNIMAS — First-Class Honours, CGPA 3.80, Dean’s List, Scrum Fundamentals Certified.',
    accent: '#c4a7ff',
    glyph: 'rings',
    link: `${PORTFOLIO_URL}#education`,
    pos: [-8.94, 1.7, -18],
    rotY: Math.PI / 2,
  },
  {
    id: 'contact',
    no: '08',
    title: 'CONTACT',
    subtitle: 'LET’S TALK',
    copy: 'Have something in mind? Reach me at kamilkf1120@gmail.com, or find me on LinkedIn and GitHub.',
    accent: '#ff6f91',
    glyph: 'signal',
    link: `${PORTFOLIO_URL}#contact`,
    pos: [-4.5, 1.7, -25.94],
    rotY: 0,
  },
  {
    id: 'plain',
    no: '09',
    title: 'PLAIN SITE',
    subtitle: 'THE ORIGINAL PORTFOLIO',
    copy: 'The full, fast, text-first portfolio lives outside this little building. Everything here links back to it.',
    accent: '#7ee8fa',
    glyph: 'door',
    link: PORTFOLIO_URL,
    pos: [4.5, 1.7, -25.94],
    rotY: 0,
  },
];
