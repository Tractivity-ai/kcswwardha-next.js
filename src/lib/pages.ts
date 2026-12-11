/**
 * Every inner page of the site, as data. Source of truth: the old site at kcswwardha.in.
 * Text in [square brackets] is a visible placeholder: the old site did not have the fact,
 * or the fact is outdated. The college confirms each one before launch.
 */
import {
  alumniDocs, aqar, disclosure, docs, feedbackDocs, studentDocs, type Doc,
} from './docs';
import { layout, oldToNew } from './structure.mjs';
import { tc } from './tc';

export type Block =
  | { t: 'p'; text: string; strong?: boolean }
  | { t: 'h'; text: string; id?: string; sub?: boolean }
  | { t: 'toc' }
  | { t: 'list'; items: string[]; ordered?: boolean }
  | { t: 'table'; head: string[]; rows: string[][]; caption?: string }
  | { t: 'docs'; items: Doc[]; title?: string }
  | { t: 'facts'; items: [string, string][] }
  | { t: 'bars'; title: string; items: [string, number][] }
  | { t: 'sems'; items: { title: string; papers: string[] }[] }
  | { t: 'todo'; text: string }
  | { t: 'embed'; href: string; title: string }
  | { t: 'quote'; text: string; by?: string }
  | { t: 'gallery'; groups: { title: string; text: string; alt: string; images: { src: string; w: number; h: number; alt?: string }[] }[] }
  | { t: 'people'; items: { photo: 'principal' | 'prakash' | 'vanita' | 'yugant' | 'rani' | 'sonali' | 'rajesh' | 'ravikant'; name: string; role: string }[] }
  | { t: 'cta'; label: string; href: string; external?: boolean }
  | { t: 'form'; kind: 'admission' | 'alumni' }
  | { t: 'hub'; group: string }
  | { t: 'contact' }
  | { t: 'photo'; key: PhotoKey; alt: string; caption: string }
  | { t: 'related'; links: { label: string; href: string }[] };

export type PhotoKey = 'bsw' | 'msw' | 'tour' | 'gathering' | 'counselling' | 'admissions' | 'bus1' | 'bus2' | 'toilet' | 'cricket' | 'nssTeam' | 'convocation' | 'faculty' | 'mou';

export type GroupId = 'about' | 'academics' | 'admissions' | 'research' | 'quality' | 'committees' | 'student' | 'info' | 'other' | 'contact';
/** Groups of the first build. Pages are still written under these and regrouped by structure.mjs. */
type RawGroup = 'about' | 'programmes' | 'admissions' | 'campus' | 'quality' | 'notices' | 'contact';

type RawPage = {
  path: string;
  title: string;
  desc: string;
  group: RawGroup;
  lead?: string;
  blocks: Block[];
};

export type Page = {
  path: string;
  title: string;
  desc: string;
  group: GroupId;
  lead?: string;
  blocks: Block[];
  /** Office that maintains the page. */
  owner: string;
  /** When the content was last changed (date text). */
  updated: string;
};

/** Content of every page was moved from the old site on this date. Change a page's date when its text changes. */
export const CONTENT_DATE = '19 November 2026';

const groupsRaw: Record<GroupId, { label: string; sub: string; href: string }> = {
  about: { label: 'About', sub: 'College, leadership, governance', href: '/about' },
  academics: { label: 'Academics', sub: 'Programmes, calendar, faculty, library', href: '/academics' },
  admissions: { label: 'Admissions', sub: 'How to apply, fees, prospectus', href: '/admissions' },
  research: { label: 'Research & Consultancy', sub: 'Research Center, Ph.D., CSR cell, projects', href: '/research/research-centre' },
  quality: { label: 'IQAC', sub: 'IQAC, feedback, NAAC, NIRF, AQAR', href: '/quality/iqac' },
  committees: { label: 'Committees', sub: 'Grievance, anti-ragging, internal complaints and more', href: '/committees' },
  student: { label: 'Student Welfare', sub: 'Support cells, NSS, placement, alumni', href: '/student-life' },
  info: { label: 'RTI and Media', sub: 'RTI, college magazine, news and events', href: '/information/rti' },
  other: { label: 'Notices and gallery', sub: 'Notices, circulars, gallery', href: '/information/notices' },
  contact: { label: 'Contact', sub: 'Address, phone, map', href: '/contact' },
};
export const groups = Object.fromEntries(Object.entries(groupsRaw).map(([k, g]) => [k, { ...g, label: tc(g.label) }])) as typeof groupsRaw;


/** The photo gallery shows a few broad tabs. Each source group below is folded into one tab, and each photo keeps its own caption. */
type GalleryPart = { title: string; text: string; alt: string; images: { src: string; w: number; h: number; alt?: string }[] };
const GALLERY_TABS: { title: string; text: string; parts: string[] }[] = [
  { title: 'Convocation and ceremonies', text: 'The convocation of 1 August 2026, guests on the dais, felicitations and programmes with invited speakers.',
    parts: ['Convocation, 1 August 2026', 'Programmes and guests', 'New: ceremonies'] },
  { title: 'Fieldwork and visits', text: 'Hospital, school and village visits, home visits during the baseline survey, institutional visits and study tours.',
    parts: ['Educational visits', 'Institutional visits and study tours', 'Study tours', 'New: fieldwork'] },
  { title: 'Awareness campaigns', text: 'Rallies, street campaigns and sessions with communities, including World Toilet Day and the Sustainable Development Goals programmes.',
    parts: ['Awareness campaigns', 'World Toilet Day, 19 November', 'Programmes for the Sustainable Development Goals', 'New: awareness'] },
  { title: 'CSR activities', text: 'The college adopted five schools in Wardha district to raise the quality of education. These photographs are from visits to them.',
    parts: ['CSR activities', 'New: schools'] },
  { title: 'NSS, sports and competitions', text: 'NSS rallies, cricket and other sports, a street play competition and skills training.',
    parts: ['NSS, sports and student events', 'Sports', 'Competitions and skills training'] },
  { title: 'Classroom and campus', text: 'Faculty, classroom sessions, orientation and career talks on the campus.',
    parts: ['Faculty and classroom', 'Orientation and awareness sessions', 'New: campus'] },
  { title: 'Annual gathering and events', text: 'The annual Sneh Sammelan, the NSS rural camp and the days the college marks through the year.',
    parts: ['Annual gathering and NSS rural camp', 'Programmes through the year', 'New: year'] },
];
function mergeGallery(parts: GalleryPart[]): GalleryPart[] {
  const byTitle = new Map(parts.map((p) => [p.title, p]));
  const used = new Set<string>();
  const tabs = GALLERY_TABS.map((t) => {
    const images = t.parts.flatMap((name) => {
      const part = byTitle.get(name);
      if (!part) throw new Error(`Gallery part not found: ${name}`);
      used.add(name);
      return part.images.map((im) => ({ ...im, alt: im.alt ?? part.alt }));
    });
    return { title: tc(t.title), text: t.text, alt: t.title, images };
  });
  const lost = parts.filter((p) => !used.has(p.title)).map((p) => p.title);
  if (lost.length) throw new Error(`Gallery parts not in any tab: ${lost.join(', ')}`);
  return tabs;
}

const P = (text: string): Block => ({ t: 'p', text });
const H = (text: string): Block => ({ t: 'h', text: tc(text) });
const L = (...items: string[]): Block => ({ t: 'list', items });
const TODO = (text: string): Block => ({ t: 'todo', text });

/** A page whose content the old site never had (the menu item was a dead link). */
const pending = (path: string, title: string, group: RawGroup, what: string): RawPage => ({
  path, title, group,
  desc: `${title} at Kumbhalkar College of Social Work, Wardha.`,
  blocks: [TODO(`Content to be supplied by the college: ${what}. The old site menu listed this page but linked nowhere.`)],
});

/* ------------------------------------------------------------------ people */

const teaching: string[][] = [
  ['1', 'Dr. Chandu K. Popatkar', 'Principal, Social Work', 'M.S.W., NET, Ph.D.', '27 years, 12 publications'],
  ['2', 'Dr. Satish G. Dhawad', 'Professor, Social Work', 'M.S.W., M.Phil., NET, Ph.D.', '27 years, 30 publications'],
  ['3', 'Dr. Sunil M. Totade', 'Professor, Social Work', 'M.S.W., NET, Ph.D.', '32 years, 22 publications'],
  ['4', 'Dr. Nalini M. Bhagat', 'Associate Professor, Social Work', 'M.S.W., M.Phil., Ph.D.', '31 years, 21 publications'],
  ['5', 'Dr. Mahadeo C. Chunche', 'Associate Professor, Social Work', 'M.S.W., M.Phil., Ph.D., NET', '14 years, 16 publications'],
  ['6', 'Dr. Naresh W. Patil', 'Associate Professor, Social Work', 'M.S.W., M.Phil., Ph.D., NET, SET, M.A. (Sociology), B.Ed.', '14 years, 34 publications'],
  ['7', 'Dr. Rameshwar S. Vhandkar', 'Associate Professor, Social Work', 'M.S.W., M.Phil., Ph.D., NET, SET', '14 years, 20 publications'],
  ['8', 'Mr. Umesh A. Uike', 'Assistant Professor, Social Work', 'M.S.W., SET', '27 years, 5 publications'],
  ['9', 'Dr. Punam Y. Yesambare', 'Assistant Professor, Marathi', 'M.A. (Marathi), M.Phil., Ph.D.', '31 years, 5 publications'],
  ['10', 'Mrs. Vishakha K. Mankar', 'Assistant Professor, Social Work', 'M.S.W., M.Phil.', '27 years, 17 publications'],
  ['11', 'Mr. Rajesh B. Tandekar', 'Assistant Professor, English', 'M.A. (English), NET', '14 years, 10 publications'],
  ['12', 'Mr. Gajanan R. Jadhao', 'Assistant Professor, Social Work', 'M.S.W., NET', '14 years, 7 publications'],
  ['13', 'Dr. Ashok D. Satpute', 'Assistant Professor, Social Work', 'M.S.W., Ph.D., NET', '12 years, 10 publications'],
  ['14', 'Dr. Vilas P. Baile', 'Assistant Professor, Social Work', 'M.S.W., M.Phil., Ph.D., MBA (HR), B.Ed., NET, SET', '12 years, 12 publications'],
  ['15', 'Dr. Varsha B. Patil', 'Librarian, Library', 'M.Lib., M.Phil., Ph.D., M.S.W., B.J.', '17 years, 21 publications'],
];

const adminStaff: string[][] = [
  ['1', 'Mr. Rajesh K. Kumbhalkar', 'Superintendent, Office', 'B.Com., M.S.W.', '29 years'],
  ['2', 'Mr. Ravindra L. Wadekar', 'Accountant, Office', 'B.Com.', '32 years'],
  ['3', 'Mr. Chandrabhan A. Satone', 'Filing Clerk, Office', 'Graduate', '29 years'],
  ['4', 'Mr. Sanjay D. Kalaskar', 'Library Assistant, Library', 'M.Lib.', '25 years'],
  ['5', 'Mr. Dhiraj R. Kokande', 'Professional Assistant, Library', 'M.Lib.', '18 years'],
  ['6', 'Mr. Arvindra B. Galhat', 'Library Assistant, Library', 'C.Lib.', '18 years'],
  ['7', 'Mr. Ajay D. Gawai', 'Library Clerk, Library', 'Graduate', '18 years'],
  ['8', 'Mr. Chandrakant S. Jambhule', 'Library Assistant, Library', 'C.Lib.', '12 years'],
  ['9', 'Mrs. Smita R. Channe', 'Library Assistant, Library', 'M.Lib.', '10 years'],
  ['10', 'Mr. Purushottam D. Hadke', 'Library Peon, Library', 'H.S.S.C.', '29 years'],
  ['11', 'Mr. Anil P. Balapure', 'Office Peon, Office', 'S.S.C.', '31 years'],
  ['12', 'Mr. Baba D. Kuttarmare', 'Watchman, Office', 'S.S.C.', '29 years'],
  ['13', 'Mr. Santosh B. Ade', 'Watchman, Office', 'S.S.C.', '21 years'],
  ['14', 'Mr. Arun N. Khare', 'Cleaner, Office', 'S.S.C.', '23 years'],
  ['15', 'Mr. Ashish G. Kohale', 'Gardener, Office', 'Diploma in gardening', '14 years'],
];

/* ------------------------------------------------------------- programmes */

const bswSems = [
  { title: 'Semester 1', papers: ['Introduction to Social Work Profession', 'Working with Individual', 'School Social Work', 'Writing Skill (English)', 'Marathi', 'Community Engagement Programme', 'Social Work Practicum'] },
  { title: 'Semester 2', papers: ['Skills for Social Work', 'Working with Group', 'Sociology for Social Work', 'English', 'Marathi', 'Citizen Rights and Duties', 'Children related agency visit, presentation, workshop or screening', 'Social Work Practicum'] },
  { title: 'Semester 3', papers: ['Method Course: Community Organisation', 'Areas of Social Work Practice', 'Disability and Social Work', 'Psychology for Human Growth and Development', 'English', 'Marathi', 'Social Work Practicum', 'NSS, cultural, sports or extension activity'] },
  { title: 'Semester 4', papers: ['Method Course: Social Welfare Administration', 'Indian Constitution', 'Environment Development Programme', 'Social Change', 'English', 'Marathi', 'Yoga and Meditation'] },
  { title: 'Semester 5', papers: ['Integrated Social Work Practice', 'Social Policy and Social Legislations', 'NGO and Project Management', 'Indian Society and Social Problem', 'Psychology for Human Development', 'Social Work Practicum and Group Research Project'] },
  { title: 'Semester 6', papers: ['Counselling Skills for Social Work', 'Indian Constitution', 'Environmental Social Work and Disaster Management', 'Marathi, Hindi or Supplementary English', 'English', 'Social Work Practicum and Group Research Project'] },
];

const mswSems = [
  { title: 'Semester 1', papers: ['Perspectives of Social Work Practice', 'Social Case Work', 'Social Group Work', 'Psychology for Social Work', 'Social Work Practicum'] },
  { title: 'Semester 2', papers: ['Community Organisation and Social Action', 'Social Work Research Statistics', 'Indian Constitution and Social Legislation', 'Introduction to Sociology for Social Work', 'Social Work Practicum'] },
  { title: 'Semester 3', papers: ['Social Policy, Planning and Development', 'Foundation Paper I: Corporate Social Responsibility, Application of Social Work Skills, a subject from the university list of 42, or MOOCs/SWAYAM', 'Specialisation Paper I (one group of your choice)', 'Specialisation Paper II (one group of your choice)', 'Social Work Practicum', 'Research Synopsis'] },
  { title: 'Semester 4', papers: ['NGO and Project Management', 'Foundation Paper II: Ecological Social Work, Disaster Management, a subject from the university list of 42, or MOOCs/SWAYAM', 'Specialisation Paper III (one group of your choice)', 'Specialisation Paper IV (one group of your choice)', 'Internship (Social Work Practicum)', 'Dissertation'] },
];

/* ------------------------------------------------------------------ pages */

