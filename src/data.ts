export const profile = {
  name: 'Gujjula Naveen Reddy',
  shortName: 'Naveen Reddy',
  title: 'AI Engineer | Full-Stack Developer | Product Engineer',
  description: 'Explore Gujjula Naveen Reddy’s AI engineering projects, full-stack applications, hackathon achievements, technical leadership and product development experience.',
  summary: 'I build AI-powered products that solve real-world problems across healthcare, cybersecurity and enterprise automation. From developing intelligent applications to leading large-scale hackathons, I turn ideas into working products.',
  availability: 'Available for Internships & Collaborations',
  location: 'Hyderabad, India',
  origin: 'https://gujjula-naveen-reddy.vercel.app',
  githubUser: 'Sunrisers25',
  github: 'https://github.com/Sunrisers25',
  linkedin: 'https://linkedin.com/in/gujjula-naveen-reddy',
  email: 'naveenreddy.gujjula3157@gmail.com',
  portrait: '/media/naveen-640.webp',
  resume: '/documents/naveen-reddy-resume.pdf',
  roles: ['AI & ML Engineer', 'Full-Stack Developer', 'Product Engineer', 'Hackathon Winner', 'Technical Mentor', 'Community Leader', 'Entrepreneur']
} as const;

export const education = [
  { title: 'B.Tech CSE (AI & ML)', institution: 'Narsimha Reddy Engineering College', period: '2024–2028', location: 'Hyderabad, India' },
  { title: 'Intermediate, Maths, Physics & Chemistry', institution: 'Sri Chaitanya Junior Kalasala', period: '2022–2024', location: 'Hyderabad, India' }
];

export const categories = ['All', 'Featured', 'AI & ML', 'Full Stack', 'Cybersecurity', 'Generative AI', 'Automation', 'Computer Vision', 'IoT'] as const;
type Category = Exclude<typeof categories[number], 'All' | 'Featured'>;
export type Project = {
  id: string; name: string; domain: string; description: string; status: string;
  categories: Category[]; stack: string[]; featured?: boolean; github?: string;
  demo?: string; video?: string; image?: string; imageLabel?: string;
  problem: string; solution: string; flow: { name: string; detail: string }[];
  features: string[]; decisions: string; limitations: string; next: string;
  contribution?: string; results?: string; sources?: { name: string; url: string }[];
};

const repo = (name: string) => `${profile.github}/${name}`;
const stage = (name: string, detail: string) => ({ name, detail });