const rawPages: RawPage[] = [
  /* ---------------------------------------------------------------- About */
  {
    path: '/about', title: 'About KCSW', group: 'about',
    desc: 'Kumbhalkar College of Social Work, Wardha: social work education on Gandhi\'s Sevabhoomi since 1993, affiliated to Rashtrasant Tukadoji Maharaj Nagpur University.',
    lead: 'Social work education on the ground where Mahatma Gandhi worked, in Wardha, since 1993.',
    blocks: [
      { t: 'facts', items: [
        ['Established', '1993'],
        ['Affiliation', 'Rashtrasant Tukadoji Maharaj Nagpur University (RTMNU), Nagpur'],
        ['NAAC', 'A+ Grade'],
        ['NIRF 2025', '201–300 Rank Band, College Category'],
        ['Certification', 'ISO 9001:2015'],
        ['Graduates and postgraduates', 'More than 1,200'],
      ] },
      H('History and campus'),
      P('Wardha, widely recognized as the Sevabhoomi of Mahatma Gandhi, holds a special place in India\'s history of social transformation, rural development and community service.'),
      P('Situated in this historic land, Kumbhalkar College of Social Work, Wardha, was established in 1993 with the vision of promoting professional social work education and developing socially responsible, competent and committed professionals.'),
      P('The college campus is located on a historically significant site that once served as a Khadi and Gramodyog workstation associated with Mahatma Gandhi\'s ideals of self-reliance, dignity of labour and community development. The institution is affiliated with Rashtrasant Tukadoji Maharaj Nagpur University (RTMNU), Nagpur, Maharashtra.'),
      H('What the college does'),
      P('Since its establishment, the college has been dedicated to excellence in professional social work education, research, social work practicum and community engagement.'),
      P('Over the years, it has contributed significantly to the development of professional social workers by imparting essential knowledge, skills, techniques, values and attitudes required to address contemporary social challenges. With more than 1,200 graduates and postgraduates contributing their services across various sectors of society, the institution continues to strengthen the role of professional social work in social development and nation-building.'),
      H('How students learn'),
      P('The college is committed to developing civic consciousness, ethical values, leadership qualities and a strong sense of social responsibility among its students. Its comprehensive curriculum encourages learners to develop a holistic, humanistic and ecological understanding of society.'),
      P('Classroom teaching is effectively integrated with practical fieldwork, community engagement, research activities and extension programmes, enabling students to connect theoretical knowledge with real-life social situations. Through experiential learning and direct interaction with individuals, families, groups and communities, students develop professional competencies in:'),
      L('Social casework', 'Social group work', 'Community organization', 'Social welfare administration', 'Social action', 'Social research'),
      P('The institution strives to nurture sensitive, ethical and competent professionals who can respond effectively to emerging social issues and contribute to inclusive and sustainable development.'),
      H('Recognition and vision'),
      P('Kumbhalkar College of Social Work, Wardha, takes pride in its academic achievements and institutional recognition. The college is accredited with an A+ Grade by the National Assessment and Accreditation Council (NAAC), secured a position in the 201–300 Rank Band in the NIRF 2025 College Category, and is ISO 9001:2015 certified, reflecting its commitment to quality education and continuous institutional improvement.'),
      P('Guided by the ideals of Mahatma Gandhi and the core values of professional social work, the college remains committed to academic excellence, social justice, human dignity, community empowerment and nation-building. Its vision is to nurture socially responsible leaders and competent social work professionals who can initiate positive social change and contribute towards building an equitable, inclusive and sustainable society.'),
      H('Programmes offered'),
      L('Bachelor of Social Work (BSW)', 'Master of Social Work (MSW)', 'Doctor of Philosophy in Social Work (Ph.D.)', 'Certificate course in counselling'),
      { t: 'cta', label: 'Read about the society that runs the college', href: '/about/society' },
    ],
  },
  {
    path: '/about/society', title: 'About the society (RTMTES)', group: 'about',
    desc: 'Rashtrasant Tukadoji Maharaj Technical and Educational Society, Nagpur, which runs Kumbhalkar College of Social Work.',
    lead: 'The society behind the college, working for education and social development since 1983.',
    blocks: [
      P('Rashtrasant Tukadoji Maharaj Technical and Educational Society (RTMTES), Nagpur, was founded in 1983. Its founding President was the late Shri Krushnaraoji Kumbhalkar, and its founding Secretary was the late Dr. Yogesh Kumbhalkar. It is a non-profit society that works for education and social development of underprivileged communities.'),
      H('What the society works for'),
      L(
        'Empowering women, youth and people with disabilities through quality education',
        'Awareness campaigns against harmful social practices',
        'Taking government welfare schemes to people who need them',
        'Working with the central and state governments on social projects',
      ),
      H('What the society runs'),
      P('Social work colleges, primary and ashram schools, a technical workshop for physically challenged students, and homes for senior citizens. The society plans to grow and create more employment in the coming years.'),
      H('Our founders'),
      L(
        'The late Shri Krushnaraoji Kumbhalkar, Founding President',
        'The late Smt. Lilabai Kumbhalkar, Founding Member and former President',
        'The late Shri Tulsiramji F. Shende, Founding Treasurer',
        'The late Dr. Yogesh K. Kumbhalkar, Founding Secretary and former Chairman, whose leadership carried the society forward',
      ),
      H('Institutions of the society'),
      L(
        'Kumbhalkar College of Social Work, Wardha',
        'Kumbhalkar Social Work Evening College, Nagpur',
        'Swami Vivekanand Vruddhashram, Savner',
        'Proudh Diyanganchi Technical Workshop, Nagpur',
      ),
      { t: 'cta', label: 'Governing body', href: '/about/governing-body' },
    ],
  },
  {
    path: '/about/vision-mission', title: 'Vision, mission and aims', group: 'about',
    desc: 'The vision, mission, aims and objectives of Kumbhalkar College of Social Work, Wardha.',
    lead: 'To be the best in class and nurture socially responsible leaders.',
    blocks: [
      H('Vision'),
      P('To be the best in class and nurture socially responsible leaders.'),
      H('Mission'),
      L(
        'To prepare social work professionals with the knowledge, values and skills needed to start and sustain change, and to give visionary leadership. This happens within a framework that promotes individual dignity, respects diversity and seeks distributive justice in the Indian tradition.',
        'To build an atmosphere of intellectual discipline that supports faculty and student scholarship and research. This research adds to the knowledge base of the profession and improves society\'s understanding of national and global structures.',
      ),
      H('Aims and objectives'),
      { t: 'list', ordered: true, items: [
        'To provide professional education in social work, and to develop a sense of civic consciousness and social responsibility in students.',
        'To train people for a wide range of social work intervention at different levels in social welfare, through classroom teaching, research and field work, supported by field action projects.',
      ] },
    ],
  },
  {
    path: '/about/principal', title: "Principal's desk", group: 'about',
    desc: 'Message from Dr. Chandu K. Popatkar, Principal of Kumbhalkar College of Social Work, Wardha.',
    lead: 'A message to students, staff and parents.',
    blocks: [
      { t: 'people', items: [{ photo: 'principal', name: 'Dr. Chandu K. Popatkar', role: 'Principal (B.Sc., M.S.W., NET, B.J., Ph.D.)' }] },
      P('Dear Students, Staff and Parents,'),
      P('Welcome to the new session of our college. Our commitment at Kumbhalkar College of Social Work, Wardha, is to provide a safe and intellectually challenging environment. We want students to become innovative thinkers, creative problem solvers and inspired learners, ready to thrive in the twenty-first century.'),
      P('High standards for every student are the foundation of our college. We expect strong academic performance, active co-curricular participation and responsible citizenship. We are proud to ask each student to keep up the record of achievement and contribution that has been the legacy of Kumbhalkar College students. It is our students\' contribution that makes this an exceptional learning community. Full participation in academic and co-curricular programmes, and a willingness to act responsibly, are what make the year successful and enjoyable for everyone.'),
      H('We believe that effective teachers'),
      L(
        'Create chances for intellectual risk-taking, collaboration, problem-solving, and for applying classroom learning to real-life situations',
        'Use strategies that give students ownership of their learning',
        'Design teaching that uses a range of innovative tools and resources',
        'Keep growing professionally, to raise the quality of teaching',
        'Work with colleagues to share good practice, read student performance data, and design assessments that build twenty-first century skills',
      ),
      H('We believe that successful students'),
      L(
        'Communicate in a meaningful way for different purposes and audiences',
        'Read, view and listen with care, and interpret and evaluate what they take in',
        'Use critical and creative thinking to solve problems',
        'Ask questions, examine possibilities, and apply their skills to real issues',
        'Make positive choices for physical and mental wellbeing',
        'Contribute to the local and global community in a respectful and collaborative way',
      ),
      P('I wish you all a wonderful college year. If I can help in any way, please do not hesitate to contact me. My door is always open. I am honoured to serve as your Principal.'),
    ],
  },
  {
    path: '/about/secretary', title: "Secretary's message", group: 'about',
    desc: 'Message from Mr. Yugant Y. Kumbhalkar, Secretary of Rashtrasant Tukadoji Maharaj Technical and Educational Society.',
    blocks: [
      { t: 'people', items: [{ photo: 'yugant', name: 'Mr. Yugant Y. Kumbhalkar', role: 'Secretary' }] },
      P('Dear Students,'),
      P('Welcome to Kumbhalkar College of Social Work, an institution dedicated to excellence in professional social work education since 1993. As the Secretary of the esteemed Rashtrasant Tukdoji Maharaj Technical and Education Society, I am delighted to invite you to join us in our journey towards becoming the best in class and nurturing socially responsible leaders.'),
      P('At Kumbhalkar College of Social Work, we are committed to provide a dynamic learning environment that fosters innovation, critical thinking, and leadership development. Our experienced faculty and state-of-the-art infrastructure ensure a holistic educational experience, combining classroom instruction with hands-on fieldwork practicum and real-world applications.'),
      P('We invite young change-makers like you to be a part of our vibrant community, where you will have the opportunity to explore your passions, hone your skills, and make a meaningful impact in society. Whether your interests lie in working with children, empowering communities, advocating for social justice, or addressing mental health challenges, our college provides the platform and support to turn your aspirations into reality.'),
      P('Our emphasis on holistic development extends beyond academics, with a range of extracurricular activities, community service initiatives, and leadership programs designed to nurture well-rounded individuals. We believe in equipping our students with not only professional skills but also a sense of social responsibility and global citizenship.'),
      P('As we strive towards excellence, we invite you to join us on this transformative journey of learning, growth, and impact. Together, let us shape the future of social work and create a brighter, more inclusive world for generations to come.'),
      { t: 'p', strong: true, text: 'Yugant Yogesh Kumbhalkar, Secretary, Rashtrasant Tukdoji Maharaj Technical & Education Society, Nagpur.' },
    ],
  },
  {
    path: '/about/governing-body', title: 'Governing body', group: 'about',
    desc: 'Members of the governing body of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      { t: 'people', items: [
        { photo: 'prakash', name: 'Mr. Prakash K. Kumbhalkar', role: 'President' },
        { photo: 'vanita', name: 'Ms. Vanita D. Rewatkar', role: 'Vice-President' },
        { photo: 'yugant', name: 'Mr. Yugant Y. Kumbhalkar', role: 'Secretary' },
        { photo: 'rani', name: 'Dr. Rani Y. Kumbhalkar', role: 'Treasurer' },
        { photo: 'sonali', name: 'Ms. Sonali V. Vaidya', role: 'Joint Secretary' },
        { photo: 'rajesh', name: 'Mr. Rajesh K. Kumbhalkar', role: 'Director' },
        { photo: 'ravikant', name: 'Mr. Ravikant M. Marpak', role: 'Director' },
      ] },
    ],
  },
  {
    path: '/about/teaching-staff', title: 'Teaching staff', group: 'about',
    desc: 'Faculty of Kumbhalkar College of Social Work, Wardha: names, designations and qualifications.',
    lead: 'Fifteen teaching staff, led by the Principal. All appointments are permanent.',
    blocks: [
      { t: 'table', head: ['No.', 'Name', 'Designation and department', 'Qualification', 'Experience'], rows: teaching, caption: 'Experience is total teaching and professional experience. Publications are research publications to date.' },
      { t: 'docs', items: disclosure.facultyAch, title: 'Achievements of faculty members, year by year' },
      TODO('Photographs, areas of specialisation and contact email for each faculty member.'),
    ],
  },
  {
    path: '/about/administrative-staff', title: 'Administrative staff', group: 'about',
    desc: 'Administrative and library staff of Kumbhalkar College of Social Work, Wardha.',
    lead: 'Fifteen administrative and library staff. All appointments are permanent.',
    blocks: [{ t: 'table', head: ['No.', 'Name', 'Designation and section', 'Qualification', 'Years in the college'], rows: adminStaff }],
  },
  {
    path: '/about/recognition-approvals', title: 'Recognition and approvals', group: 'about',
    desc: 'Affiliation, UGC listing, NAAC accreditation and building approvals of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      { t: 'facts', items: [
        ['Run by', 'Rashtrasant Tukadoji Maharaj Technical and Education Society, Nagpur'],
        ['Affiliated to', 'Rashtrasant Tukadoji Maharaj Nagpur University, Nagpur'],
        ['Programmes affiliated for 2025-26', 'BSW (years 1 to 3) and MSW (years 1 and 2), Marathi medium, intake of 60 in each year, as per the university letter of 15 May 2025'],
        ['UGC', 'Listed under Section 2(f) of the UGC Act, 1956 (letter of June 2008)'],
        ['NAAC', 'A+ grade, CGPA 3.35, valid up to 25 October 2027'],
        ['NIRF 2025, college category', 'Rank band 201-300'],
        ['Plot area', '384.72 sq. m.'],
        ['Built-up area', '702.552 sq. m.'],
      ] },
      { t: 'docs', items: [disclosure.affiliation, disclosure.ugc2f, disclosure.society, disclosure.occupancy, disclosure.workCompletion, disclosure.buildingPlan], title: 'Documents' },
      TODO('Fire NOC, once obtained. The fire safety audit of 1 September 2026 recommends applying to the Nagar Parishad, Wardha, after the listed safety measures are in place.'),
    ],
  },

  /* ----------------------------------------------------------- Programmes */
  {
    path: '/programmes', title: 'Programmes', group: 'programmes',
    desc: 'BSW, MSW and Ph.D. in Social Work at Kumbhalkar College of Social Work, Wardha.',
    lead: 'Three programmes, from a first degree in social work to research.',
    blocks: [
      { t: 'table', head: ['Programme', 'Duration', 'Page'], rows: [
        ['Bachelor of Social Work (BSW)', 'Three years, six semesters', '/programmes/bsw'],
        ['Master of Social Work (MSW)', 'Two years, four semesters', '/programmes/msw'],
        ['Doctor of Philosophy in Social Work (Ph.D.)', 'Usually three years, full time', '/programmes/phd'],
        ['Certificate course in counselling (12 credits)', 'Six months', '/programmes/certificate-course'],
      ] },
      { t: 'cta', label: 'Academic calendar', href: '/programmes/academic-calendar' },
    ],
  },
  {
    path: '/programmes/certificate-course', title: 'Certificate course in counselling', group: 'programmes',
    desc: 'Certificate course in counselling (12 credits) at Kumbhalkar College of Social Work, Wardha: six months, open to any graduate.',
    blocks: [
      { t: 'facts', items: [
        ['Credits', '12'],
        ['Duration', 'Six months'],
        ['Eligibility', 'Any graduate'],
        ['Seats', '30'],
        ['Fee', 'Rs. 5,000'],
      ] },
      { t: 'toc' },
      { t: 'h', text: 'Course structure', id: 'course-structure' },
      P('Syllabus of the Department of Lifelong Learning and Extension, Rashtrasant Tukadoji Maharaj Nagpur University.'),
      { t: 'list', items: [
        'CCC01T, Basics and theoretical foundations of counselling: 50 theory and 20 practical hours, 4 credits, 100 marks (30 internal, 70 external).',
        'CCC02T, Areas of counselling and assessment: 50 theory and 20 practical hours, 4 credits, 100 marks (30 internal, 70 external).',
        'CCC03T, Ethics and self awareness: 25 theory and 10 practical hours, 2 credits, 50 marks (15 internal, 35 external).',
        'CCC04P, Practical training and field exposure: 60 practical hours, 2 credits, 100 marks (30 internal, 70 external).',
      ] },
      P('Total: 235 hours (125 theory, 110 practical), 12 credits, 350 marks (105 internal, 245 external).'),
      { t: 'h', text: 'Course objectives', id: 'objectives' },
      { t: 'list', items: [
        'To equip students with foundational knowledge of counselling theories, techniques and practices.',
        'To develop strong communication, interpersonal and empathetic listening skills necessary for effective counselling.',
        'To impart awareness of ethical principles, professional standards and culturally sensitive practices in guidance and counselling.',
      ] },
      { t: 'h', text: 'Programme outcomes', id: 'outcomes' },
      { t: 'list', items: [
        'Demonstrate the ability to apply appropriate counselling techniques in various guidance settings.',
        'Assess client needs and provide informed emotional, academic and career support.',
        'Understand professional standards and navigate ethical dilemmas in counselling.',
      ] },
      { t: 'h', text: 'Syllabus', id: 'syllabus' },
      { t: 'h', text: 'Paper 1: Basics and theoretical foundations of counselling (CCC01T, 4 credits)', sub: true },
      { t: 'list', items: [
        'Unit I, Foundations of guidance and counselling: concept, nature, scope and advantages of guidance and counselling; the counselling process (assessment, intervention, termination); ethical issues in assessment; confidentiality, consent and professional standards; characteristics of effective counselling.',
        'Unit II, Counsellor-client relationship: empathy, genuineness and a non-judgmental attitude; patience, active listening and problem-solving orientation; role and skills of the counsellor; mirroring and projective techniques.',
        'Unit III, Psychoanalytic, psychodynamic, behavioural and cognitive foundations: Freud, Adler and Jung; classical and operant conditioning; schedules of reinforcement; shaping; observational learning; schemas, cognitive distortions and Ellis\'s ABCDE model; metacognition.',
        'Unit IV, Humanistic, existential and developmental approaches: Maslow\'s hierarchy of needs; self-concept; stages of grief; Erikson\'s psychosocial stages and lifespan transitions; CBT and REBT; Egan\'s three stage model; family and play therapy; Netherton Method; Transactional Analysis.',
      ] },
      P('Internal assignments: a 300 to 400 word reflection on guidance and counselling, and a research-based critical evaluation of the major psychological schools of thought.'),
      { t: 'h', text: 'Paper 2: Areas of counselling and assessment (CCC02T, 4 credits)', sub: true },
      { t: 'list', items: [
        'Unit I: mental health counselling; developmental and life-stage counselling; relationship and family counselling; pre and post marriage counselling and parental guidance; trauma and crisis counselling; burnout management, health and wellness counselling.',
        'Unit II: educational and career counselling; school counselling and school refusal; workplace and industrial counselling; old age counselling; phobia; sleeping disorder; suicide prevention; yoga and meditation; mindfulness.',
        'Unit III: counselling for digital and technological abuse; special counselling areas (LGBTQ+, addiction, sports, cross-cultural); screening tools including EPQ, AUDIT, CUDIT, DAST, BDI, HAM-D, BAI, HAM-A, PHQ-9, DERS, PSS, Rosenberg Self-Esteem Scale, SCT and PSQI.',
        'Unit IV, Assessment and counselling skills: role of assessment; case history, interview and observation; screening and self-report tools; counselling micro-skills; documentation and record keeping.',
      ] },
      P('Internal assignments: three case history and mental status examination reports, and administering and scoring six screening tools with a short reflection.'),
      { t: 'h', text: 'Paper 3: Ethics and self awareness (CCC03T, 2 credits)', sub: true },
      { t: 'list', items: [
        'Unit I: ethical principles (confidentiality, informed consent, boundaries, referral); APA guidelines; cultural sensitivity; the self of the counsellor, self-awareness, reflective practice and Brem\'s four dimensions of self-awareness.',
        'Unit II: managing personal challenges and biases; professional identity and limits; self-love; gratitude practices; emotional intelligence.',
      ] },
      P('Internal assignment: a case study identifying ethical violations, their consequences and corrective actions.'),
      { t: 'h', text: 'Paper 4: Practical training and field exposure (CCC04P, 2 credits, 60 hours)', sub: true },
      { t: 'list', items: [
        'Case work: three counselling case studies, simulated or guided.',
        'Observational and exposure visits: two observational visits to counselling centres and an exposure visit to a related counselling or mental health setup.',
      ] },
      P('Internal assignment: a report of 1,200 to 1,500 words on each visit and the case studies, covering techniques used, ethical practice and learning.'),
      { t: 'h', text: 'Examination', id: 'examination' },
      P('Papers 1 and 2 carry 70 marks in the external examination (3 hours) and 30 marks internal. Paper 3 carries 35 marks external (1 hour) and 15 internal. Paper 4 carries 70 marks external and 30 internal.'),
      { t: 'docs', items: [
        { label: 'Syllabus, Certificate course in counselling', href: '/documents/certificate-course-counselling-syllabus.pdf' },
        docs.admissionProcedure, docs.prospectus,
      ], title: 'Documents' },
      { t: 'cta', label: 'Apply for admission', href: '/admissions/apply' },
    ],
  },
  {
    path: '/programmes/bsw', title: 'Bachelor of Social Work (BSW)', group: 'programmes',
    desc: 'BSW at Kumbhalkar College of Social Work, Wardha: three-year programme with classroom study and supervised field work.',
    lead: 'Your first degree in social work, with field practice in every semester.',
    blocks: [
      { t: 'facts', items: [
        ['Duration', 'Three years, six semesters'],
        ['Eligibility', 'H.S.C. or H.S.V.C. (Class 12)'],
        ['Intake', '60 seats'],
        ['Fees', 'See the fee structure'],
      ] },
      H('Structure of theory papers, practicum and research'),
      { t: 'sems', items: bswSems },
      P('Papers follow the NEP 2020 structure printed in the 2026-27 prospectus and are subject to change.'),
      { t: 'docs', items: [docs.fees, docs.admissionProcedure, docs.prospectus], title: 'Related documents' },
      { t: 'cta', label: 'Apply for admission', href: '/admissions' },
    ],
  },
  {
    path: '/programmes/msw', title: 'Master of Social Work (MSW)', group: 'programmes',
    desc: 'MSW at Kumbhalkar College of Social Work, Wardha: two-year postgraduate programme with specialisations, practicum and dissertation.',
    lead: 'Deeper study, specialisation papers and a research dissertation.',
    blocks: [
      { t: 'facts', items: [
        ['Duration', 'Two years, four semesters'],
        ['Eligibility', 'B.S.W. or any graduate'],
        ['Intake', '60 seats'],
        ['Specialisations', 'One group in each specialisation paper, from six groups (A to F)'],
      ] },
      H('Structure of theory papers, practicum and research'),
      { t: 'sems', items: mswSems },
      P('Papers follow the NEP 2020 structure printed in the 2026-27 prospectus and are subject to change.'),
      H('Specialisation groups'),
      P('Students choose any one group from the first list for each specialisation paper in semester 3, and any one from the second list for each in semester 4.'),
      { t: 'table', head: ['Group', 'First list (semester 3)', 'Second list (semester 4)'], rows: [
        ['A', 'Situation of Women in India', 'Counselling with Family System'],
        ['B', 'Health Care Policies and Programmes', 'Medical and Psychiatric Information for Social Workers'],
        ['C', 'Rural and Urban Community Governance and Development', 'Tribal Community Governance and Development'],
        ['D', 'Criminal Law, Judiciary and Criminal Justice Procedure', 'Human Rights and Victimology'],
        ['E', 'Labour Policy and Labour Legislation', 'Industrial Relations and Trade Unionism'],
        ['F', 'Girl Youth in India', 'Student Youth: Policies, Training and Development'],
      ] },
      { t: 'h', text: 'Certificate course in counselling (12 credits)', id: 'certificate-course-in-counselling' },
      { t: 'facts', items: [
        ['Credits', '12'],
        ['Fee', 'Rs. 5,000'],
      ] },
      { t: 'docs', items: [docs.fees, docs.admissionProcedure, docs.prospectus], title: 'Related documents' },
      { t: 'cta', label: 'Apply for admission', href: '/admissions' },
    ],
  },
  {
    path: '/programmes/phd', title: 'Ph.D. in Social Work', group: 'programmes',
    desc: 'Ph.D. in Social Work at the Dr. Kailash Satyarthi Higher Education and Research Center, Kumbhalkar College of Social Work, Wardha.',
    lead: 'Doctoral research, guided through the Dr. Kailash Satyarthi Research Center.',
    blocks: [
      { t: 'facts', items: [
        ['Duration', 'Three to five years, full time or part time'],
        ['Eligibility', 'M.S.W. with at least 55% marks or equivalent, and a pass in the Ph.D. Entrance Test (PET) of Nagpur University. Candidates with UGC-NET (including JRF), SET or M.Phil. may be exempted.'],
        ['Seats', 'As per the university direction, subject to the availability of approved research guides. See the vacant seat status notice.'],
        ['Research Center', 'Dr. Kailash Satyarthi Higher Education and Research Center'],
      ] },
      P('Ph.D. admission follows Direction No. 11 of 2023 of Rashtrasant Tukadoji Maharaj Nagpur University on the minimum standards and procedure for awarding the Ph.D. degree. Relaxation in the qualifying marks is given to SC, ST and OBC (non-creamy layer) candidates as per the university rules. Notices for the current round are below.'),
      { t: 'docs', items: [docs.phdSeats, docs.phdSchedule, docs.phdNotification, docs.phdSchedule2324], title: 'Ph.D. notices' },
      P('Dates: the vacant seat status notice of the college is dated 1 July 2026. The university schedule for 2025-26 was issued in December 2025, with vacant seats displayed by 5 December, provisional admission applications by 16 December, and Research Advisory Committee meetings from 30 December 2025 to 2 January 2026. The schedule for 2023-24 was issued on 24 April 2023.'),
      H('Fees'),
      P('Ph.D. fees and other charges follow the regulations of Rashtrasant Tukadoji Maharaj Nagpur University, as set out in the 2026-27 prospectus. Fees once paid are not refundable or transferable.'),
      H('Ph.D. scholars'),
      P('Scholars registered at the center with their supervisors, research titles and registration dates, from the list signed by the Centre Co-ordinator, Dr. Sunil M. Totade, and the Principal and Head of Centre. The titles are given as written in the list.'),
      { t: 'table', head: ['No.', 'Scholar', 'Supervisor', 'Research title', 'Registered'], rows: [
        ['1', 'Anand Y. Patle', 'Dr. C. K. Popatkar', 'Shetmajuri Karnarya Mahilancya Aarthik, Samajik V Shaikshanik Samasya Aani Samajkaryachi Madhasthi', '16 June 2023'],
        ['2', 'Suyogi B. Bhagat', 'Dr. C. K. Popatkar', 'Ghatasfotit Mahilancya Vartman Sthititil Samasya Aani Samajkarya Madhyasti-Ek Adhayan', '16 June 2023'],
        ['3', 'Prakash G. Daf', 'Dr. C. K. Popatkar', 'Wardha Jilhyatil Nagar Vikasat Nagarparishad Sadasyanchi Mhumika V Samajkarya Hastakshep', '17 June 2023'],
        ['4', 'Pritam B. Khadse', 'Dr. C. K. Popatkar', 'Wrudhashramat Vastavya Karnarya Wrudhaancya Samajik, Aarthik V Aarogyavishayak Sthiticya Abhyas: Samajkaryachi Madhasthi', '17 June 2023'],
        ['5', 'Pragati P. Thakare', 'Dr. C. K. Popatkar', 'Nagarpalikemadhe Karyarat Safai Kamgaranna Yenarya Aarthik, Aarogyavishayak Aani Soi-Suvishanbabat Samasya Aani Samajkaryachi Madhasthi', '16 June 2023'],
        ['6', 'Bhagyashree S. Ugale', 'Dr. C. K. Popatkar', 'Wardha Jilhyatil Gram Bal Sanrakshan Samiticya Yogdanachi Parinamkarakta Aani Samajkaryachi Madhasthi', '16 June 2023'],
        ['7', 'Akash V. Tagade', 'Dr. S. M. Totade', 'To Study on Social, Economical and Work life challenges Faced by Domestic Working Women\'s and Social Work Intervention', '17 June 2023'],
        ['8', 'Umesh V. Mute', 'Dr. S. M. Totade', 'Rashtriya Shashwat Sheti Abhiyanantargat Shendriya Sheti Karnarya Shetkaryanchya Sthitiwar Zalela Parinam', '16 June 2023'],
        ['9', 'Surekha P. Wasnik', 'Dr. S. M. Totade', 'Sikalsel Rugnanchi Kautumbik Sthiti V Manosamajik Samasya Aani Samajkaryachi Madhasthi', '17 June 2023'],
        ['10', 'Sneha V. Ugemuge', 'Dr. S. M. Totade', 'Samaj Madhamancha Mahavidyalayin Yuvakanchyya Shakshanik V Aarogya Vishayak Sthitiwar Honarya Parinamananche Samajkarya Paripreshatun Adhyayan', '16 June 2023'],
        ['11', 'Diksha G. Khandekar', 'Dr. S. M. Totade', 'Swamagna (Autism) Mulancya Palanposhanat Palkanna Yenarya Samajik, Aarthik Aani Mansik Samasya V Samajkaryachi Madhasthi', '17 June 2023'],
        ['12', 'Bhushan A. Kadu', 'Dr. S. M. Totade', 'Jalsandharan Prakalpacha Shekaryanwar Zalela Parinam Aani Samajkaryachi Madhasthi', '16 June 2023'],
        ['13', 'Ashish S. Dhage', 'Dr. N. M. Bhagat', 'Nimna Wardha Prakalpamule Wisthapitanna Yenarya Samasya V Upajivikechya Wartaman Sthiticye Adhyayan', '17 June 2023'],
        ['14', 'Vishakha K. Mankar', 'Dr. N. M. Bhagat', 'Anganwadi Sevikanna Karyaparisthitimadhe Udbhavnarya Samasya Ani Samajkaryachi Madhasthi-Ek Adhyayan', '16 June 2023'],
        ['15', 'Sujata S. Lokhande', 'Dr. N. M. Bhagat', 'Anusuchit Jatichyya Yuwakanwar Shasnachya Kaushalya Vikas Karyakramacha Zalela Parinam V Samajkaryachi Madhasthi', '17 June 2023'],
        ['16', 'Vishal N. Durge', 'Dr. N. M. Bhagat', 'Adhunikarnacha Banjara Jamatichya Wartaman Sthitiwar Zalela Parinam Aani Samajkaryachi Madhasthi: Ek Adhyayan', '12 September 2023'],
        ['17', 'Akansha M. Sidam', 'Dr. R. S. Vhandkar', 'Kishorwayin Mulanwar Soshal Midiyachya Waprache Samajik V Manasshashtriya Parinam V Samajkaryachi Madhasthi', '29 July 2025'],
        ['18', 'Vaishali S. Nagrale', 'Dr. R. S. Vhandkar', 'Naisargik Sheti V Rasaynik Sheti Karnarya Shetkaryanchya Aarthik, Samajik Aani Aarogya Sthitiwar Honara Parinam Aani Samajkaryachi Madhasthi', '29 July 2025'],
        ['19', 'Gajanan R. Jadhao', 'Dr. M. C. Chunche', 'Maharashtratil E-Prashashan ani Digital Seva Yojanacha Gramin Bhagatil Nagarikanwar Zalela Parinam: Sandhi, Adchani V Samajkarya Hastakshep', 'Not given'],
        ['20', 'Ashwini S. Mendhe', 'Dr. A. D. Satpute', 'Aadiwasi Kishorwayin Mulinna Yenarya Samajik, Mansik aani Aarogyavishayak Samasyanche Adhyayan, Shasnachya Upaiyojna Aani Samajkaryachi Madhasthi', 'Not given'],
      ] },
      { t: 'table', head: ['No.', 'Scholar', 'Supervisor'], rows: [
        ['21', 'Avyaansh R. Kumbhalkar', 'Dr. M. C. Chunche'],
        ['22', 'Gayatri K. Khobragade', 'Dr. S. G. Dhawad'],
        ['23', 'Amol R. Pokale', 'Dr. A. D. Satpute'],
        ['24', 'Somnath B. Gavhane', 'Dr. R. S. Vhandkar'],
        ['25', 'Pushpali B. Gobade', 'Dr. A. D. Satpute'],
        ['26', 'Ram S. Choure', 'Dr. A. D. Satpute'],
        ['27', 'Mohammad Z. Attar', 'Dr. M. C. Chunche'],
        ['28', 'Savitra V. Irmale', 'Dr. M. C. Chunche'],
        ['29', 'Atharva V. Patil', 'Dr. S. G. Dhawad'],
        ['30', 'Pravin S. Meshram', 'Dr. S. G. Dhawad'],
      ], caption: 'Admitted scholars whose research title and registration date are not yet on the list.' },
      { t: 'docs', items: [{ label: 'Ph.D. candidate list (PDF)', href: '/documents/research/PhD-candidate-list.pdf' }] },
    ],
  },
  {
    path: '/programmes/research-centre', title: 'Dr. Kailash Satyarthi Higher Learning and Research Center', group: 'programmes',
    desc: 'Dr. Kailash Satyarthi Higher Education and Research Center at Kumbhalkar College of Social Work, Wardha. Recognised by Nagpur University from 2023-24.',
    lead: 'Recognised by Nagpur University from the 2023-24 session.',
    blocks: [
      P('Kumbhalkar College of Social Work is run by Rashtrasant Tukadoji Maharaj Technical and Educational Society and is affiliated to Rashtrasant Tukadoji Maharaj Nagpur University. The university has recognised the college\'s Higher Education and Research Center from the academic session 2023-24.'),
      P('The center gives students in Wardha district and across Maharashtra a place to build a career in research. Students can do original research on specific problems and put their findings before the government.'),
      P('The idea came from the late Yogeshji Kumbhalkar, who wanted a research center for capable, research-minded students. The Secretary of the institution, Mr. Yugant Kumbhalkar, carried the vision forward. After discussion with the Principal and the head of the center, the center was named after Dr. Kailash Satyarthi, who has made a major contribution to society. The name is meant to inspire students to complete their research with integrity.'),
      P('Many applications came in when the center opened. Following the university\'s doctoral guidelines, the college set up a Research Advisory Committee (RAC) from among the university\'s appointed members. The committee guides research students and helps them submit well-prepared proposals. 22 Ph.D. students are currently enrolled through the center, under six supervisors.'),
      H('What the center offers'),
      L(
        'A Research Advisory Committee (RAC) within the college',
        'Coursework facilities for research students',
        'Experienced Ph.D. supervisors in the college',
        'MOUs with research experts from other fields, to guide students',
      ),
      H('Supervisors'),
      L('Dr. Chandu K. Popatkar', 'Dr. Sunil M. Totade', 'Dr. Nalini M. Bhagat', 'Dr. Mahadeo C. Chunche', 'Dr. Ashok D. Satpute', 'Dr. Rameshwar Vhandkar'),
      P('The research cell has a committee of the Director, Principal, Vice-Principal, the coordinator of the cell, the head of every department and interested faculty members. Supervisors and numbers are from the 2026-27 prospectus.'),
      TODO('The research area of each supervisor.'),
      H('Survey reports'),
      { t: 'docs', items: [
        { label: 'Baseline survey report, Zadshi (Takli) village, Seloo taluka', href: '/documents/research/Baseline-Survey-Report-Zadshi-Takli.pdf' },
        { label: 'Ground survey report of Wardha city, 2026', href: 'https://drive.google.com/file/d/1UXwZYbntzA67wcRsQ7uj0SooXqhGs0Sr/view' },
      ] },
    ],
  },
  {
    path: '/programmes/academic-calendar', title: 'Academic calendar', group: 'programmes',
    desc: 'Academic calendar of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      H('Session 2026-27 at a glance'),
      { t: 'table', head: ['Activity', 'Dates'], rows: [
        ['First term', '16 June 2026 to 31 October 2026'],
        ['Second term', '1 December 2026 to 30 April 2027'],
        ['Theory classes, UG', '20 July 2026 to 20 October 2026, and 15 December 2026 to 30 March 2027'],
        ['Theory classes, PG', '17 August 2026 to 30 December 2026, and 1 January 2027 to 15 April 2027'],
        ['Orientation, UG', '21 to 29 July 2026, and 16 to 23 December 2026'],
        ['Orientation, PG', '18 to 24 August 2026, and 2 to 6 January 2027'],
        ['Observational agency visit', 'BSW I: 1 to 10 August 2026. MSW I: 20 to 30 August 2026. MSW III: 1 to 9 September 2026'],
        ['Skill laboratory workshop', 'Every Saturday, from 1 August 2026 to 14 October 2026 (UG), 1 September to 15 December 2026 (PG), and 5 January to 30 March 2027'],
        ['MSW research synopsis submission', '21 to 30 September 2026'],
        ['Rural camp', '27 January to 5 February 2027'],
        ['College annual function', '10 to 15 February 2027'],
        ['Report submission', 'BSW group research project before 10 March 2027, MSW research project before 31 March 2027'],
        ['University examinations, vacations and admission procedure', 'As per the university notification'],
      ], caption: 'From the academic calendar printed in the 2026-27 prospectus (dated 16 October 2026). Subject to change with the prior permission of the Principal.' },
      H('Earlier calendar'),
      P('The calendar below is the one issued for the 2023-24 session. It is kept for reference only.'),
      { t: 'embed', href: docs.academicCalendar.href, title: 'Academic calendar 2023-24 (PDF)' },
    ],
  },

  /* ------------------------------------------------------------ Admissions */
  {
    path: '/admissions', title: 'Admissions', group: 'admissions',
    desc: 'How to apply to Kumbhalkar College of Social Work, Wardha: prospectus, admission procedure and fee structure.',
    lead: 'Everything you need to apply, in one place.',
    blocks: [
      H('How to apply'),
      { t: 'list', ordered: true, items: [
        'Choose a programme: BSW, MSW or Ph.D.',
        'Fill in the online admission form.',
        'Submit your documents as listed in the admission procedure.',
      ] },
      { t: 'cta', label: 'Open the admission form', href: '/admissions/apply#admission-form' },
      P('The last date to apply and the merit list dates follow the university notification each year. The details on this page are from the 2026-27 prospectus and may change for 2027-28.'),
      { t: 'docs', items: [docs.prospectus, docs.admissionProcedure, docs.fees], title: 'Download' },
      TODO('Prospectuses of 2022-23 to 2025-26, so that the last three to five years are available as PDFs.'),
      H('Medical examination'),
      P('Under the guidelines of Rashtrasant Tukadoji Maharaj Nagpur University, every student must have a medical examination by a qualified medical officer at admission. The college has separate forms for male and female students. See the Health facilities page.'),
      H('Programmes, seats and eligibility'),
      { t: 'table', head: ['Programme', 'Seats', 'Eligibility', 'Duration'], rows: [
        ['Bachelor of Social Work (BSW)', '60', 'H.S.C. or H.S.V.C. (Class 12)', 'Three years'],
        ['Master of Social Work (MSW)', '60', 'B.S.W. or any graduate', 'Two years'],
        ['Ph.D. in Social Work', 'As per the university direction', 'M.S.W. with at least 55% marks, and a pass in the Ph.D. Entrance Test (PET). UGC-NET (including JRF), SET or M.Phil. holders may be exempted.', 'Three to five years, full time or part time'],
        ['Certificate course in counselling (12 credits)', '30', 'Any graduate', 'Six months'],
      ] },
      H('How selection works'),
      P('Collect the application form attached to the prospectus and submit it to the office before the deadline. The admission committee interviews each candidate, and selection is based on academic performance and the interview. MSW admission may include an entrance exam.'),
      P('For the online route, register with a valid email address and mobile number, receive a username and password by SMS and email, complete the form, take a printout and submit it with the documents. Incomplete submissions are rejected. Upload a recent photograph of 35 x 45 mm at 72 to 150 DPI.'),
      H('Documents to submit with the form'),
      { t: 'list', ordered: true, items: [
        'Original leaving or transfer certificate',
        'Mark sheet of the last qualifying examination',
        '10th pass mark sheet',
        'Two recent passport size photographs',
        'Caste certificate, for SC and ST students',
        'Caste certificate and non-creamy layer certificate, for OBC, SBC and VJNT students',
        'Gap certificate, if there is a gap in studies',
        'Aadhar card',
        'Voting card',
        'Eligibility and migration certificate (essential at the time of admission)',
        'No objection certificate from the employer, for employed candidates',
      ] },
      H('Scholarships and awards'),
      L(
        'Government of Maharashtra Scholarship, for meritorious and underprivileged students as per the state government',
        'Dr. Yogesh Kumbhalkar Educational Scholarship, with a 100% tuition fee waiver in the undergraduate programme for students from disadvantaged backgrounds',
        'Meritorious Student Scholarship, for the final year exam topper',
        'Sports Scholarship, a cash benefit for students who excel at university, state, national or international level',
        'Best Student Award, for outstanding academic and co-curricular performance',
        'Cultural Award, a cash benefit for talent at university, state, national or international level',
        'Best Reader Award, given by the college library',
      ),
      P('In 2025-26 students also received the Yogeshji Kumbhalkar Education and Research Foundation scholarship, the Swadhar Yojana scholarship and the Pandit Dindayal Upadhyay Swayam Yojana scholarship, as recorded in Sankalp 2025-26.'),
      P('A college-level committee selects the recipients.'),
      H('Hostel'),
      P('The college does not have hostel facilities for students, as recorded in the NAAC peer team report of 2022.'),
    ],
  },
  {
    path: '/admissions/fee-structure', title: 'Fee structure', group: 'admissions',
    desc: 'Fee structure of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      H('Fees for session 2026-27'),
      { t: 'table', head: ['Class', 'Tuition', 'College fees, including tuition', 'University and activity fees', 'Total, full fees', 'Total, scholarship holders'], rows: [
        ['BSW I', '800', '2,063', '1,792', '3,855', '1,323'],
        ['BSW II', '800', '1,856', '1,734', '3,590', '1,117'],
        ['BSW III', '800', '1,881', '1,734', '3,615', '1,142'],
        ['MSW I', '1,000', '2,322', '2,646', '4,968', '1,722'],
        ['MSW II', '1,000', '2,356', '2,588', '4,944', '1,757'],
      ], caption: 'Rupees per year, from the 2026-27 prospectus. Students of other universities pay extra fees as per Nagpur University for registration, and a migration fee of Rs. 200.' },
      H('Refund and cancellation'),
      L(
        'Fees and other charges are as per Rashtrasant Tukadoji Maharaj Nagpur University regulations',
        'Fees once paid are not refundable or transferable',
        'Admission is subject to university and college rules',
        'If discrepancies are found, the admission is cancelled and the fees are not refunded',
      ),
      P('The fees shown are for the 2026-27 session. Any change for 2027-28 will be published on this page.'),
    ],
  },

  /* ----------------------------------------------------------- Campus life */
  {
    path: '/campus/placement', title: 'Training and placement', group: 'campus',
    desc: 'Krushnalila Training and Placement (Internship) Cell at Kumbhalkar College of Social Work, Wardha.',
    lead: 'The Krushnalila Training and Placement (Internship) Cell.',
    blocks: [
      P('The Cell has worked for the last 15 years with final-year BSW and MSW students. It supports their overall development, and helps them with internships and job opportunities. It places students with NGOs, companies and government offices, and it runs programmes that prepare students to meet the expectations of NGOs and industry. It also arranges competitive exam guidance, led by the director of the competitive class and by recent successful candidates, along with other internal and external activities.'),
      P('The Training and Placement Committee for 2025-26 is coordinated by Dr. Rameshwar Vhandkar, with Dr. Satish Dhawad and Prof. Rajesh Tandekar as members. It runs activities for personality development, employability and career guidance.'),
      H('Block placement training agencies'),
      L(
        'Chaitanya Mental Health Hospital, Katraj, Pune',
        'Adarsh Foundation, Chhatrapati Sambhajinagar',
        'Rose Foundation, Mumbai',
        'Maharashtra State Rural Livelihood Mission, Wardha',
        'Acharya Vinoba Bhave Rural Hospital, Sawangi (Meghe), Wardha',
        'Sanzagram Samarpan Pratisthan, Maldur, Gurukunj Mozari, Amravati',
        'Snehalaya, Ahilyanagar',
        'Bajaj Foundation, Wardha',
      ),
      P('Graduates work in social welfare institutions, healthcare settings, education and probation offices, and in CSR activities and civil society organisations.'),
      H('Placement figures'),
      { t: 'table', head: ['Programme', 'Year of graduation', 'Graduating in time', 'Placed', 'Median salary', 'Higher studies'], rows: [
        ['B.S.W.', '2022-23', '8', '1', 'Rs. 3,00,000', '7'],
        ['B.S.W.', '2023-24', '23', '7', 'Rs. 3,40,000', '16'],
        ['B.S.W.', '2024-25', '28', '8', 'Rs. 3,36,000', '20'],
        ['M.S.W.', '2022-23', '57', '53', 'Rs. 5,80,000', '4'],
        ['M.S.W.', '2023-24', '55', '51', 'Rs. 6,35,000', '4'],
        ['M.S.W.', '2024-25', '62', '59', 'Rs. 6,28,000', '3'],
      ], caption: 'As submitted by the college to NIRF 2026. Median salary is per year.' },
      H('Objectives'),
      { t: 'list', ordered: true, items: [
        'Competitive examination guidance for college students',
        'Practical experience through internship (block placement training)',
        'Campus interviews for final-year students',
      ] },
      H('Aims'),
      { t: 'list', ordered: true, items: [
        'Train students to improve their skills and do well',
        'Keep a good code of conduct among students during selection and placement',
        'Help organisations and industries run their campus drives effectively',
      ] },
      H('Campus placement procedure'),
      { t: 'list', ordered: true, items: [
        'The student first applies to the Principal, and the application goes on to the placement officer.',
        'A student who wishes to apply to a particular organisation gives their willingness to the Training and Placement Office before the deadline.',
        'The office gives every registered student a chance to secure a job.',
        'If a student decides to withdraw an accepted job offer, they must tell the organisation through the office at once.',
        'A student selected at a campus interview completes the employer\'s formalities (for example a medical test) and joins within the stipulated time. Placed students update the Cell on their progress, and the Cell collects feedback from employers. Selected students are expected to work at least one year in the organisation.',
      ] },
      H('Code of conduct during interviews'),
      { t: 'list', ordered: true, items: [
        'Report to the placement cell at least 30 minutes before the interview.',
        'Keep an updated copy of your resume with a recent photograph.',
        'Keep enough photocopies of documents, certificates and photographs, in order.',
        'Dress neatly in formal clothes and polished formal shoes.',
      ] },
      H('Committee'),
      { t: 'table', head: ['Name', 'Position', 'Contact'], rows: [
        ['Dr. Rameshwar Vhandkar, Associate Professor (M.S.W., M.Phil., Ph.D., NET, SET)', 'Co-ordinator', '9021204340, ram.hondkar@gmail.com'],
        ['Dr. Satish Dhawad, Professor (M.S.W., M.Phil., NET, Ph.D.)', 'Member', '9850295004, satish_dhawad@rediffmail.com'],
        ['Prof. Rajesh Tandekar, Assistant Professor (M.A. English, NET)', 'Member', '9545333942, rajesh.tandekar@rediffmail.com'],
      ] },
    ],
  },
  {
    path: '/campus/nss', title: 'National Service Scheme (NSS)', group: 'campus',
    desc: 'NSS unit of Kumbhalkar College of Social Work, Wardha: aims, objectives, activities and procedures.',
    lead: 'The NSS unit has been active since the college began in 1993.',
    blocks: [
      H('Aim of NSS'),
      P('The National Service Scheme gives an extension dimension to higher education and orients students to community service while they study. College students can drift away from village and slum communities. NSS works to wake their social conscience and let them work with people in villages and slums, so that they meet the realities of life and change how they see society.'),
      P('Kumbhalkar College of Social Work started its NSS unit in 1993, the year the college was established. The college is known as an active NSS college, through its students\' participation in state-level camps.'),
      H('Objectives'),
      L(
        'Understand the community in which they work',
        'Understand themselves in relation to their community',
        'Identify the needs and problems of the community and join in solving them',
        'Develop a sense of social and civic responsibility',
        'Use their knowledge to find practical solutions to individual and community problems',
        'Build the competence needed for group living and sharing responsibilities',
        'Gain skills in mobilising community participation',
        'Acquire leadership qualities and a democratic attitude',
        'Develop the capacity to meet emergencies and natural disasters',
        'Practise national integration and social harmony',
      ),
      H('The motto'),
      P('"Not me but you." It stands for democratic living, selfless service, and respect for another person\'s point of view. The NSS wing gives students hands-on experience of community service.'),
      H('What the unit does'),
      L(
        'Regular one-day camps and seven-day special camps in adopted villages of Wardha district',
        'One active NSS unit of 100 volunteers, with trained programme officers',
        'Government programmes including traffic awareness, tree plantation, HIV/AIDS awareness, Red Ribbon Club, Poshan Abhiyan, Swachh Bharat Abhiyan, Communal Harmony Week, life skill training, national festivals, Digital India, vigilance awareness, National Girl Child Day, International Women\'s Day, International Yoga Day, cyber hygiene, Azadi Ka Amrit Mahotsav, anti-drug abuse, electoral literacy, Constitution Day and blood donation camps',
        'Students enrol voluntarily in the first year',
      ),
      H('Structure and roles'),
      L(
        'NSS Programme Officer: appointed by the Principal. Manages the unit, follows university and government guidelines, plans yearly activities, keeps records, trains volunteers and reports to the university NSS cell.',
        'NSS volunteers: take part in activities and meetings, and complete 120 hours of service each academic year.',
        'Advisory committee: faculty, community representatives and student leaders. Guides planning, helps find resources and reviews the programme.',
      ),
      H('Code of conduct'),
      L('Respect and integrity in all dealings', 'No discrimination, and activities open to everyone', 'Punctuality at all scheduled activities', 'Confidentiality of sensitive information'),
      H('NSS in 2025-26'),
      P('Dr. Ashok Satpute is the NSS coordinator. About 100 volunteers took part through the year in tree planting, cleanliness drives, shramdaan, and awareness programmes on AIDS and the Constitution. They marked Yoga Day, Van Mahotsav, Youth Day, Independence Day, Teachers Day, Gandhi Jayanti, NSS Day, Constitution Day, World AIDS Day and Women\'s Day. In January 2026, 50 volunteers took part in a special rural camp with cleanliness, health check-up and awareness programmes.'),
      TODO('Contact details of the NSS coordinator.'),
    ],
  },
  {
    path: '/campus/sports', title: 'Games and sports', group: 'campus',
    desc: 'Games and Sport Committee of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      P('The Games and Sport Committee works for students of the BSW and MSW courses, which the college has run since 1993 under RTM Technical and Education Society, Nagpur, and Nagpur University. The co-ordinator is Asst. Prof. Rajesh B. Tandekar. The senior member is Prof. Kishor S. Dhoble. The Principal is the secretary of the committee and looks after records, communication and coordination.'),
      H('Objectives'),
      { t: 'list', ordered: true, items: [
        'Inspire students toward co-curricular activities through annual sports events',
        'Raise student participation in college, university, state and national games and sports',
        'Set guidelines for planning, organising and running games and sports events',
      ] },
      H('How events are run'),
      { t: 'list', ordered: true, items: [
        'Event planning: the committee sets objectives, audience, resources, dates, schedules and venues, following the Nagpur University format and rules.',
        'Team selection: selection criteria, trials and announcement of teams.',
        'Running the event: set-up of equipment and facilities, with transport and accommodation where needed.',
        'Safety: first aid and emergency services at the venue, and a way to handle injuries.',
        'Communication: promotion through social media and posters, and notices to participants and officials.',
        'Evaluation and documentation: a review after each event, with records of plans and reports. The procedure is reviewed every year.',
      ] },
    ],
  },
  {
    path: '/campus/health-facilities', title: 'Health facilities', group: 'campus',
    desc: 'Medical facility at Kumbhalkar College of Social Work, Wardha: mandatory medical examination and a woman medical officer.',
    blocks: [
      P('Kumbhalkar College of Social Work, Wardha, has run since the academic year 1993-94 and offers the BSW, MSW and Ph.D. programmes. Under the guidelines of Rashtrasant Tukadoji Maharaj Nagpur University, every student must have a medical examination by a qualified medical officer at admission.'),
      P('The college has appointed doctors for these examinations for many years. As the university circular requires, there are separate forms for male and female students. Students fill in their personal details, a qualified medical officer reviews the form, and the doctor gives recommendations if any health issue is found.'),
      P('From the 2024-25 session, the college has appointed Dr. Rani Y. Kumbhalkar, MBBS, as the medical officer for student health examinations. Women are about two thirds of the college\'s students (173 of 257 in the NIRF 2026 data), so a woman doctor helps them discuss health concerns openly and comfortably.'),
    ],
  },
  {
    path: '/campus/alumni', title: 'Alumni', group: 'campus',
    desc: 'Alumni of Kumbhalkar College of Social Work, Wardha: alumni list, registration form and governing body.',
    blocks: [{ t: 'form', kind: 'alumni' }, { t: 'docs', items: alumniDocs }, TODO('Alumni stories.')],
  },
  {
    path: '/campus/students-zone', title: "Students' zone", group: 'campus',
    desc: 'Report formats and documents for students of Kumbhalkar College of Social Work, Wardha.',
    blocks: [{ t: 'docs', items: studentDocs, title: 'Formats and guidelines' }],
  },
  {
    path: '/campus/library', title: 'Library department', group: 'campus',
    desc: 'Library department of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      { t: 'embed', href: docs.library.href, title: 'Library department (PDF)' },
      P('The librarian is Dr. Varsha Patil.'),
      { t: 'facts', items: [
        ['Books and other materials', '10,858'],
        ['Theses and dissertations', '1,913'],
        ['Monthly magazines', '10'],
        ['Journals', '8'],
        ['Daily newspapers', '10'],
        ['Weekly newspapers', '2'],
        ['Computers', '7'],
        ['Printers', '1'],
      ] },
      P('Figures are from the library information sheet for 2025-26, dated 14 August 2026.'),
      { t: 'docs', items: [disclosure.library] },
      P('The library is fully computerised, with an Online Public Access Catalogue (OPAC), subscriptions to national and international journals and databases including N-list, and a digital library of research theses and in-house publications. It runs a Know Your Library programme, information literacy sessions and a Best Reader Award.'),
      H('Timings and membership'),
      P('The library is open from Monday to Saturday, 8.30 a.m. to 5.30 p.m. Ex-students can take library membership. Research scholars and ex-students may borrow books for study with the Principal\'s permission.'),
    ],
  },
  {
    path: '/campus/e-library', title: 'E-library', group: 'campus',
    desc: 'E-library resources of Kumbhalkar College of Social Work, Wardha.',
    blocks: [{ t: 'embed', href: docs.elibrary.href, title: 'E-library (PDF)' }],
  },
  {
    path: '/campus/magazine', title: 'College magazine', group: 'campus',
    desc: 'The college magazine of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      P('Sankalp is the annual magazine of the college. It carries messages from the President, Secretary and Principal, articles by students and faculty, reports of the college committees and photographs of the year\'s programmes.'),
      { t: 'docs', items: [{ label: 'Sankalp 2025-26 (annual magazine)', href: '/documents/sankalp-2026.pdf', note: 'Large file, about 53 MB' }, { label: 'Sankalp 2024-25 (annual magazine)', href: '/documents/sankalp-2025.pdf', note: 'Large file, about 41 MB' }, { label: 'Sankalp 2022-23 (annual magazine)', href: docs.magazine.href, note: 'About 14 MB' }], title: 'Annual magazine, latest first' },
      TODO('The Sankalp 2023-24 issue, to complete the last five years.'),

    ],
  },
  {
    path: '/campus/gallery', title: 'Gallery', group: 'campus',
    desc: 'Photo gallery of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      P('Photographs from recent sessions: convocation, programmes and guests, awareness campaigns, educational visits and student achievements.'),
      { t: 'gallery', groups: mergeGallery([
        { title: 'Convocation, 1 August 2026', text: 'Graduates of the BSW and MSW programmes with their degree certificates, guests on the dais with the Sankalp 2025-26 issue, guests releasing a prospectus of the Institute of Social Impact and Development, and the audience.', alt: 'Convocation ceremony at the college', images: [{ src: '/gallery/convocation-graduates.jpg', w: 1500, h: 1001 }, { src: '/gallery/convocation-guests.jpg', w: 1500, h: 1001 }, { src: '/gallery/prospectus-release-1.jpg', w: 1500, h: 1001 }, { src: '/gallery/prospectus-release-2.jpg', w: 1500, h: 1001 }, { src: '/gallery/convocation-audience.jpg', w: 1500, h: 1001 }] },
        { title: 'Programmes and guests', text: 'A youth programme with students, faculty and guests, a workshop and a felicitation with invited speakers, the World AIDS Day programme on 1 December 2025, and an exchange of a memorandum of understanding.', alt: 'Students, faculty and guests at a college programme', images: [{ src: '/gallery/youth-programme.jpg', w: 1600, h: 900 }, { src: '/gallery/workshop-certificate.jpg', w: 1400, h: 1054 }, { src: '/gallery/felicitation.jpg', w: 1280, h: 960 }, { src: '/gallery/aids-day.jpg', w: 1400, h: 928 }, { src: '/gallery/mou-exchange.jpg', w: 1400, h: 713 }, { src: '/gallery/workshop-dais.jpg', w: 1600, h: 735 }] },
        { title: 'Faculty and classroom', text: 'Faculty and staff with a newly released book, Empowering Women, and a classroom session with students and faculty.', alt: 'Faculty, staff and students at the college', images: [{ src: '/gallery/book-release.jpg', w: 1400, h: 1050 }, { src: '/gallery/classroom.jpg', w: 1600, h: 814 }, { src: '/gallery/classroom-session.jpg', w: 1480, h: 980 }] },
        { title: 'Awareness campaigns', text: 'Students and faculty with Sustainable Development Goal boards, a programme on the elimination of violence against women with a police officer as guest, and a street awareness campaign.', alt: 'Students at an awareness programme', images: [{ src: '/gallery/sdg-group.jpg', w: 1600, h: 900 }, { src: '/gallery/police-awareness.jpg', w: 1600, h: 605 }, { src: '/gallery/street-campaign.jpg', w: 1280, h: 630 }, { src: '/gallery/police-awareness-2.jpg', w: 1600, h: 672 }, { src: '/gallery/bus-stand.jpg', w: 1280, h: 960 }] },
        { title: 'Educational visits', text: 'Students and faculty at Sanjhagram, with partner agencies, at a district prison and a memorial building, at a workshop at the Gramopayogi Vigyan Kendra in Wardha, and at MGIRI, Wardha.', alt: 'Students and faculty on an educational visit', images: [{ src: '/gallery/sanjhagram.jpg', w: 1600, h: 859 }, { src: '/gallery/agency-visit.jpg', w: 1280, h: 576 }, { src: '/gallery/gramopayogi.jpg', w: 1600, h: 740 }, { src: '/gallery/mgiri.jpg', w: 1280, h: 550 }, { src: '/gallery/visit-steps.jpg', w: 1280, h: 576 }, { src: '/gallery/visit-group-2.jpg', w: 1280, h: 576 }, { src: '/gallery/visit-group-3.jpg', w: 1600, h: 732 }, { src: '/gallery/workshop-yavatmal-2.jpg', w: 1600, h: 560 }, { src: '/gallery/manohar-smruti.jpg', w: 1280, h: 560 }, { src: '/gallery/dam-visit.jpg', w: 720, h: 540 }, { src: '/gallery/prison-visit.jpg', w: 1040, h: 780 }] },
        { title: 'Competitions and skills training', text: 'A district-level inter-college street play competition, certificate distribution at an employability skills training programme, and certificate winners at an inter-college event.', alt: 'Students with certificates', images: [{ src: '/gallery/drama-competition.jpg', w: 1280, h: 635 }, { src: '/gallery/skills-training.jpg', w: 1600, h: 720 }, { src: '/gallery/certificates-hall.jpg', w: 1156, h: 866 }] },
        { title: 'World Toilet Day, 19 November', text: 'Students of the college marked World Toilet Day with Sustainable Development Goal posters on sanitation, water and equality.', alt: 'Students holding Sustainable Development Goal posters on World Toilet Day', images: [{ src: '/gallery/toilet-day-1.jpg', w: 1400, h: 788 }, { src: '/gallery/toilet-day-station.jpg', w: 1280, h: 720 }, { src: '/gallery/toilet-day-2.jpg', w: 900, h: 1600 }] },
        { title: 'Sports', text: 'The college cricket team with faculty, the pitch puja before a cricket tournament, medal winners at an inter-collegiate sports meet, and a karate championship win.', alt: 'College sportspersons with faculty', images: [{ src: '/gallery/cricket.jpg', w: 1400, h: 784 }, { src: '/gallery/medalists.jpg', w: 1280, h: 720 }, { src: '/gallery/cricket-puja.jpg', w: 1400, h: 1050 }, { src: '/gallery/karate.jpg', w: 750, h: 562 }] },
        { title: 'Study tours', text: 'BSW and MSW students and faculty setting out on educational study tours.', alt: 'Students and faculty in front of a study tour bus', images: [{ src: '/gallery/study-tour-1.jpg', w: 1400, h: 1050 }, { src: '/gallery/study-tour-2.jpg', w: 1400, h: 788 }] },
        { title: 'CSR activities', text: 'The college adopted five schools in Wardha district to raise the quality of education. These photographs are from the opening of a robotics and STEM lab at a municipal primary school.', alt: 'Opening of a robotics and STEM lab at a municipal primary school in Wardha', images: [{ src: '/gallery/school-1.jpg', w: 720, h: 439 }, { src: '/gallery/school-2.jpg', w: 720, h: 439 }, { src: '/gallery/school-3.jpg', w: 720, h: 438 }, { src: '/gallery/stem-lab-1.jpg', w: 1500, h: 1000 }, { src: '/gallery/stem-lab-2.jpg', w: 1500, h: 1000 }, { src: '/gallery/stem-lab-3.jpg', w: 1500, h: 1000 }] },
        { title: 'Programmes for the Sustainable Development Goals', text: 'International Day of Education at a Zilla Parishad school, and a World AIDS Day rally with posters made by social work students.', alt: 'Students and staff at a Sustainable Development Goals programme', images: [{ src: '/gallery/sdg-2.jpg', w: 720, h: 441 }, { src: '/gallery/sdg-3.jpg', w: 720, h: 440 }] },
        { title: 'Orientation and awareness sessions', text: 'Sessions for students on research guidance and SWAYAM online courses, and the Career Cell series where professionals speak with students.', alt: 'Students at an orientation and awareness session in the college', images: [{ src: '/gallery/talks-2.jpg', w: 720, h: 379 }, { src: '/gallery/talks-3.jpg', w: 720, h: 441 }] },
        { title: 'Institutional visits and study tours', text: 'MSW and BSW students visit hospitals, schools, government offices and voluntary organisations in Wardha, Sawangi (Meghe), Mozari and Amravati district, as part of fieldwork learning.', alt: 'Students on an institutional visit or study tour', images: [{ src: '/gallery/visits-1.jpg', w: 720, h: 379 }, { src: '/gallery/visits-2.jpg', w: 720, h: 368 }, { src: '/gallery/visits-3.jpg', w: 720, h: 378 }, { src: '/gallery/visits-4.jpg', w: 720, h: 441 }, { src: '/gallery/visits-5.jpg', w: 720, h: 440 }, { src: '/gallery/visits-6.jpg', w: 720, h: 440 }] },
        { title: 'Programmes through the year', text: 'Memorial days and commemorations, a cyber safety session, and Reading Inspiration Day, held by the library on the birth anniversary of Dr. A. P. J. Abdul Kalam.', alt: 'Faculty, staff and students at a college programme', images: [{ src: '/gallery/year-1.jpg', w: 720, h: 343 }, { src: '/gallery/year-2.jpg', w: 720, h: 441 }, { src: '/gallery/year-3.jpg', w: 720, h: 441 }, { src: '/gallery/year-4.jpg', w: 720, h: 379 }, { src: '/gallery/year-5.jpg', w: 720, h: 440 }, { src: '/gallery/year-6.jpg', w: 720, h: 440 }] },
        { title: 'NSS, sports and student events', text: 'NSS awareness rallies, university sports, and a state-level college parliament in Baramati.', alt: 'Students at an NSS, sports or student event', images: [{ src: '/gallery/nss-1.jpg', w: 720, h: 440 }, { src: '/gallery/nss-2.jpg', w: 720, h: 379 }, { src: '/gallery/nss-3.jpg', w: 720, h: 441 }, { src: '/gallery/nss-4.jpg', w: 720, h: 441 }, { src: '/gallery/nss-5.jpg', w: 720, h: 440 }, { src: '/gallery/nss-6.jpg', w: 720, h: 440 }] },
        { title: 'Annual gathering and NSS rural camp', text: 'The annual Sneh Sammelan, and the NSS rural camp held at Zadshi (Thakli).', alt: 'Annual gathering or NSS rural camp', images: [{ src: '/gallery/annual-1.jpg', w: 720, h: 448 }, { src: '/gallery/annual-2.jpg', w: 720, h: 394 }, { src: '/gallery/annual-3.jpg', w: 720, h: 383 }, { src: '/gallery/annual-4.jpg', w: 720, h: 448 }, { src: '/gallery/annual-5.jpg', w: 720, h: 448 }, { src: '/gallery/annual-6.jpg', w: 720, h: 447 }] },
  { title: 'New: ceremonies', text: '', alt: 'Faculty and guests presenting a memento on stage at a college programme', images: [{ src: '/gallery/awards-memento.jpg', w: 1600, h: 1128 }] },
  { title: 'New: fieldwork', text: '', alt: 'Students on a field visit', images: [
    { src: '/gallery/hospital-briefing.jpg', w: 1280, h: 864, alt: 'Students in white shirts and red scarves listening to a staff member during a hospital visit' },
    { src: '/gallery/hospital-bedside.jpg', w: 1280, h: 960, alt: 'Students at a patient\'s bedside during a hospital visit' },
    { src: '/gallery/village-visit.jpg', w: 1280, h: 892, alt: 'Students speaking with villagers during a field visit' },
    { src: '/gallery/village-elders.jpg', w: 720, h: 540, alt: 'Student volunteers with elderly residents during a village visit' },
    { src: '/gallery/home-visit-zadshi.jpg', w: 1280, h: 662, alt: 'Students visiting a woman at her home in Zadshi during the baseline survey' },
    { src: '/gallery/home-visit-takli-1.jpg', w: 1600, h: 827, alt: 'Students interviewing a woman at her home in Takli during the baseline survey' },
    { src: '/gallery/home-visit-takli-2.jpg', w: 1600, h: 827, alt: 'Students with a family at their doorway in Takli during the baseline survey' },
    { src: '/gallery/home-visit-hingni.jpg', w: 1600, h: 827, alt: 'Students recording the answers of a resident of Hingni during the baseline survey' },
    { src: '/gallery/home-visit-doorway.jpg', w: 1600, h: 900, alt: 'Students speaking with a woman at her doorway during the village survey' },
    { src: '/gallery/village-office-group.jpg', w: 1280, h: 960, alt: 'Students, faculty and villagers outside a village office' },
  ] },
  { title: 'New: awareness', text: '', alt: 'An awareness programme in a village', images: [
    { src: '/gallery/women-group-banner.jpg', w: 1280, h: 960, alt: 'Students, faculty and village women with a banner after an awareness programme' },
    { src: '/gallery/anganwadi-session.jpg', w: 1032, h: 774, alt: 'Women attending an awareness session in a community room' },
  ] },
  { title: 'New: schools', text: '', alt: 'Students and faculty at a primary school', images: [
    { src: '/gallery/school-classroom.jpg', w: 1280, h: 691, alt: 'Students and faculty with primary school children in a classroom at Sevagram' },
    { src: '/gallery/school-field.jpg', w: 1032, h: 774, alt: 'Students and faculty with village children in an open field' },
    { src: '/gallery/school-group.jpg', w: 1280, h: 960, alt: 'Students, teachers and children outside a Zilla Parishad primary school' },
    { src: '/gallery/school-yellow-tees.jpg', w: 1600, h: 900, alt: 'Faculty and schoolchildren in yellow T-shirts in a school yard' },
    { src: '/gallery/school-officials-group.jpg', w: 1599, h: 1066, alt: 'School children with officials and faculty at a school programme' },
    { src: '/gallery/school-demo.jpg', w: 1600, h: 900, alt: 'A teacher giving a practical demonstration to seated schoolchildren' },
  ] },
  { title: 'New: campus', text: '', alt: 'The college campus', images: [
    { src: '/gallery/students-faculty-group.jpg', w: 720, h: 350, alt: 'Students and faculty together for a group photograph' },
    { src: '/gallery/seminar-podium.jpg', w: 1600, h: 1008, alt: 'A speaker at the podium during a session in a seminar room' },
  ] },
  { title: 'New: year', text: '', alt: 'Staff and students at the college', images: [{ src: '/gallery/building-group.jpg', w: 1600, h: 1008, alt: 'Staff and students in front of the college building decorated with tricolour bunting' }] },
]) },
      TODO('Photographs from earlier years and from the programmes after the magazine went to print, with the event name and date for each.'),
    ],
  },
  {
    path: '/campus', title: 'Campus life', group: 'campus',
    desc: 'Student life at Kumbhalkar College of Social Work, Wardha: placement, NSS, sports, library, alumni and more.',
    lead: 'Placement, NSS, sports, library, alumni and student resources.',
    blocks: [{ t: 'hub', group: 'campus' }],
  },
  pending('/campus/incubation-centre', 'Incubation centre', 'campus', 'what the centre does, who runs it, how to take part'),

  /* ---------------------------------------------------------------- Quality */
  {
    path: '/quality', title: 'Quality and committees', group: 'quality',
    desc: 'IQAC, NAAC, NIRF and the committees and cells of Kumbhalkar College of Social Work, Wardha.',
    lead: 'Accreditation records, quality reports and the committees that keep the college accountable.',
    blocks: [{ t: 'hub', group: 'quality' }],
  },
  {
    path: '/quality/iqac', title: 'IQAC', group: 'quality',
    desc: 'Internal Quality Assurance Cell (IQAC) of Kumbhalkar College of Social Work, Wardha: members, minutes and MOUs.',
    lead: 'The Internal Quality Assurance Cell.',
    blocks: [
      H('Members'),
      { t: 'table', head: ['No.', 'Name', 'Role in the IQAC'], rows: [
        ['1', 'Dr. Chandu K. Popatkar', 'Chairman, Principal'],
        ['2', 'Dr. Rameshwar S. Vhandkar', 'IQAC Coordinator'],
        ['3', 'Dr. Mahadev C. Chunche', 'NAAC Coordinator'],
        ['4', 'Dr. Satish G. Dhawad', 'Professor'],
        ['5', 'Mr. Rajesh K. Kumbhalkar', 'Administrative member'],
        ['6', 'Mr. Ravindra L. Wadekar', 'Administrative member'],
        ['7', 'Dr. Sunil M. Totade', 'Member'],
        ['8', 'Dr. Varsha B. Patil', 'Member'],
        ['9', 'Mr. Rajesh B. Tandekar', 'Member'],
        ['10', 'Dr. Vilas P. Baile', 'Member'],
        ['11', 'Mr. Yugant Y. Kumbhalkar', 'Chairman of the trust'],
        ['12', 'Mr. Ashish Dhage', 'Alumni member'],
        ['13', 'Mrs. Sunita Zambre', 'Student member'],
        ['14', 'Mr. Pankaj Wanjari', 'Employer member'],
        ['15', 'Mr. Ravi M. Marpak', 'Stakeholder member'],
        ['16', 'Mr. Gajanan Kale', 'Member'],
      ] },
      { t: 'docs', items: [disclosure.iqac], title: 'Constitution of the cell' },
      { t: 'docs', items: [docs.iqacMinutes, docs.iqacMou], title: 'Minutes and MOUs' },
      { t: 'docs', items: [
        { label: 'IQAC SoP', href: '/documents/iqac/IQAC-SoP.pdf' },
        { label: 'IQAC yearly action plan, 2026-27', href: '/documents/iqac/IQAC-Yearly-Action-Plan-2026-27.pdf' },
      ], title: 'SoP and action plan' },
    ],
  },
  {
    path: '/quality/naac', title: 'NAAC', group: 'quality',
    desc: 'NAAC A+ accredited. NAAC records of Kumbhalkar College of Social Work, Wardha: Self Study Report, Peer Team Report 2022 and certificate.',
    blocks: [
      P('Kumbhalkar College of Social Work is accredited by the National Assessment and Accreditation Council (NAAC) with grade A+.'),
      { t: 'docs', items: [{ label: 'IIQA, 2021', href: '/documents/iqac/IIQA-KCSW-2021.pdf' }, docs.ssr, docs.peerTeam, docs.naacCertificate] },
      { t: 'facts', items: [
        ['Grade', 'A+'],
        ['CGPA', '3.35 on a four-point scale'],
        ['Cycle', 'Second cycle'],
        ['Date of certificate', '26 October 2022'],
        ['Valid up to', '25 October 2027'],
      ] },
      P('The certificate was issued by NAAC, an autonomous institution of the University Grants Commission, to Kumbhalkar College of Social Work, Kakawadi, Wardha, affiliated to Rashtrasant Tukadoji Maharaj Nagpur University.'),
    ],
  },
  {
    path: '/quality/nirf', title: 'NIRF', group: 'quality',
    desc: 'NIRF submissions of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      { t: 'docs', items: [docs.nirf2026Overall, docs.nirf2026College], title: 'NIRF 2026' },
      { t: 'docs', items: [docs.nirf2023Overall, docs.nirf2023College], title: 'NIRF 2023' },
      P('NIRF 2025, College category: rank band 201-300.'),
      P('The 2026-27 prospectus and the college notices of June to October 2026 all give the band as NIRF 2025, College category. The NIRF 2026 files above are the college\'s data submission, and no document gives a 2026 rank band.'),
    ],
  },
  {
    path: '/quality/counselling-committee', title: 'Counselling committee', group: 'quality',
    desc: 'Counselling committee of Kumbhalkar College of Social Work, Wardha: help for students with academic, personal and social problems.',
    blocks: [
      P('A college student is fairly independent. He or she chooses subjects by interest and makes their own decisions, but also faces problems that are academic, social, psychological, economic, professional or recreational. Some are easy to solve. For others the student needs help. The committee works with external counsellors where needed.'),
      H('Objectives'),
      { t: 'list', ordered: true, items: [
        'Build self-confidence and a sense of belonging in students who are troubled',
        'Help students recognise their abilities and limits',
      ] },
      H('How it works'),
      P('The committee sits in college on Thursdays and Fridays.'),
      L(
        'It works on psychological problems such as anxiety, depression and conflict',
        'It helps students cope with the problem and the situation around them',
        'It helps them recognise their own abilities and use the resources around them',
        'It helps them take responsible decisions to ease their suffering and become self-disciplined',
      ),
      H('Committee'),
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Prof. Vishakha Mankar', 'Convener'],
      ], caption: 'Session 2026-27.' },
    ],
  },
  {
    path: '/quality/exam-cell', title: 'Exam cell', group: 'quality',
    desc: 'Examination committee of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      P('Kumbhalkar College of Social Work is affiliated to Rashtrasant Tukadoji Maharaj Nagpur University, one of the oldest universities in central India, established on 4 August 1923 under the Maharashtra Public Universities Act. The university covers four districts: Nagpur, Wardha, Bhandara and Gondia.'),
      P('The college has an examination committee that works under the Principal for examinations held at college level.'),
      H('Functions'),
      L(
        'Conduct practical examinations for all classes, and written examinations held in the college, and send marks to the university online and offline as it instructs',
        'Hold unit tests for all classes and subjects',
        'Carry out examination duties as per the university schedule',
        'Arrange student seating',
        'Keep examination matters confidential',
        'Make every effort to run examinations smoothly at the college centre',
        'Have each paper checked by the concerned professor in the fixed period and send marks to the university',
        'Take disciplinary action against students who misbehave in examinations',
      ),
      H('Exam co-ordinators'),
      { t: 'table', head: ['Name', 'Designation', 'Contact'], rows: [
        ['Dr. Punam Yesambare (M.A. Marathi, M.Phil., Ph.D.)', 'Exam co-ordinator', '9890933980, punam.yesambare@gmail.com'],
        ['Prof. Gajanan R. Jadhao (B.A., B.Ed., M.S.W., NET)', 'Exam co-ordinator', '9763734227, prof.jadhao@gmail.com'],
      ] },
    ],
  },
  {
    path: '/quality/anti-ragging', title: 'Anti-ragging committee', group: 'quality',
    desc: 'Anti-ragging committee of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      P('The Anti-Ragging Committee works under the Maharashtra Prohibition of Ragging Act, 1999. The college has had the committee since the 2018-19 session, with a policy and rules that follow the 2018 directions of the Government of Maharashtra and the UGC. Ragging is harassment, intimidation or bullying that can cause physical or emotional harm.'),
      P('Most students come from rural areas, so the college takes special care of their safety. All teachers, non-teaching staff and the Principal stay alert so that no student is ragged.'),
      H('Objective'),
      P('To prevent and deal with ragging, and to keep the institution a safe place for students.'),
      H('Committee'),
      { t: 'table', head: ['No.', 'Name', 'Responsibility'], rows: [
        ['1', 'Dr. Vilas Baile', 'Convener'],
        ['2', 'Dr. Ashok Satpute', 'Member'],
        ['3', 'Dr. Varsha Patil', 'Member'],
      ], caption: 'Session 2026-27.' },
      H('National anti-ragging helpline'),
      P('Any student or parent can call the national helpline on 1800-180-5522 (toll free) or write to helpline@antiragging.in. The helpline works round the clock.'),
    ],
  },
  {
    path: '/quality/sexual-harassment-committee', title: 'Sexual harassment grievance cell', group: 'quality',
    desc: 'Grievance cell for sexual harassment (Vishakha committee) at Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      P('As directed by Rashtrasant Tukadoji Maharaj Nagpur University, the college has a Grievance Cell for Sexual Harassment. It is part of the college\'s internal committee system, which deals with complaints of sexual harassment under the POSH Act.'),
      H('Purpose'),
      { t: 'list', ordered: true, items: [
        'Give a clear and fair process for handling sexual harassment complaints',
        'Keep the workplace safe and respectful',
        'Follow the legal requirements of the POSH Act',
      ] },
      H('Who it covers'),
      P('All employees, contractors, interns and anyone else linked to the college, for incidents at the workplace or in work-related settings.'),
      H('Composition'),
      P('A senior woman employee as chairperson, with women members from different departments and levels, and optionally an external expert. The tenure is normally three years.'),
      { t: 'table', head: ['No.', 'Name', 'Responsibility'], rows: [
        ['1', 'Dr. Nalini Bhagat', 'Convener'],
        ['2', 'Dr. Varsha Patil', 'Member'],
        ['3', 'Mr. Rajesh Kumbhalkar', 'Member'],
      ], caption: 'Session 2026-27.' },
      P('The complaint procedure is on the Internal Complaints Committee page.'),
      P('In 2025-26 the committee was coordinated by Dr. Nalini Bhagat. No complaint was received from any woman employee or student during the session. On 25 November 2025 the college marked the Day for the Elimination of Violence against Women.'),
      { t: 'cta', label: 'Internal Complaints Committee', href: '/quality/internal-complaints-committee' },
    ],
  },
  {
    path: '/quality/internal-complaints-committee', title: 'Internal Complaints Committee (ICC)', group: 'quality',
    desc: 'Internal Complaints Committee (ICC) of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      P('As directed by Rashtrasant Tukadoji Maharaj Nagpur University, the college has an Internal Complaints Committee. In India it is required by the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013.'),
      H('What the ICC does'),
      L(
        'Receives and registers complaints of sexual harassment, and guides and supports the complainant',
        'Inquires into each complaint fairly and impartially, and recommends action if it is found valid',
        'Keeps the process confidential to protect the dignity and privacy of everyone involved',
        'Runs awareness and sensitisation programmes, and reports every year on the cases received, resolved and pending',
      ),
      H('Members'),
      { t: 'table', head: ['No.', 'Name', 'Designation'], rows: [
        ['1', 'Dr. Nalini Bhagat', 'Head of the Committee'],
        ['2', 'Mr. Gajanan Jadhav', 'Member'],
        ['3', 'Dr. Varsha Patil', 'Member'],
        ['4', 'Mr. Rajesh Kumbhalkar', 'Member'],
        ['5', 'Adv. Priyadarshini Dambhare', 'Legal Advisor'],
        ['6', 'Mrs. Kiran K. Dhokale', 'NGO Representative'],
      ], caption: 'As per the Standard Operating Procedure of the ICC.' },
      H('Who it covers'),
      P('Students, teaching and non-teaching staff, contractual, temporary, visiting and outsourced staff, interns, volunteers and visitors. It covers incidents on the college premises, in academic activities, fieldwork, internships, educational tours and college events, and relevant online interactions.'),
      H('How to make a complaint'),
      { t: 'list', ordered: true, items: [
        'Submit a written complaint to the ICC. You may send it to the committee\'s designated email, put it in the complaint box, or give it directly to any ICC member. If you need help writing it, the college will provide it.',
        'The ICC reviews the complaint and checks whether it falls within its jurisdiction.',
        'The committee holds a fair, confidential and time-bound inquiry, and both parties are heard.',
        'The ICC prepares a report with its findings and recommendations and sends it to the competent authority.',
        'The competent authority takes appropriate action under the applicable rules and follows it up.',
      ] },
      TODO('The ICC\'s designated email address and where the complaint box is placed.'),
      H('Time limits'),
      P('These follow the Sexual Harassment of Women at Workplace Act, 2013.'),
      L(
        'A complaint should ordinarily be made within 3 months of the incident, or of the last incident in a series. The ICC may extend this by a further 3 months for recorded reasons.',
        'The inquiry should ordinarily be completed within 90 days, and the report submitted within 10 days after that.',
        'The employer or competent authority acts on the recommendations within 60 days.',
        'An appeal may be made within 90 days, as the Act provides.',
      ),
      H('Confidentiality and protection'),
      P('The ICC keeps confidential the identity of the complainant and the respondent, the witnesses and their statements, the evidence, and the inquiry proceedings and findings. This holds unless the law permits or requires disclosure.'),
      P('During an inquiry the ICC may recommend interim measures, such as a change of class or reporting arrangement, limits on contact between the parties, leave as the law permits, and protection from intimidation or retaliation.'),
      { t: 'docs', items: [disclosure.icc, { label: 'Standard Operating Procedure for the ICC (PDF)', href: '/documents/icc-sop.pdf' }] },
      P('Principal: Dr. Chandu Popatkar.'),
    ],
  },
  {
    path: '/quality/grievance-redressal', title: 'Student grievance and redressal committee', group: 'quality',
    desc: 'Students Grievances Redressal Committee (SGRC) of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      P('The Students Grievances Redressal Committee (SGRC) hears the grievances of students of the college.'),
      { t: 'table', head: ['No.', 'Name', 'Designation'], rows: [
        ['1', 'Dr. Nalini M. Bhagat', 'Convenor'],
        ['2', 'Dr. Varsha B. Patil', 'Member'],
        ['3', 'Mr. Rajesh K. Kumbhalkar', 'Member'],
      ] },
      { t: 'docs', items: [{ label: 'College notice of the Students Grievances Redressal Committee, 2026', href: '/documents/sgrc-notice-2026.pdf' }, disclosure.sgrc] },
      H('Examination related grievances'),
      P('Questions about internal assessment marks go to the concerned teacher, who replies within 3 days. If the student is still not satisfied, they may represent the matter to the Principal.'),
      P('For university examinations, the college submits requests to the university. Errors in exam forms must reach the university within 3 days of the notice, and errors in a hall ticket (name or subject) within 7 days. A student who wants recounting of marks applies through the college office within a week of the result.'),
      P('This procedure is as described in the college self study report of 2022.'),
      TODO('How a student files any other grievance with the committee (form, email or box), and the time limit for a reply.'),
    ],
  },
  {
    path: '/quality/equal-opportunity-cell', title: 'Equal opportunity cell', group: 'quality',
    desc: 'Equal opportunity cell of Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      H('Committee'),
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Ashok Satpute', 'Convener'],
        ['Prof. Vishakha Mankar', 'Member'],
      ], caption: 'Session 2026-27.' },
    ],
  },
  pending('/quality/sedg-cell', 'Socio-economically disadvantaged group cell', 'quality', 'cell members and activities'),
  pending('/quality/ombudsperson', 'Ombudsperson', 'quality', 'name and contact details of the ombudsperson'),
  pending('/quality/csr-cell', 'CSR, project and NGO consultancy cell', 'quality', 'what the cell does, members and contact'),
  pending('/quality/controller-of-examination', 'Controller of examination', 'quality', 'name, role and contact'),

  /* ---------------------------------------------------------------- Notices */
  {
    path: '/notices', title: 'Circulars and notices', group: 'notices',
    desc: 'Circulars and notices from Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      { t: 'docs', items: [docs.phdSeats, docs.phdSchedule], title: 'Latest' },
      TODO('Dates for each notice, and all other circulars. The old menu item "Circular and Notices" linked nowhere.'),
    ],
  },
  {
    path: '/notices/news', title: 'News, events and achievements', group: 'notices',
    desc: 'Recent events and achievements at Kumbhalkar College of Social Work, Wardha.',
    blocks: [
      { t: 'table', head: ['Date', 'Event'], rows: [
        ['17 July 2021', 'Tree plantation, session 2021-22'],
        ['9 February 2021', 'Courtesy visit by the Superintendent of Police'],
        ['7 March 2020', "Principal's guidance session for MSW and BSW students"],
      ] },
      H('Recent programmes, 2025-26'),
      { t: 'table', head: ['Date', 'Event'], rows: [
        ['September 2025', 'Institutional visits by MSW Semester 3 students, including the Jamnalal Bajaj Foundation'],
        ['25 November 2025', 'Day for the Elimination of Violence against Women observed at the college'],
        ['1 December 2025', 'World AIDS Day: social work students put up posters and a rally'],
        ['January 2026', 'NSS special rural camp with 50 volunteers'],
        ['3 and 4 February 2026', 'Study tour of 36 students to social organisations in Amravati and Yavatmal districts'],
        ['26 to 28 February 2026', 'Annual gathering, Yuva Jallosh 2.0: sports on the first day, then cultural programmes and competitions'],
      ] },
      H('Achievements, 2025-26'),
      L(
        'Tanuja Gavhale (B.S.W. Part 2) received the Veer Gatha Puraskar from the daily Hitavada.',
        'Deepak Pimple won a gold medal in the 5000 metre marathon at the Youth Games Maharashtra State Championship 2025.',
        'Dr. Naresh W. Patil was awarded the Ph.D. degree in Social Work by Rashtrasant Tukadoji Maharaj Nagpur University.',
        'Dr. Vilas Baile was awarded the Ph.D. degree in Social Work by Swami Ramanand Teerth Marathwada University, Nanded.',
        'A student of the college took up the Gandhi Fellowship of the Piramal Foundation.',
      ),
      P('Source: the college magazine Sankalp 2025-26.'),
      { t: 'cta', label: 'See photographs of these programmes', href: '/campus/gallery' },
      TODO('Events after the magazine went to print, and the dates of the older events above, which are from the old home page.'),
    ],
  },
  pending('/notices/job-openings', 'Job openings', 'notices', 'current vacancies, or a line saying there are none'),
  pending('/notices/accounts', 'Accounts and balance sheet', 'notices', 'audited statements and balance sheets by year'),
  {
    path: '/notices/rti', title: 'Right to Information (RTI)', group: 'notices',
    desc: 'How to file a Right to Information request with Kumbhalkar College of Social Work, Wardha.',
    lead: 'Procedure for requests under the RTI Act, 2005.',
    blocks: [
      P('This procedure explains how the college handles requests under the Right to Information Act, 2005. It applies to employees, students and others who receive, process or manage RTI requests.'),
      H('Who does what'),
      L(
        'Principal: makes sure the college follows the Act, and appoints the Public Information Officer (PIO) and the Appellate Authority.',
        'Public Information Officer (PIO): receives, processes and answers requests, and keeps the records.',
        'Assistant Public Information Officer (APIO): helps the PIO.',
        'Appellate Authority: decides appeals when the applicant is not satisfied with the PIO\'s reply.',
      ),
      H('RTI officer'),
      P('The college\'s RTI officer is Dr. Satish G. Dhawad, Professor, Department of Social Work.'),
      H('How to apply'),
      L('Send a written request to the PIO of Kumbhalkar College of Social Work.', 'Include your name, contact details and the information you want.'),
      H('What happens next'),
      { t: 'list', ordered: true, items: [
        'The PIO acknowledges the request within 5 working days and gives a reference number.',
        'If another public authority holds the information, the PIO sends the request there within 5 days and tells you.',
        'You get the information within 30 days. If more time is needed, the PIO tells you; the extension cannot exceed 30 more days.',
      ] },
      H('Fees'),
      P('A nominal fee, as set under the Act, is paid in cash or by demand draft. Information about the life and liberty of a person is free.'),
      H('Appeals'),
      L(
        'First appeal: to the Appellate Authority within 30 days of the reply, or of the end of the 30-day period if there is no reply.',
        'Second appeal: to the State Information Commission.',
      ),
      H('Records'),
      P('All requests, replies and related letters are kept by the PIO for at least five years. The college trains staff and runs awareness programmes, and reviews this procedure every year.'),
      TODO('Whether Dr. Dhawad is the PIO, and the names of the APIO and Appellate Authority, and the date this procedure was approved. The old page leaves them blank.'),
    ],
  },
  {
    path: '/notices/feedback', title: 'Feedback', group: 'notices',
    desc: 'Feedback forms for students, parents, faculty, alumni and employers of Kumbhalkar College of Social Work, Wardha.',
    blocks: [{ t: 'docs', items: feedbackDocs }, TODO('Online versions of the feedback forms.')],
  },

  /* ---------------------------------------------------------------- Contact */
  {
    path: '/contact', title: 'Contact us', group: 'contact',
    desc: 'Address, phone numbers and email of Kumbhalkar College of Social Work, Kakawadi, Sevagram Road, Wardha.',
    lead: 'We are at Kakawadi, Sevagram Road, Wardha.',
    blocks: [{ t: 'contact' }],
  },
];

/* ------------------------------------------------------------ site layout */

const raw = new Map(rawPages.map((p) => [p.path, p]));
const lastSeg = (p: string) => p.split('/').pop() as string;

/** Pages that are new in this layout. Each is a visible list of what the college must supply. */
const extras: Record<string, { title: string; blocks: Block[]; lead?: string; desc?: string }> = {
  '+privacy': {
    title: 'Privacy policy',
    lead: 'What we collect on this website, why, and the choices you have.',
    blocks: [
      P('This policy covers the website kcswwardha.in of Kumbhalkar College of Social Work, Kakawadi, Sevagram Road, Wardha 442001 (the college). It applies to what you share through the website. It does not cover other sites we link to.'),
      H('What we collect'),
      P('You can read every page without giving us anything. We collect details only when you choose to send them.'),
      L(
        'Admission enquiry form: your name, mobile number and the programme you are interested in. We also note the page you were on and your language choice, so the admission desk knows where the enquiry came from.',
        'Online application form: the details that form asks for. It is a Google Form, so Google also processes what you enter there under its own privacy policy.',
        'Email or phone: whatever you tell us when you write or call the college.',
        'Routine server records: our hosting provider keeps standard logs such as the date and time of a visit, the page requested and the browser used. These are kept for security and to keep the site running.',
      ),
      P('The website does not ask for payment details, Aadhaar numbers or passwords, and it does not run advertising trackers.'),
      H('Why we use it'),
      L(
        'To call or message you about admissions, courses, fees and the application process.',
        'To answer your questions and send the documents you ask for.',
        'To understand which pages and programmes people ask about, so we can improve the site.',
      ),
      P('We do not sell your details, and we do not share them with anyone for marketing.'),
      H('Who can see it'),
      P('Enquiries reach the college admission desk and the staff who handle admissions. We share details with a service provider only where it is needed to run the site or the enquiry process, such as our website host or the tool where enquiries are recorded. We may also disclose details where the law or a court requires it.'),
      H('Links to other sites'),
      P('The site links to outside services: the Google Form for applications, the Fedena student login, Google Maps, Facebook and YouTube. Each one has its own privacy practices. Please read them before you share anything there.'),
      H('How long we keep it'),
      L(
        'Admission enquiries: kept until the admission cycle they relate to ends, and for up to 12 months after that. They are then deleted.',
        'Students who take admission: the details become part of the student record, which the college keeps for as long as the university and the law require.',
        'Messages sent by email: kept for as long as needed to answer you, and for up to 12 months after the matter is closed.',
      ),
      P('If you ask us to delete your details sooner, we will do so unless the law requires us to keep them.'),
      H('Applicants under 18'),
      P('If you are under 18, please ask a parent or guardian to fill in the form or to agree before you send your details.'),
      H('Your choices'),
      L(
        'Ask what details we hold about you.',
        'Ask us to correct anything that is wrong.',
        'Ask us to delete your details, or to stop contacting you.',
        'Withdraw your consent at any time. This does not affect what we did before you withdrew it.',
      ),
      P('Write to kcswwardha@rediffmail.com or info@kcswwardha.in with your name and the mobile number you used. We will reply within 30 days. If you are not satisfied with our reply, you may complain to the Data Protection Board of India under the Digital Personal Data Protection Act, 2023.'),
      H('Who to contact'),
      P('Privacy requests and complaints are handled by the Principal, Dr. Chandu K. Popatkar, Kumbhalkar College of Social Work, Kakawadi, Sevagram Road, Wardha 442001, Maharashtra. Email: kcswwardha@rediffmail.com. Phone: 94033 39741 or 86058 79792.'),
      H('Changes to this policy'),
      P('If we change how we handle your details, we will update this page and its date.'),
      TODO('The college\'s legal adviser should read this policy before launch.'),
    ],
  },
  '+results': {
    title: 'Programme data and student results',
    blocks: [
      { t: 'table', head: ['Class', 'Intake and enrolment', 'Passed out and placed'], rows: [
        ['2025-26, BSW III', '60 seats, 39 enrolled', '36 passed out, 4 placed'], ['2025-26, MSW II', '72 seats, 63 enrolled', '60 passed out, 44 placed'], ['2025-26, total', '132 seats, 102 enrolled', '96 passed out, 48 placed'],
        ['2024-25, BSW III', '60 seats, 28 enrolled', '26 passed out, 8 placed'], ['2024-25, MSW II', '60 seats, 58 enrolled', '56 passed out, 55 placed'], ['2024-25, total', '120 seats, 86 enrolled', '82 passed out, 63 placed'],
        ['2023-24, BSW III', '60 seats, 24 enrolled', '19 passed out, 7 placed'], ['2023-24, MSW II', '60 seats, 50 enrolled', '50 passed out, 49 placed'], ['2023-24, total', '120 seats, 74 enrolled', '69 passed out, 56 placed'],
        ['2020-21, BSW III', '60 seats, 45 enrolled', '44 passed out, 1 placed'], ['2020-21, MSW II', '60 seats, 53 enrolled', '52 passed out, 18 placed'], ['2020-21, total', '120 seats, 98 enrolled', '96 passed out, 19 placed'],
      ] },
      { t: 'docs', items: disclosure.programme },
    ],
  },
  '+aishe': {
    title: 'AISHE data',
    blocks: [
      P('Data submitted by the college to the All India Survey on Higher Education (AISHE), Ministry of Education, with the upload certificate for each year. AISHE code: C-18726.'),
      { t: 'docs', items: ['2024-25', '2023-24', '2022-23', '2021-22', '2020-21'].flatMap((y) => [
        { label: `AISHE data capture format, ${y}`, href: `/documents/aishe/aishe-data-${y}.pdf` },
        { label: `AISHE upload certificate, ${y}`, href: `/documents/aishe/aishe-certificate-${y}.pdf` },
      ]) },
    ],
  },
  '+plans': {
    title: 'Plans and reports',
    blocks: [
      H('Institutional development plan'),
      TODO('The institutional development plan (the IQAC perspective plan can be adapted). Upload as a PDF.'),
      H('Annual reports'),
      { t: 'docs', items: aqar, title: 'Annual Quality Assurance Reports (AQAR)' },
      TODO('Annual reports, year by year, as PDFs, and the AQAR reports after 2019-20.'),
    ],
  },
  '+aqar': {
    title: 'AQAR',
    blocks: [
      { t: 'docs', items: aqar, title: 'Annual Quality Assurance Reports (AQAR)' },
      TODO('AQAR reports after 2019-20. The old site lists four years only.'),
    ],
  },
  '+fieldwork': {
    title: 'Social work practicum',
    blocks: [
      P('Fieldwork is part of every social work programme. Students work with communities and agencies under the guidance of faculty supervisors.'),
      H('Concurrent fieldwork'),
      P('The Social Work Practicum Committee, coordinated by Dr. Satish Dhawad, arranges placements. In 2025-26 students did regular fieldwork in social organisations, government departments, hospitals, schools, gram panchayats, anganwadi centres, old age homes and voluntary organisations. They used casework, group work, community organisation and social action, through case studies, surveys, group meetings and awareness programmes on health, sanitation, education, women\'s empowerment and child rights.'),
      P('Fieldwork sessions are held twice a week. Placements include institutions for children and women, rural communities, probation homes and hospitals. Students follow the guidelines of each agency and keep good relations with the agency and the people it serves.'),
      H('Block placement'),
      P('Block placement training in recent years was arranged with the agencies below.'),
      L('Chaitanya Mental Health Hospital, Katraj, Pune', 'Adarsh Foundation, Chhatrapati Sambhajinagar', 'Rose Foundation, Mumbai', 'Maharashtra State Rural Livelihood Mission, Wardha', 'Acharya Vinoba Bhave Rural Hospital, Sawangi (Meghe), Wardha', 'Sanzagram Samarpan Pratisthan, Maldur, Gurukunj Mozari, Amravati', 'Snehalaya, Ahilyanagar', 'Bajaj Foundation, Wardha'),
      TODO('Duration and timing of the block placement.'),
      H('Rural camp and study tours'),
      P('In February 2026 a study tour of 36 students visited social organisations in Amravati and Yavatmal districts, led by Prof. Gajanan Jadhao. In September 2025, MSW Semester 3 students made institutional visits, including the Jamnalal Bajaj Foundation and a leprosy hospital and rehabilitation centre of the Maharogi Sewa Samiti.'),
      P('The 2026-27 academic calendar schedules the rural camp from 27 January to 5 February 2027. A baseline survey and a village camp were held at Zadsi, Takli, Tq. Seloo, Dist. Wardha.'),
      H('Agencies for fieldwork, 2025-26'),
      P('Twenty agencies were used for supervised fieldwork, observation and community engagement in 2025-26. Each has a supervisor and a scheduled visit time.'),
      { t: 'table', head: ['No.', 'Agency', 'Management or authority', 'Place', 'Supervisor'], rows: [
        ['1', 'Vasant Primary School', 'Municipal Council, Wardha', 'Arvi Naka, Wardha', 'Mrs. Pranita Akhatkar, Headmistress'],
        ['2', 'Zilla Parishad Primary School, Haware Layout', 'Zilla Parishad', 'Sevagram', 'Dr. Mahadev Chunche'],
        ['3', 'Gram Panchayat, Warud', 'Gram Panchayat', 'Warud, Wardha', 'Dr. Nalini Bhagat'],
        ['4', 'Gram Panchayat, Sevagram', 'Gram Panchayat', 'Sevagram, Wardha', 'Dr. Nalini Bhagat'],
        ['5', 'Lokmanya Tilak Primary School', 'Municipal Council, Wardha', 'Jail Road, Wardha', 'Mrs. Padma Surkar, Headmistress'],
        ['6', 'Acharya Vinoba Bhave Rural Hospital', 'Acharya Vinoba Bhave Rural Hospital', 'Sawangi (Meghe), Wardha', 'Mr. Rakesh Agade, Medical Social Worker'],
        ['7', 'Zilla Parishad Central Primary School', 'Zilla Parishad', 'Nalwadi, Wardha', 'Mr. Choudhary, Head Teacher'],
        ['8', 'Lokanayak Primary School', 'Lokanayak Primary School', 'Hind Nagar, Wardha', 'Mr. Ithape, Head Teacher'],
        ['9', 'Sharada School for Deaf and Dumb', 'Sharada School for Deaf and Dumb', 'Alodi, Wardha', 'Mr. Khode, Head Teacher'],
        ['10', 'Gram Panchayat, Masala', 'Gram Panchayat, Masala', 'Masala, Wardha', 'Sarpanch'],
        ['11', 'Zilla Parishad Primary School, Sant Dnyaneshwar Nagar', 'Zilla Parishad, Panchayat Samiti, Wardha', 'Masala, Wardha', 'Mrs. Manisha Dhole, Headmistress'],
        ['12', 'Gram Panchayat, Nalwadi', 'Gram Panchayat, Nalwadi', 'Nalwadi, Wardha', 'Dr. Naresh Patil'],
        ['13', 'Zilla Parishad Primary School, Warud', 'Zilla Parishad', 'Warud, Wardha', 'Mrs. Sunita Gedam, Headmistress'],
        ['14', 'Zilla Parishad Primary School, Sevagram', 'Zilla Parishad', 'Sevagram, Wardha', 'Dr. Archana Katekhaye, Headmistress'],
        ['15', 'Gram Panchayat, Warud', 'Gram Panchayat, Warud', 'Warud, Wardha', 'Mrs. Vishakha Mankar'],
        ['16', 'Acharya Vinoba Bhave Rural Hospital', 'Acharya Vinoba Bhave Rural Hospital', 'Sawangi (Meghe), Wardha', 'Mrs. Vishakha Mankar'],
        ['17', 'Dr. Suresh Gupta Hospital', 'Dr. Suresh Gupta Hospital', 'Opposite New English School, Wardha', 'Dr. Ashok Satpute'],
        ['18', 'Swami Vivekanand Primary School', 'Swami Vivekanand Primary School', 'Opposite New English School, Wardha', 'Dr. Ashok Satpute'],
        ['19', 'Rashtrasant Tukdoji Maharaj School for the Blind', 'Rashtrasant Tukdoji Maharaj School for the Blind', 'Nalwadi, Wardha', 'Mr. Narware, Head Teacher'],
        ['20', 'Gram Panchayat, Sevagram', 'Gram Panchayat, Sevagram', 'Sevagram, Wardha', 'Dr. Sunil Totade'],
      ] },
      { t: 'docs', items: [disclosure.fieldwork] },
      H('Social work practical laboratory'),
      P('Equipment used in the practical laboratory for fieldwork documentation, research and counselling practice.'),
      { t: 'table', head: ['Equipment or facility', 'Quantity'], rows: [
        ['Desktop computers', '11'], ['Laptops', 'Available with staff and students'], ['LCD projector', '1'], ['Printers', '4'], ['Scanners', '2'], ['Photocopiers', '2'],
        ['Digital camera, video and audio recording', 'Through staff and student mobile devices'], ['PA system', '1'], ['Microphones', '2'], ['Internet and Wi-Fi', '2'],
        ['Counselling and interview room', '1'], ['PRA materials, survey materials, project and presentation materials, research and statistical software', '1 set each'],
      ] },
      { t: 'docs', items: [disclosure.lab] },
      TODO('Copies of the MoUs with partner agencies.'),
      H('Fieldwork manual'),
      TODO('The fieldwork manual as a PDF.'),
      H('Student reports'),
      TODO('A few selected student fieldwork reports, with the students\' consent.'),
    ],
  },
  '+apply': {
    title: 'Apply online',
    blocks: [
      P('Applications for 2027-28 are made through the online admission form.'),
      { t: 'list', ordered: true, items: [
        'Choose a programme: BSW, MSW or Ph.D.',
        'Fill in the online admission form. It takes a few minutes.',
        'Submit your documents. The list is in the admission procedure.',
      ] },
      { t: 'form', kind: 'admission' },
      { t: 'docs', items: [docs.admissionProcedure, docs.fees, docs.prospectus], title: 'Before you apply' },
      P('If you would like a call before you apply, leave your number in the call back form on the home page or on the contact page.'),
      TODO('The list of documents for each programme.'),
    ],
  },
  '+sevarth': {
    title: 'SEVARTH CSR and Social Impact Cell',
    blocks: [
      P('SEVARTH is the CSR and Social Impact Cell run by the Dr. Y.K Foundation for Research & Education, a Section 8 company registered under the Companies Act, 2013, with 12A and 80G certification. It works with Kumbhalkar College of Social Work, Wardha and Kumbhalkar Social Work Evening College, Nagpur. Its services are CSR projects, impact assessment, ESG and baseline surveys.'),
      { t: 'docs', items: [{ label: 'SEVARTH brochure (PDF, 17 pages)', href: '/documents/sevarth/Sevarth-Brochure.pdf' }] },
      { t: 'h', text: 'Objectives', sub: true },
      L(
        'Champion sustainable and inclusive growth through need-driven CSR initiatives.',
        'Address grassroots community needs and link them to wider development goals.',
        'Create programmes in education, health, environment, skill development and women empowerment.',
        'Build partnerships with NGOs, government bodies and international stakeholders.',
        'Keep transparency, accountability and measurable impact at the centre of the work.',
      ),
      { t: 'h', text: 'Functions', sub: true },
      L(
        'Carry out need assessments and community mapping to design relevant interventions.',
        'Run awareness campaigns, health missions, skill-building drives and community initiatives.',
        'Encourage students and employees to volunteer.',
        'Manage funds ethically and report impact on evidence.',
        'Follow CSR regulations, frameworks and global benchmarks.',
      ),
      { t: 'h', text: 'Strengths', sub: true },
      L(
        'A professional social work team and certified CSR professionals.',
        'An academic institution with its own infrastructure.',
        'A network of alumni working in industry, NGOs and government.',
        'Field action projects, and ten years in the field of CSR.',
      ),
      { t: 'h', text: 'Leadership', sub: true },
      { t: 'table', head: ['Name', 'Role', 'Qualification and background'], rows: [
        ['Dr. Abhay Shende', 'Assistant Director', 'M.S.W., NET, Ph.D. Professor of Social Work with over 22 years in teaching, research and community engagement. Works on child welfare, mental health, gender studies, community development and policy advocacy.'],
        ['Dr. Vilas Baile', 'Associate Director', 'M.S.W., M.Phil., Ph.D., MBA (HR), B.Ed., NET, SET. Faculty member at Kumbhalkar College of Social Work, Wardha, with over 20 years in social inclusion and community development, including eight years in municipal administration. CSR advisor and NGO consultant since 2016, and an evaluator and impact assessor for State and Central Government projects.'],
      ] },
      { t: 'h', text: 'Projects accomplished', sub: true },
      { t: 'table', head: ['Project', 'What it did'], rows: [
        ['PPTCT, Prevention of Parent-to-Child Transmission of HIV/AIDS', 'Studied how the PPTCT programme works in Nagpur: early detection, treatment and follow-up care for pregnant women living with HIV, and how aware of and able to reach these services women are.'],
        ['UNDP-TAHA, Trafficking and HIV/AIDS Awareness', 'Awareness campaigns, community support and better access to healthcare, counselling and legal assistance for vulnerable women and children, using a rights-based approach.'],
        ['ICSSR research project', 'Dr. Seema Lade completed a two-year ICSSR-sponsored study, "A Study of Elderly Women Slum Dwellers, Their Problems and Social Work Intervention Strategies".'],
        ['Cyclothon, sponsored by MOIL', 'A cycle marathon on International Women\'s Day 2018, with over 600 cyclists, held with Youpreneur\'s We Men Speak gender equality initiative. Participants also signed a pledge.'],
        ['Salute to Teachers, with YES Bank', 'Teachers from several universities were honoured on Teachers\' Day for their work in research and education.'],
      ] },
      { t: 'h', text: 'Village adoption', sub: true },
      P('Students work directly with adopted villages through surveys, awareness drives, street plays and health initiatives on sanitation, women\'s rights, child protection and social justice.'),
      { t: 'table', head: ['No.', 'Village', 'Population', 'Area of work'], rows: [
        ['1', 'Neri Mankar', '1632', 'Blood donation, sanitation, health check-up, literacy programme, cancer awareness'],
        ['2', 'Lapka', '1029', 'Dental and health check-up, blood donation camp, food awareness, hygiene, body donation, social survey'],
        ['3', 'Chimnazari', '928', 'Clean water, hygiene, health check-up, social awareness programmes, cancer awareness, blood donation'],
        ['4', 'Sonegaon (Bori)', '1123', 'Eye check-up, women empowerment, competitive exams, blood donation, shramdaan'],
        ['5', 'Bhovari', '1206', 'Blood donation, de-addiction, HIV/AIDS awareness, food awareness, cleanliness, health camp'],
        ['6', 'Barujwada', '1827', 'Shramdaan, social survey, HIV/AIDS awareness, Clean India Mission, blood donation, sports, organic fertilizer and farming, health camp'],
        ['7', 'Linga (Ladai)', '1631', 'De-addiction, Clean India Mission, body donation, eradication of superstition, dental and health check-up'],
        ['8', 'Katlabodi', '1211', 'Shramdaan, social awareness programmes, blood donation, PRA, health check-up, distribution of medicines'],
        ['9', 'Kotewada', '1563', 'Women employability, health and eye check-up, social survey, competitive exams, waste management'],
        ['10', 'Waranga', '794', 'Dental check-up, blood donation, sanitation, social survey, HIV/AIDS awareness, Clean India Mission'],
        ['11', 'Kinhi (Dhanoli)', '1059', 'Shramdaan, blood donation, health and eye check-up, social survey, de-addiction, food awareness'],
        ['12', 'Borgaon (Kalandri)', '1246', 'Dental check-up, Clean India Mission, eradication of superstition, competitive exams, women employability'],
        ['13', 'Chikna (Salai)', '1456', 'Waste management, bio-gas, women employability, health and eye check-up, economic empowerment, social survey, competitive exams, sustainable farming'],
      ] },
      { t: 'h', text: 'Intervention areas', sub: true },
      { t: 'table', head: ['Area', 'Work'], rows: [
        ['Quality education: schools and anganwadis', 'Support for ISO school certification, infrastructure and renovation, school beautification, teacher capacity building, school libraries, school sports, life skills education for adolescents, nutrition and WASH programmes.'],
        ['Health and nutrition awareness', 'An Arogyasakhi appointed and trained as community health worker, ANC and PNC services, community health check-ups, referral and counselling, Gram Panchayat committee capacity building, awareness camps.'],
        ['Women empowerment', 'Identifying livelihood needs and skills, SHG formation and capacity building, support for livelihood activity, grading, packaging and marketing support, financial literacy, and handing over a sustainable project.'],
        ['Agriculture', 'Farmers\' groups, training in organic farming, soil, water budgeting and crop and financial management, technical support, government scheme linkages, a Farmers Producer Company, cattle farming and fodder support.'],
        ['Drinking water projects', 'Water budgeting, testing of water sources against government norms, drinking water infrastructure, RO or alkaline purification units where needed, Gram Panchayat committee capacity building.'],
        ['Waste management', 'Waste management plans for households and communities, training in dry and wet waste management, community waste management systems, government scheme linkages.'],
      ] },
      { t: 'h', text: 'Partner with SEVARTH', sub: true },
      P('SEVARTH invites corporates and PSUs to co-create research-backed, scalable social projects.'),
      L(
        'Three decades of academic and research expertise to design evidence-based projects.',
        'A trained workforce of social work students for community work.',
        'Local CSR initiatives that can grow into national models.',
        'Case studies and publications with reputed institutions.',
        'Strong community networks and an alumni network in government, NGOs and development agencies.',
        'Employee engagement opportunities and transparent, research-backed projects.',
      ),
      { t: 'cta', label: 'See photographs of the CSR activities', href: '/information/gallery' },
    ],
  },
  '+projects': {
    title: 'Projects and publications',
    blocks: [
      H('Funded projects'),
      P('The faculty achievement returns for 2021-22 to 2025-26 record no externally funded research projects by individual faculty members. At college level, the NIRF 2026 submission reports sponsored projects as follows.'),
      { t: 'table', head: ['Year', 'Sponsored projects', 'Funding agencies', 'Amount received'], rows: [
        ['2024-25', '1', '1', 'Rs. 2,00,000'],
        ['2023-24', '3', '1', 'Rs. 4,75,000'],
        ['2022-23', '1', '1', 'Rs. 1,00,000'],
      ], caption: 'As submitted by the college to NIRF 2026 (overall category).' },
      H('Consultancy projects'),
      { t: 'table', head: ['Year', 'Consultancy projects', 'Client organisations', 'Amount received'], rows: [
        ['2024-25', '2', '2', 'Rs. 8,30,000'],
        ['2023-24', '2', '2', 'Rs. 9,40,000'],
        ['2022-23', '2', '2', 'Rs. 6,00,000'],
      ], caption: 'As submitted by the college to NIRF 2026 (overall category).' },
      H('Executive development programmes'),
      P('The same submission reports 4 programmes with 468 participants in 2024-25, 4 with 447 in 2023-24 and 3 with 323 in 2022-23.'),
      TODO('Title, client and faculty lead for each sponsored and consultancy project.'),
      H('Publications'),
      P('Papers, books, chapters and conference papers by faculty are recorded year by year.'),
      { t: 'docs', items: disclosure.facultyAch },
      TODO('Papers, books and chapters with year and journal, as a list on this page.'),
      H('Conferences and seminars'),
      TODO('Seminars and conferences held, and calls for papers.'),
    ],
  },
  '+directory': {
    title: 'Telephone directory',
    blocks: [
      { t: 'table', head: ['Office', 'Contact person', 'Phone', 'Email'], rows: [
        ['College office', 'Dr. Chandu K. Popatkar, Principal', '86058 79792, 94033 39741', 'kcswwardha@rediffmail.com'],
        ['Admission office', '[to confirm]', '[to confirm]', '[to confirm]'],
        ['Examination cell', '[to confirm]', '[to confirm]', '[to confirm]'],
        ['Accounts office', '[to confirm]', '[to confirm]', '[to confirm]'],
        ['Library', 'Dr. Varsha Patil, Librarian', '[to confirm]', '[to confirm]'],
        ['Placement cell', '[to confirm]', '[to confirm]', '[to confirm]'],
        ['Research cell', '[to confirm]', '[to confirm]', '[to confirm]'],
        ['Grievance redressal committee', '[to confirm]', '[to confirm]', '[to confirm]'],
        ['Anti-ragging helpline', '[to confirm]', '[to confirm]', '[to confirm]'],
      ] },
      TODO('Names, phone numbers and emails for the other offices. The prospectus prints 86058 79792 and 94033 39741 as the college numbers. The site also shows +91 715-224-1848 and 9637755310, which the prospectus does not mention.'),
    ],
  },
  '+allcommittees': {
    title: 'All committees',
    blocks: [
      H('College committees, session 2026-27'),
      P('The committees constituted by the Principal for the session 2026-27, with the convener and members of each.'),
      { t: 'docs', items: [{ label: 'College committees, session 2026-27', href: '/documents/college-committees-2026-27.pdf' }] },
      { t: 'h', text: "1. Admission committee: B.S.W.", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Mahadeo Chunche', 'Convener'],
        ['Prof. Gajanan Jadhao and all faculty members', 'Member'],
      ] },
      { t: 'h', text: "1. Admission committee: M.S.W.", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Prof. Umesh Uike', 'Convener'],
        ['Prof. Vishakha Mankar', 'Member'],
        ['Dr. Ashok Satpute', 'Member'],
      ] },
      { t: 'h', text: "2. Time table committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Sunil Totade', 'Convener'],
      ] },
      { t: 'h', text: "3. Observational agency visit committee: B.S.W. I semester", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Mahadeo Chunche', 'Convener'],
        ['Dr. Nalini Bhagat', 'Member'],
      ] },
      { t: 'h', text: "3. Observational agency visit committee: M.S.W. I semester", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Prof. Gajanan Jadhao', 'Convener'],
        ['Dr. Satish Dhawad', 'Member'],
      ] },
      { t: 'h', text: "3. Observational agency visit committee: M.S.W. III semester", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Prof. Umesh Uike (C.D.)', 'Convener'],
        ['Dr. Rameshwar Vhandkar (MPSW)', 'Convener'],
      ] },
      { t: 'h', text: "4. Research committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Prof. Gajanan Jadhao', 'Convener'],
        ['Dr. Satish Dhawad', ''],
      ] },
      { t: 'h', text: "5. Examination committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Punam Yesambare', 'Convener'],
        ['Prof. Gajanan Jadhao', 'Member'],
      ] },
      { t: 'h', text: "6. Village camp committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Vilas Baile', 'NSS Convener'],
        ['Dr. Rameshwar Vhandkar', 'Member'],
        ['Dr. Nalini Bhagat', 'Member'],
        ['Dr. Ashok Satpute', 'Social Work Convener'],
      ] },
      { t: 'h', text: "7. Study tour committee: B.S.W. V semester", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Satish Dhawad', 'Convener'],
        ['Dr. Varsha Patil', 'Member'],
      ] },
      { t: 'h', text: "7. Study tour committee: M.S.W. IV semester", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Mahadeo Chunche', 'Convener'],
        ['Prof. Vishakha Mankar', 'Member'],
        ['Prof. Gajanan Jadhao', 'Member'],
      ] },
      { t: 'h', text: "8. Life long learning and extension committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Satish Dhawad', 'Convener'],
      ] },
      { t: 'h', text: "9. Cultural activities committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Naresh Patil', 'Convener'],
        ['Dr. Ashok Satpute', 'Member'],
        ['Prof. Vishakha Mankar', 'Member'],
        ['Dr. Varsha Patil', 'Member'],
        ['Dr. Punam Yesambare', 'Member'],
      ] },
      { t: 'h', text: "10. Games and sports committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Prof. Rajesh Tandekar', 'Convener'],
        ['Dr. Sunil Totade', 'Member'],
      ] },
      { t: 'h', text: "11. College magazine committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Punam Yesambare', 'Convener'],
        ['Dr. Naresh Patil', 'Member'],
        ['Prof. Rajesh Tandekar', 'Member'],
      ] },
      { t: 'h', text: "12. Alumni and teachers guardian committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Prof. Vishakha Mankar', 'Convener'],
        ['Dr. Rameshwar Vhandkar', 'Member'],
      ] },
      { t: 'h', text: "13. Library committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Varsha Patil', 'Convener'],
        ['Dr. Satish Dhawad', 'Member'],
        ['Dr. Nalini Bhagat', 'Member'],
        ['Dr. Mahadeo Chunche', 'Member'],
        ['Prof. Vishakha Mankar', 'Member'],
        ['Shri. Sanjay Kalaskar', 'Member'],
      ] },
      { t: 'h', text: "14. Grievance redressal cell of sexual harassment and cluster committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Nalini Bhagat', 'Convener'],
        ['Dr. Varsha Patil', 'Member'],
        ['Shri. Rajesh Kumbhalkar', 'Member'],
      ] },
      { t: 'h', text: "15. Study circle committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Nalini Bhagat', 'Convener'],
        ['Dr. Varsha Patil', 'Member'],
      ] },
      { t: 'h', text: "16. N.S.S. committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Ashok Satpute', 'Convener'],
        ['Dr. Vilas Baile', 'Member'],
      ] },
      { t: 'h', text: "17. Purchase committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Shri. Rajesh Kumbhalkar', 'Convener'],
        ['Prof. Umesh Uike', 'Member'],
        ['Shri. Chandrabhan Satone', 'Member'],
        ['Shri. Ravindra Wadekar', 'Member'],
      ] },
      { t: 'h', text: "18. IQAC committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Rameshwar Vhandkar', 'Convener'],
        ['Dr. Mahadeo Chunche', 'Member'],
        ['Dr. Varsha Patil', 'Member'],
        ['Dr. Satish Dhawad', 'Member'],
        ['Prof. Rajesh Tandekar', 'Member'],
        ['Dr. Vilas Baile', 'Member'],
      ] },
      { t: 'h', text: "19. Project, workshop and CSR committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Vilas Baile', 'Convener'],
        ['Dr. Ashok Satpute', 'Convener'],
        ['Dr. Mahadeo Chunche', 'Convener'],
      ] },
      { t: 'h', text: "20. Publicity committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Naresh Patil', 'Convener'],
        ['Dr. Punam Yesambare', 'Member'],
      ] },
      { t: 'h', text: "21. Krushnalila training, placement and career guidance committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Rameshwar Vhandkar', 'Convener'],
        ['Prof. Rajesh Tandekar', 'Member'],
        ['Dr. Satish Dhawad', 'Member'],
      ] },
      { t: 'h', text: "22. Examination grievance committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Punam Yesambare', 'Convener'],
        ['Smt. Smita Channe', 'Member'],
        ['Shri. Sanjay Kalaskar', 'Member'],
      ] },
      { t: 'h', text: "23. Feedback committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Prof. Rajesh Tandekar', 'Convener'],
      ] },
      { t: 'h', text: "24. Slow learner student development committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Prof. Rajesh Tandekar', 'Convener'],
      ] },
      { t: 'h', text: "25. Student council committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Sunil Totade', 'Convener'],
        ['Prof. Umesh Uike', 'Convener'],
      ] },
      { t: 'h', text: "26. Counselling committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Prof. Vishakha Mankar', 'Convener'],
      ] },
      { t: 'h', text: "27. Anti-ragging committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Vilas Baile', 'Convener'],
        ['Dr. Ashok Satpute', 'Member'],
        ['Dr. Varsha Patil', 'Member'],
      ] },
      { t: 'h', text: "28. Caste based prevention committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Naresh Patil', 'Convener'],
        ['Dr. Sunil Totade', 'Member'],
        ['Dr. Mahadeo Chunche', 'Member'],
      ] },
      { t: 'h', text: "29. Internal committee for the students with disabilities", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Prof. Gajanan Jadhao', 'Convener'],
        ['Dr. Varsha Patil', 'Member'],
        ['Shri. Rajesh Kumbhalkar', 'Member'],
      ] },
      { t: 'h', text: "30. Equal opportunity cell committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Ashok Satpute', 'Convener'],
        ['Prof. Vishakha Mankar', 'Member'],
      ] },
      { t: 'h', text: "31. Higher learning and research center", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Sunil Totade', 'Convener'],
        ['Dr. Nalini Bhagat', 'Member'],
      ] },
      { t: 'h', text: "32. College counsels", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Prof. Rajesh Tandekar', 'Convener'],
      ] },
      { t: 'h', text: "33. Website update committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Vilas Baile', 'Convener'],
        ['Dr. Mahadeo Chunche', 'Member'],
      ] },
      { t: 'h', text: "34. Class director committee", sub: true },
      { t: 'table', head: ['Name', 'Responsibility'], rows: [
        ['Dr. Mahadeo Chunche', 'B.S.W. I and II semester'],
        ['Dr. Nalini Bhagat', 'B.S.W. III and IV semester'],
        ['Prof. Umesh Uike', 'B.S.W. V and VI semester'],
        ['Dr. Ashok Satpute', 'M.S.W. I and II semester'],
        ['Dr. Satish Dhawad', 'M.S.W. III and IV semester'],
      ] },
    ],
  },
  '+cdc': {
    title: 'College Development Committee',
    blocks: [
      P('Constituted under Section 97(1) of the Maharashtra Public Universities Act, 2016. Tenure: 2022 to 2027.'),
      { t: 'table', head: ['Member', 'Role'], rows: [
        ['Mr. Yugant Y. Kumbhalkar', 'Chairperson'],
        ['Mr. Prakash K. Kumbhalkar', 'Management representative'],
        ['Dr. Chandu K. Popatkar', 'Member secretary (Principal)'],
        ['Dr. Sunil Tatade', 'Nominated member (Principal)'],
        ['Dr. Punam Y. Yesambare', 'Teaching staff member'],
        ['Dr. Satish G. Dhawad', 'Teaching staff member'],
        ['Ms. Vishakha K. Mankar', 'Teaching staff member'],
        ['Mr. Ravindra L. Wadekar', 'Non-teaching staff member'],
        ['Dr. Raju D. Bhongade', 'Educational field member'],
        ['Mr. Rupesh Kumar Singh', 'Business field member'],
        ['Dr. Vijay Shingnapure', 'Research member'],
        ['Mr. Harish D. Ithape', 'Social service member'],
        ['Dr. Rameshwar Vhandkar', 'IQAC co-ordinator'],
        ['Ms. Tanuja D. Gavhale', 'Student representative'],
      ], caption: 'From the 2026-27 prospectus.' },
      { t: 'docs', title: 'Resolutions of the College Development Committee', items: [
        { label: 'Meeting of 29 August 2025', href: '/documents/cdc/CDC-resolutions-2025-08-29.pdf' },
        { label: 'Meeting of 19 October 2024', href: '/documents/cdc/CDC-resolutions-2024-10-19.pdf' },
        { label: 'Meeting of 13 June 2024', href: '/documents/cdc/CDC-resolutions-2024-06-13.pdf' },
        { label: 'Meeting of 28 October 2023', href: '/documents/cdc/CDC-resolutions-2023-10-28.pdf' },
        { label: 'Meeting of 16 May 2023', href: '/documents/cdc/CDC-resolutions-2023-05-16.pdf' },
        { label: 'Meeting of 16 January 2023', href: '/documents/cdc/CDC-resolutions-2023-01-16.pdf' },
        { label: 'General body meeting of 20 September 2022', href: '/documents/cdc/CDC-resolutions-2022-09-20.pdf' },
      ] },
    ],
  },
  '+bodies': {
    title: 'Governing, academic and quality bodies',
    blocks: [
      P('The governing body, the Internal Quality Assurance Cell and the examination cell have their own pages.'),
      { t: 'related', links: [{ label: 'Governing body', href: '/about/leadership' }, { label: 'Internal Quality Assurance Cell (IQAC)', href: '/quality/iqac' }, { label: 'Examination cell', href: '/academics/calendar-examinations' }, { label: 'Research Center', href: '/research/research-centre' }] },
      TODO('Members and meeting dates of the academic council, board of studies, finance committee and examination committee, as required for the UGC mandatory disclosure.'),
    ],
  },
  '+accessibility': {
    title: 'Accessibility and Divyang support',
    blocks: [
      P('The college building has a barrier-free toilet facility for Divyangjan.'),
      { t: 'docs', items: [disclosure.barrierFree] },
      TODO('Other facilities for differently abled students (ramps, reading support), and a contact person.'),
    ],
  },
};