export const projects: Project[] = [
  {
    id: 'remote-care', name: 'Remote Care', domain: 'Healthcare AI · Utkarsh 2026', featured: false, status: 'Public repository',
    description: 'Remote patient monitoring and healthcare assistance platform built for the Utkarsh 2026 Swarnandhra Hackathon.',
    categories: ['AI & ML', 'Healthcare', 'Full Stack'],
    stack: ['Python', 'React', 'TypeScript'],
    github: repo('Remote-Care-Swarnandhra-Hackathon'),
    problem: 'Patients in remote areas need continuous health monitoring and timely guidance without frequent hospital visits.',
    solution: 'Provide a remote care interface for tracking patient vitals, alerts, and clinical follow-up.',
    flow: [stage('Vitals intake', 'Collect patient health readings remotely.'), stage('Risk screening', 'Flag abnormal trends for review.'), stage('Care coordination', 'Surface alerts and follow-up actions.')],
    features: ['Remote patient monitoring', 'Health status tracking', 'Hackathon prototype repository'],
    decisions: 'Built as a focused hackathon prototype for Utkarsh 2026.',
    limitations: 'Hackathon prototype; not intended for clinical diagnosis.',
    next: 'Add live sensor integrations and clinician review workflows.'
  },
  {
    id: 'rivicq', name: 'RIVICQ', domain: 'Cybersecurity and AI', featured: true, status: 'Public repository',
    description: 'A governance platform designed to give security teams a central inventory of cryptographic assets and track compliance and remediation work.',
    categories: ['Cybersecurity', 'Automation'], stack: [], github: repo('hwa26-awhd'),
    problem: 'Security teams need to know where cryptographic assets are in use and who owns follow-up work.',
    solution: 'Centralize asset records, security reporting, and remediation status in a governance dashboard.',
    flow: [stage('Asset records', 'Represent approved inventory data and ownership.'), stage('Governance dashboard', 'Organize inventory, compliance status, and report summaries.'), stage('Remediation tracking', 'Record follow-up work and ownership.')],
    features: ['Cryptographic asset inventory', 'Security and compliance reporting', 'AI-assisted report summaries', 'Remediation workflows'],
    decisions: 'The design treats asset inventory and reporting as defensive governance. Its proposed data flow starts from authorized inventory records.',
    limitations: 'This page describes the supplied project brief. Implementation, technology stack, and production status are unconfirmed.',
    next: 'Document the implemented components and share a sanitized workflow demonstration.'
  },
  {
    id: 'campusflow-ai', name: 'CampusFlow AI', domain: 'Multi-agent AI and automation', featured: true, status: 'Public repository',
    description: 'Detects academic scheduling disruptions and coordinates recovery plans for faculty absences, room conflicts, and timetable changes.',
    categories: ['AI & ML', 'Full Stack', 'Generative AI', 'Automation'],
    stack: ['Python', 'FastAPI', 'React', 'TypeScript', 'SQLAlchemy', 'SQLite', 'React Flow'],
    github: repo('CampusFlowAI'), demo: 'https://campus-flow-ai-seven.vercel.app/',
    problem: 'A single faculty absence or resource conflict can disrupt several linked classes and requires coordination across departments.',
    solution: 'Coordinate specialized agents around a recovery workflow and expose the resulting plan through a campus operations interface.',
    flow: [stage('Disruption intake', 'Capture a schedule change or resource conflict.'), stage('Agent coordination', 'Route decisions through scheduling, faculty, and resource agents.'), stage('Recovery plan', 'Coordinate recovery, notifications, and memory.')],
    features: ['Coordinator, Schedule, Faculty, and Resource agents', 'Recovery and Notification agents', 'Memory Manager', 'Recovery workflow visualization'],
    decisions: 'Separate planning responsibilities so scheduling constraints, faculty assignments, and resource decisions have distinct roles.',
    limitations: 'Operational deployments, recovery times, and real-world accuracy are unconfirmed.',
    next: 'Record a recoverable disruption walkthrough and add measured constraint-satisfaction results.'
  },
  {
    id: 'pharmacare-pro', name: 'PharmaCare Pro', domain: 'Healthcare AI', featured: true, status: 'Hackathon prototype',
    description: 'An educational drug-interaction dashboard that simulates graph-based reasoning and presents potential interaction information in an interactive interface.',
    categories: ['AI & ML', 'Full Stack'], stack: ['Next.js', 'React', 'Tailwind CSS', 'TypeScript', 'GNN simulations'],
    github: repo('Drug-Interaction-Checker'), demo: 'https://drug-interaction-checker-pearl.vercel.app/',
    image: '/media/pharmacare.webp', imageLabel: 'Concept illustration',
    problem: 'Comparing several medications at once can make interaction information difficult to interpret.',
    solution: 'Group medication input, simulated interaction logic, and risk presentation into a focused dashboard.',
    flow: [stage('Medication input', 'Collect selected medications through the application interface.'), stage('Simulated graph logic', 'Organize medication relationships using simulated GNN-style logic.'), stage('Dashboard', 'Display interaction information in a reviewable format.')],
    features: ['Medication interaction interface', 'Graph-based simulation', 'Interactive healthcare dashboard'],
    decisions: 'The prototype uses simulated graph logic. A trained graph model and performance evaluation would be separate engineering work.',
    limitations: 'Educational prototype. A trained, clinically validated GNN, diagnostic accuracy, and clinical suitability are undocumented.',
    results: 'The public project repository reports a Top 15 finish at Avinya 2K25. This is a hackathon outcome.',
    next: 'Document data provenance, add independent evaluation, and distinguish reference evidence from simulated outputs.',
    sources: [{ name: 'Avinya certificate', url: '/G.%20Naveen%20Reddy_Avinya2k25%20Top%2015.pdf' }]
  },
  {
    id: 'heart-disease-intelligence', name: 'Heart Disease Risk Intelligence', domain: 'Explainable AI and healthcare', featured: true, status: 'Research prototype',
    description: 'A cardiovascular risk research platform combining machine learning, explanations, an API, and prediction audit logging.',
    categories: ['AI & ML', 'Full Stack', 'Automation'],
    stack: ['Python', 'Scikit-learn', 'FastAPI', 'Streamlit', 'SHAP', 'SQLite', 'PCA', 'SVM'],
    github: repo('heart-disease-risk-intelligence'),
    problem: 'A score alone gives reviewers limited context about the model inputs that influenced a prediction.',
    solution: 'Pair a risk prediction workflow with explanations and an audit trail that can be inspected through an API and dashboard.',
    flow: [stage('Feature inputs', 'Validate cardiovascular feature inputs before inference.'), stage('Model pipeline', 'Preprocess the features and estimate a risk score.'), stage('Explanation and audit', 'Surface explanations and record prediction activity.')],
    features: ['Cardiovascular risk prediction', 'SHAP and counterfactual explanations', 'REST API', 'Prediction audit logging', 'Automated testing'],
    decisions: 'Keep prediction, explanation, and records separate so they can be inspected independently.',
    limitations: 'Educational research prototype. Clinical validation and independently reproduced evaluation are undocumented.',
    next: 'Publish a reproducible evaluation protocol with dataset provenance and calibration results.'
  },
  {
    id: 'tb-screening', name: 'TB Screening System', domain: 'Medical imaging', status: 'Research prototype',
    description: 'A chest X-ray screening research tool with DenseNet121 inference, Grad-CAM overlays, and PDF reports.',
    categories: ['AI & ML', 'Computer Vision', 'Full Stack'],
    stack: ['Python', 'DenseNet121', 'Grad-CAM', 'Flask', 'React', 'Vite', 'SQLite'],
    github: repo('tb_screening_system'), image: '/media/tbscreen.webp', imageLabel: 'Concept illustration',
    problem: 'A screening score on its own gives limited visibility into which areas of a chest image affected a neural network.',
    solution: 'Combine the screening output with a Grad-CAM overlay and a report that collects the results.',
    flow: [stage('X-ray upload', 'Accept and preprocess a chest X-ray.'), stage('DenseNet121', 'Run classification and generate a Grad-CAM heatmap.'), stage('Review interface', 'View the screening output, heatmap, and report.')],
    features: ['DenseNet121 inference', 'Grad-CAM visualization', 'PDF reports', 'React interface and Flask API'],
    decisions: 'Present the heatmap alongside the original image for inspection. A saliency map reflects model behavior and cannot establish clinical causality.',
    limitations: 'Educational prototype. External validation, clinical diagnosis use, and deployment claims are undocumented.',
    next: 'Document dataset splits, repeat evaluation on independent data, and share a reproducible demo using approved example images.'
  },
  {
    id: 'insuresense-ai', name: 'InsureSenseAI', domain: 'Insurance and generative AI', status: 'Project brief',
    description: 'An insurance assistant concept for retrieving relevant policy material and helping users navigate insurance questions.',
    categories: ['Generative AI', 'Automation'], stack: ['Retrieval-augmented generation'],
    problem: 'Insurance answers depend on finding the relevant policy language and presenting it in a usable way.',
    solution: 'Pair document retrieval with source-linked answers for a reviewable workflow.',
    flow: [stage('Policy materials', 'Collect documents approved for use.'), stage('Retrieval', 'Find relevant passages for the question.'), stage('Answer with sources', 'Present the relevant information and cite the passages.')],
    features: ['Document retrieval', 'Source-linked response design'],
    decisions: 'Make the underlying policy text visible to the reader so an answer can be checked.',
    limitations: 'The supplied brief names the project. Repository, implementation, and evaluation are unconfirmed.',
    next: 'Share a public repository or a walkthrough using non-sensitive sample documents.'
  },
  {
    id: 'tobofu', name: 'Tobofu', domain: 'Full-stack product engineering', status: 'Public repository',
    description: 'A matchmaking platform with profile management, compatibility-based recommendations, and mutual matching.',
    categories: ['Full Stack', 'AI & ML'], stack: ['Next.js', 'FastAPI', 'PostgreSQL', 'Cloudinary'],
    github: repo('Tobofu'), demo: 'https://tobofu.vercel.app/',
    problem: 'A matchmaking product needs to connect profile information to recommendations while giving users control over matches.',
    solution: 'Use a frontend backed by a profile and matching API, a database, and media storage.',
    flow: [stage('Profile interface', 'Collect and display profile information.'), stage('Matching API', 'Coordinate compatibility recommendations and mutual matches.'), stage('Data and media', 'Store profiles and media through separate services.')],
    features: ['Profile management', 'Compatibility recommendations', 'Mutual matching', 'Authentication'],
    decisions: 'Separate structured profile data from image storage and keep matching in the application backend.',
    limitations: 'Usage, match quality, and production metrics are undocumented.',
    next: 'Publish a privacy-safe example of the matching flow and document how recommendations are evaluated.'
  },
  {
    id: 'motor-claim-estimator', name: 'AI Motor Claim Estimator', domain: 'Computer vision and insurance', status: 'Hackathon prototype',
    description: 'A computer vision prototype for detecting vehicle damage, estimating repair costs, and producing PDF claims reports.',
    categories: ['AI & ML', 'Computer Vision', 'Automation'], stack: ['Python', 'YOLOv8', 'React', 'FastAPI', 'ReportLab'],
    github: repo('Motor-Claim-Estimator'), image: '/media/estimator.webp', imageLabel: 'Concept illustration',
    problem: 'Claims reviewers need to translate vehicle images into documented damage findings and repair estimates.',
    solution: 'Combine object detection with estimation rules and a reporting interface.',
    flow: [stage('Vehicle images', 'Accept images for damage review.'), stage('Detection and costing', 'Identify damage and apply estimation rules.'), stage('Report and review', 'Generate a PDF summary and route uncertain results for review.')],
    features: ['YOLOv8 damage detection', 'Repair cost rules', 'PDF reporting', 'Review and escalation workflow'],
    decisions: 'Separate model detections from business rules so estimates can be reviewed and adjusted.',
    limitations: 'Real claim accuracy, fraud-detection performance, and insurer adoption are undocumented.',
    next: 'Evaluate detections against labeled cases and document how estimates vary with image quality.'
  },
  ...([

  ] as const).map(([id, name, description, stack]): Project => ({
    id, name, description, domain: 'Hardware and IoT', status: 'Project brief', categories: ['IoT'], stack: [...stack],
    problem: 'Read sensor signals and turn them into a usable prototype behavior.',
    solution: description,
    flow: [stage('Sensors', 'Capture physical measurements.'), stage('Controller', 'Interpret readings and determine an output.'), stage('Output', 'Present the result or drive the hardware.')],
    features: [...stack], decisions: 'The diagram describes the functional design at a high level.',
    limitations: 'Circuit, code, demonstration, and measured results are unconfirmed.',
    next: 'Add an authentic photo, component list, and working demonstration.'
  }))
];