const moved = oldToNew();
const fixHref = (h: string) => moved[h] ?? h;
const fixBlock = (b: Block): Block => {
  if (b.t === 'cta') return { ...b, href: fixHref(b.href) };
  if (b.t === 'table') return { ...b, rows: b.rows.map((r) => r.map((c) => (c.startsWith('/') ? fixHref(c) : c))) };
  return b;
};

function build(e: (typeof layout)[number]): Page {
  const parts = e.sources.map((s) => {
    const x = s.startsWith('+') ? extras[s] : raw.get(s);
    if (!x) throw new Error(`structure.mjs: no page for ${s}`);
    return { key: s.startsWith('+') ? s.slice(1) : lastSeg(s), title: x.title, blocks: x.blocks, lead: x.lead, desc: x.desc, extra: s.startsWith('+') };
  });
  const head = parts[0];
  const blocks: Block[] = [];
  if (e.toc) blocks.push({ t: 'toc' });
  parts.forEach((p, i) => {
    const own = p.blocks.filter((b) => b.t !== 'hub').map(fixBlock);
    if (e.toc || i > 0) {
      if (p.key !== 'results') blocks.push({ t: 'h', text: tc(p.title), id: p.key });
      blocks.push(...own.map((b): Block => (b.t === 'h' ? { ...b, sub: true } : b)));
    } else {
      blocks.push(...own);
    }
  });
  return {
    path: e.path,
    title: tc(e.title ?? head.title),
    desc: e.desc ?? head.desc ?? `${e.title ?? head.title} at Kumbhalkar College of Social Work, Wardha.`,
    group: e.group as GroupId,
    lead: e.lead ?? head.lead,
    blocks,
    owner: e.owner,
    updated: CONTENT_DATE,
  };
}