export type Certificate = { id: string; name: string; issuer: string; date: string; category: string; file: string; credential?: string };
export const certificates: Certificate[] = [
  { id: 'beacons-ai-foundry', name: "Beacon's AI Foundry · Participation", issuer: "Beacon's AI Foundry", date: '2026', category: 'Hackathon', file: "Beacon's AI Foundry Participation Certificate.pdf" },
  { id: 'sunset-hackwave-3', name: 'Build by SunSet Hackwave 3.0 · Participation', issuer: 'SunSet Hackwave', date: '2026', category: 'Hackathon', file: 'Build by SunSet Hackwave 3.0 Particiaption Certificate.pdf' },
  { id: 'cybersec-conclave-nj', name: 'Cyber Security Conclave · New Jersey Chapter', issuer: 'Virtual Conclave', date: '2026', category: 'Workshop', file: 'Cyber Security Conclave New-Jersey Chapter Virtual Conclave Participation.pdf' },
  { id: 'hwh-2', name: 'Hack with Hyderabad 2.0 · Participation', issuer: 'Hack with Hyderabad', date: '2025', category: 'Hackathon', file: 'Hack with Hyderabad 2.0 Participation certificate.pdf' },
  { id: 'hwh-3', name: 'Hack with Hyderabad 3.0 · Participation', issuer: 'Hack with Hyderabad', date: '2026', category: 'Hackathon', file: 'Hack with Hyderabad 3.0 Participation certificate.pdf' },
  { id: 'hackwave-cybersec', name: 'Hackwave Cyber-Security Conclave', issuer: 'Hackwave', date: '2026', category: 'Workshop', file: 'Hackwave Cyber-Security Conclave Participation Certificate.pdf' },
  { id: 'tricity-jury', name: 'Tri-City AI-THON 2026 · Jury Certificate', issuer: 'Centle Tri-City AI-Thon', date: '10–11 October 2026', category: 'Mentorship', file: 'Tri-City AI-THON 2026 Jury Certificate.pdf' },
  { id: 'tricity-mentor', name: 'Tri-City AI-THON 2026 · Mentor Certificate', issuer: 'Centle Tri-City AI-Thon', date: '10–11 October 2026', category: 'Mentorship', file: 'Tri-City AI-THON 2026 Mentor Certificate.pdf' },
  { id: 'utkarsh-2026', name: 'Utkarsh 2026 · Participation', issuer: 'Utkarsh', date: '2026', category: 'Hackathon', file: 'Utkarsh 2026 Participation Certificate.pdf' },
  { id: 'codesprint-2026', name: 'CodeSprint 2K26 · 2nd Prize', issuer: 'CodeSprint', date: '2026', category: 'Hackathon', file: 'CodeSprint-2026 Certificate.pdf' },
  { id: 'technidhi-2026', name: 'TECHNIDHI 2026 · Participation', issuer: 'TECHNIDHI', date: '2026', category: 'Hackathon', file: 'TECHNIDHI 2026 Participation Certificate.pdf' },
  { id: 'ai-fluency-framework', name: 'AI Fluency Framework & Foundations', issuer: 'Anthropic Education', date: '2026', category: 'Learning', file: 'Certificate for AI Fluency Framework & Foundations.pdf' },
  { id: 'claude-code-101', name: 'Claude Code 101', issuer: 'Anthropic Education', date: '2026', category: 'Learning', file: 'Certificate for Claude Code 101.pdf' },
  { id: 'claude-code-in-action', name: 'Claude Code in Action', issuer: 'Anthropic Education', date: '2026', category: 'Learning', file: 'Certificate for Claude Code in Action.pdf' },
  { id: 'claude-platform-101', name: 'Claude Platform 101', issuer: 'Anthropic Education', date: '2026', category: 'Learning', file: 'Certificate for Claude Platform 101.pdf' },
  { id: 'claude-anthropic-api', name: 'Claude with the Anthropic API', issuer: 'Anthropic Education', date: '2026', category: 'Learning', file: 'Certificate for Claude with the Anthropic API.pdf' },
  { id: 'claude-cowork', name: 'Introduction to Claude Cowork', issuer: 'Anthropic Education', date: '2026', category: 'Learning', file: 'Certificate for Introduction to Claude Cowork.pdf' },
  { id: 'avinya-2026', name: 'Avinya 2.0 2K26', issuer: 'Anurag University', date: '2026', category: 'Hackathon', file: 'AVINYA 2.0 2K26.pdf' },
  { id: 'spec-hack-2026', name: 'SPEC Industry Hack 2K26', issuer: 'SPEC', date: '2026', category: 'Hackathon', file: 'SPEC INDUSTRY HACK 2K26.pdf' },
  { id: 'summer-saas-mentor', name: 'Summer SaaS Mentor Certificate', issuer: 'Summer SaaS', date: '2026', category: 'Mentorship', file: 'Summer SaaS Mentor Certificate.pdf' },
  { id: 'knowation-techknow', name: 'Techknow 2.0 · 24-Hour Hackathon', issuer: 'Knowvation Learnings Pvt. Ltd.', date: '7–9 March 2025', category: 'Hackathon', file: 'Knowation Learning Hackathon.pdf' },
  { id: 'vynedam-mrdu', name: 'Vynedam Talent Hunt 2K26', issuer: 'MRDU', date: '4–5 July 2026', category: 'Hackathon', file: 'Vynedam Hackathon MRDU.pdf' },
  { id: 'rivicq-hwa26', name: 'Rivicq · Top 30 Teams', issuer: 'Aditya University', date: '18–20 December 2026', category: 'Hackathon', credential: 'HWA26-AWHD', file: 'HWA26-AWHD-GUJJULA_NAVEEN_REDDY.pdf' },
  { id: 'ai-fluency', name: 'AI Fluency for Students', issuer: 'Anthropic Education', date: '17 March 2026', category: 'Learning', file: 'Certificate for AI Fluency For Students ( Anthropic ).pdf' },
  { id: 'codestorm-2025', name: 'CODESTORM 2K25', issuer: 'Narsimha Reddy Engineering College', date: '26 April 2025', category: 'Hackathon', file: 'CODESTROM-2K25 (8hrs) Second Prize.pdf' },
  { id: 'nyxora', name: 'NYXORA 2K26', issuer: 'Malla Reddy Engineering College & Management Sciences', date: '26–27 March 2026', category: 'Hackathon', credential: 'UID-416', file: 'GUJJULA NAVEEN REDDY_Certificate_Participation_UID-416 Top 20.pdf' },
  { id: 'avinya', name: 'Avinya 2K25', issuer: 'Anurag University', date: '18–19 September 2025', category: 'Hackathon', file: 'G. Naveen Reddy_Avinya2k25 Top 15.pdf' },
  { id: 'codestorm-2024', name: 'CODESTORM 2024', issuer: 'Narsimha Reddy Engineering College', date: '26–27 October 2024', category: 'Hackathon', file: 'CODESTORM-2024 (36hrs).pdf' },
  { id: 'ui-ux', name: 'UI/UX Workshop Certificate', issuer: 'Google Career Certificates', date: '23 May 2026', category: 'Workshop', file: 'Gujjula Naveen Reddy UI-UX.pdf' }
];