/** One photograph at the top of selected pages, from the college's own photo folder. */
const TOP_PHOTO: Record<string, Extract<Block, { t: 'photo' }>> = {
  '/about': { t: 'photo', key: 'gathering', alt: 'Students, faculty and guests at the annual gathering', caption: 'The annual gathering of students, faculty and guests' },
  '/academics': { t: 'photo', key: 'bus1', alt: 'Students and faculty in front of a study tour bus', caption: 'Students and faculty setting out on a study tour' },
  '/academics/bsw': { t: 'photo', key: 'bsw', alt: 'BSW students seated in a classroom during a session', caption: '' },
  '/academics/msw': { t: 'photo', key: 'msw', alt: 'MSW students with a guide during a hospital visit', caption: '' },
  '/academics/fieldwork': { t: 'photo', key: 'toilet', alt: 'Students holding Sustainable Development Goal posters on World Toilet Day', caption: 'Students at a community awareness programme on World Toilet Day' },
  '/admissions': { t: 'photo', key: 'admissions', alt: 'Students and faculty in a meeting room during a college session', caption: '' },
  '/student-life': { t: 'photo', key: 'nssTeam', alt: 'NSS volunteers and faculty at a roadside awareness stall', caption: 'NSS volunteers at an awareness stall' },
  '/student-life/nss-sports': { t: 'photo', key: 'cricket', alt: 'The college cricket team with faculty', caption: 'The college cricket team with faculty' },
  '/committees': { t: 'photo', key: 'counselling', alt: 'Faculty and guests on the dais at a college programme', caption: 'A programme at the college' },
  '/student-life/alumni': { t: 'photo', key: 'convocation', alt: 'Graduates holding their degree certificates at the convocation ceremony', caption: 'Graduates at the convocation ceremony, 1 August 2026' },
  '/information/news-events': { t: 'photo', key: 'gathering', alt: 'Students, faculty and guests at the annual gathering', caption: 'The annual gathering' },
};