export type Achievement = { id: string; name: string; result: string; year: number; certificate?: string; project?: string; team?: string; announcement?: string; verification?: string };
export const achievements: Achievement[] = [
  { id: 'codesprint-2026', name: 'CodeSprint 2K26', result: '2nd Prize', year: 2026, certificate: 'codesprint-2026' },
  { id: 'spec-hack-2026', name: 'SPEC Industry Hack 2K26', result: 'First Prize', year: 2026, certificate: 'spec-hack-2026' },
  { id: 'avinya-2026', name: 'Avinya 2.0 2K26', result: 'Domain First Prize', year: 2026, certificate: 'avinya-2026' },
  { id: 'avinya-2025', name: 'Avinya 2K25', result: 'Top 15 finish', year: 2025, certificate: 'avinya', project: 'pharmacare-pro', verification: repo('Drug-Interaction-Checker') },
  { id: 'codestorm-2025', name: 'CODESTORM 2K25', result: 'Second Prize', year: 2025, certificate: 'codestorm-2025' },
  { id: 'nyxora-2026', name: 'NYXORA 2K26', result: 'Shortlisted in Top 25 teams', year: 2026, certificate: 'nyxora' },
  { id: 'utkarsh-2026', name: 'Utkarsh 2026', result: 'Hackathon participation', year: 2026, certificate: 'utkarsh-2026', verification: repo('Remote-Care-Swarnandhra-Hackathon') },
  { id: 'codestorm-2024', name: 'CODESTORM 2024', result: 'Active participation', year: 2024, certificate: 'codestorm-2024' }
];

export const experience = [
  { role: 'President — CodePulse Club', organization: 'Narsimha Reddy Engineering College', period: 'Campus leadership', detail: 'Lead technical events, mentor peers, and coordinate student organizers, workshops, and hackathons.' },
  { role: 'Organizing Coordinator — CODESTORM 2K26', organization: 'NRCM · Hyderabad', period: '30 September – 1 October 2026', detail: 'Coordinated organizing work for the national hackathon, including technical teams and participant operations.' },
  { role: 'Jury, Mentor & Technical Sponsorship Coordinator', organization: 'Centle Tri-City AI-Thon · KITS Warangal', period: '10–11 October 2026', detail: 'Evaluated technical projects, mentored participants, and helped coordinate technology sponsorship and event execution.' },
  { role: 'Mentor & Organizing Team Member', organization: 'Centle India · Summer SaaS Hackathon', period: '2026', detail: 'Supported developers with technical mentoring and product guidance while helping organize the event at BITS Pilani Hyderabad.' }
];

export const skills = [
  { name: 'Programming', items: ['Python', 'Java', 'C', 'C++', 'JavaScript', 'TypeScript'] },
  { name: 'Frontend', items: ['React', 'Next.js', 'Tailwind CSS', 'shadcn/ui', 'Framer Motion'] },
  { name: 'Backend', items: ['FastAPI', 'Flask', 'Node.js'] },
  { name: 'Machine learning', items: ['Scikit-learn', 'TensorFlow', 'PyTorch', 'PCA', 'SVM', 'GNN simulations'] },
  { name: 'Computer vision', items: ['OpenCV', 'YOLOv8', 'DenseNet121'] },
  { name: 'Generative AI', items: ['LangChain', 'Retrieval-augmented generation', 'AI Agents', 'LLM Integration'] },
  { name: 'Explainable AI', items: ['SHAP', 'Grad-CAM', 'Counterfactuals'] },
  { name: 'Databases', items: ['PostgreSQL', 'Neon', 'SQLite', 'ChromaDB', 'MySQL'] },
  { name: 'Automation', items: ['n8n', 'API Integrations'] },
  { name: 'Cloud and deployment', items: ['Vercel', 'Render'] },
  { name: 'Mobile development', items: ['Flutter', 'Dart'] },
  { name: 'Hardware', items: ['Arduino', 'Sensors', 'Robotics'] },
  { name: 'Developer tools', items: ['Git', 'GitHub', 'VS Code', 'Antigravity', 'Cursor', 'Hugging Face'] }
];