/** Links to related pages at the foot of key pages. The link text names the destination. */
const RL = (label: string, href: string) => ({ label: tc(label), href });
const RELATED: Record<string, { label: string; href: string }[]> = {
  '/about': [RL('BSW, MSW and Ph.D. programmes', '/academics'), RL('Admissions 2027-28', '/admissions'), RL('NAAC A+ accreditation', '/quality/naac'), RL('Principal and governing body', '/about/leadership'), RL('Contact the college', '/contact')],
  '/academics': [RL('Bachelor of Social Work (BSW)', '/academics/bsw'), RL('Master of Social Work (MSW)', '/academics/msw'), RL('Ph.D. in Social Work', '/research/research-centre#phd'), RL('Social work practicum', '/academics/fieldwork'), RL('Apply for admission', '/admissions')],
  '/academics/bsw': [RL('Apply for the BSW', '/admissions/apply'), RL('Fee structure', '/admissions#fee-structure'), RL('Social work practicum', '/academics/fieldwork'), RL('Master of Social Work (MSW)', '/academics/msw'), RL('Training and placement', '/student-life/placement')],
  '/academics/msw': [RL('Apply for the MSW', '/admissions/apply'), RL('Fee structure', '/admissions#fee-structure'), RL('Social work practicum', '/academics/fieldwork'), RL('Ph.D. in Social Work', '/research/research-centre#phd'), RL('Training and placement', '/student-life/placement')],
  '/academics/fieldwork': [RL('Bachelor of Social Work (BSW)', '/academics/bsw'), RL('Master of Social Work (MSW)', '/academics/msw'), RL('NSS, sports and activities', '/student-life/nss-sports'), RL('Training and placement', '/student-life/placement')],
  '/admissions': [RL('BSW programme details', '/academics/bsw'), RL('MSW programme details', '/academics/msw'), RL('Ph.D. admission', '/research/research-centre#phd'), RL('Apply online', '/admissions/apply'), RL('Notices and circulars', '/information/notices')],
  '/admissions/apply': [RL('BSW programme details', '/academics/bsw'), RL('MSW programme details', '/academics/msw'), RL('Ph.D. in Social Work', '/research/research-centre#phd'), RL('Admission questions and answers', '/#faq'), RL('Contact the admission office', '/contact')],
  '/research/research-centre': [RL('Research projects and publications', '/research/projects-publications')],
  '/student-life/placement': [RL('Bachelor of Social Work (BSW)', '/academics/bsw'), RL('Master of Social Work (MSW)', '/academics/msw'), RL('Alumni association', '/student-life/alumni'), RL('Social work practicum', '/academics/fieldwork')],
  '/student-life/nss-sports': [RL('Social work practicum', '/academics/fieldwork'), RL('Committees', '/committees'), RL('Photo gallery', '/information/gallery'), RL('Training and placement', '/student-life/placement')],
  '/quality/naac': [RL('NIRF', '/quality/nirf'), RL('AQAR', '/quality/aqar'), RL('Internal Quality Assurance Cell (IQAC)', '/quality/iqac'), RL('About the college', '/about'), RL('Admissions 2027-28', '/admissions'), RL('Annual reports and accounts', '/about/plans-reports-accounts')],
  '/quality/nirf': [RL('NAAC accreditation', '/quality/naac'), RL('AQAR', '/quality/aqar'), RL('About the college', '/about')],
  '/quality/aqar': [RL('NAAC accreditation', '/quality/naac'), RL('Internal Quality Assurance Cell (IQAC)', '/quality/iqac'), RL('Annual reports and accounts', '/about/plans-reports-accounts')],
  '/quality/feedback': [RL('Internal Quality Assurance Cell (IQAC)', '/quality/iqac'), RL('NAAC accreditation', '/quality/naac'), RL('Contact the college', '/contact')],
  '/quality/iqac': [RL('NAAC accreditation', '/quality/naac'), RL('Feedback forms', '/quality/feedback'), RL('Faculty and staff', '/academics/faculty-staff'), RL('About the college', '/about')],
  '/contact': [RL('Admissions 2027-28', '/admissions'), RL('Apply online', '/admissions/apply'), RL('BSW, MSW and Ph.D. programmes', '/academics')],
};

export const pages: Page[] = layout.map(build).map((pg) => {
  const ph = TOP_PHOTO[pg.path];
  const rel = RELATED[pg.path];
  const blocks = [...(ph ? [ph] : []), ...pg.blocks, ...(rel ? [{ t: 'related' as const, links: rel }] : [])];
  return { ...pg, blocks };
});

/* ---------------------------------------------------------------- helpers */

export const pageByPath = new Map(pages.map((p) => [p.path, p]));
export const groupPages = (g: GroupId) => pages.filter((p) => p.group === g);