export const startup = {
  name: 'LogSagittarius', url: 'https://logsagittarius.netlify.app/',
  description: 'A digital services initiative that brings website, mobile, design, and marketing services together.',
  services: ['Website Development', 'Mobile Application Development', 'Logo Design', 'Search Engine Optimization', 'Domain and Hosting Services', 'Social Media Management', 'Digital Marketing']
};

export const impact = [
  { value: 5, suffix: 'x', label: 'Hackathon winner' },
  { value: projects.filter(project => project.github).length, prefix: '', label: 'Projects with public code' },
  { value: certificates.length, prefix: '', label: 'Certificates available' }
];

export const interests = ['Coding', 'AI/ML', 'Hackathons & events', 'Learning', 'Music', 'Riding', 'Gaming'];
export type GalleryPhoto = { src: string; alt: string; category: string; caption: string; width: number; height: number; achievementId?: string };
export const gallery: GalleryPhoto[] = [
  {
    src: '/media/codesprint-2k26-winner.webp',
    alt: 'CodeSprint 2K26 winning moment',
    category: 'Hackathon',
    caption: 'CodeSprint 2K26 · Winning moment',
    width: 1079,
    height: 1349,
    achievementId: 'codesprint-2026'
  },
  {
    src: '/media/spec-hack-2026-winner.webp',
    alt: 'SPEC Industry Hack 2K26 winning moment',
    category: 'Hackathon',
    caption: 'SPEC Industry Hack 2K26 · Winning moment',
    width: 1079,
    height: 1349,
    achievementId: 'spec-hack-2026'
  },
  {
    src: '/media/avinya-2026-winner.webp',
    alt: 'Avinya 2.0 2K26 winning moment',
    category: 'Hackathon',
    caption: 'Avinya 2.0 2K26 · Winning moment',
    width: 1278,
    height: 1600,
    achievementId: 'avinya-2026'
  },
  {
    src: '/media/codestrom-2k25-winner.webp',
    alt: 'CODESTORM 2K25 prize winner moment',
    category: 'Hackathon',
    caption: 'CODESTORM 2K25 · Second Prize winner moment',
    width: 1024,
    height: 1280,
    achievementId: 'codestorm-2025'
  }
];
export const achievementPhotos = gallery.filter(photo =>
  achievements.some(item => photo.achievementId === item.id)
);
export type Testimonial = { name: string; role: string; organization: string; quote: string; photo?: string; linkedin?: string };
export const testimonials: Testimonial[] = [];
export const building = 'Exploring how to replace PharmaCare Pro’s simulated graph logic with documented interaction datasets and a reproducible evaluation workflow.';
export const certificateUrl = (certificate: Certificate) => '/' + encodeURIComponent(certificate.file);
