/**
 * ============================================================
 *  ALL WEBSITE CONTENT LIVES HERE.
 *  Edit this file to change text, projects, skills or links.
 *  You don't need to touch any component to update content.
 *
 *  Look for "TODO" comments: those are things only you can fill in.
 * ============================================================
 */

export const profile = {
  name: 'SANJANA',
  fullName: 'P Sanjana',
  kannadaName: 'ಸಂಜನಾ',
  role: 'Computer Science Student / Developer',
  tagline: 'CS student · developer · creative thinker',
  marginNote: 'writes code, keeps a journal, reads Kannada novels',
  location: 'Bengaluru',
  email: 'scpsanjana@gmail.com',
  github: 'https://github.com/psanjana72006-star',
  linkedin: 'https://www.linkedin.com/in/p-sanjana-07a9ba282/',
  // Phone and home address are on the resume but deliberately NOT shown on the website.
};

/** Chapter list. Used by the menu (table of contents) and section labels. */
export const chapters = [
  { id: 'cover', num: '01', title: 'Cover', kannada: 'ಮುಖಪುಟ', ink: 'var(--yellow)' },
  { id: 'preface', num: '02', title: 'Preface', kannada: 'ಮುನ್ನುಡಿ', ink: 'var(--pink)' },
  { id: 'margins', num: '03', title: 'Margins', kannada: 'ಅಂಚು', ink: 'var(--orange)' },
  { id: 'toolkit', num: '04', title: 'Toolkit', kannada: 'ಸಾಧನಗಳು', ink: 'var(--lime)' },
  { id: 'case-files', num: '05', title: 'Case Files', kannada: 'ಯೋಜನೆಗಳು', ink: 'var(--purple)' },
  { id: 'field-notes', num: '06', title: 'Field Notes', kannada: 'ಅನುಭವ', ink: 'var(--orange)' },
  { id: 'seals', num: '07', title: 'Seals', kannada: 'ಪ್ರಮಾಣಪತ್ರ', ink: 'var(--yellow)' },
  { id: 'after-hours', num: '08', title: 'After Hours', kannada: 'ಹವ್ಯಾಸ', ink: 'var(--pink)' },
  { id: 'write-to-me', num: '09', title: 'Write to me', kannada: 'ಪತ್ರ', ink: 'var(--purple)' },
];

/** Find a chapter by its id, e.g. getChapter('toolkit'). Safer than chapters[3]. */
export const getChapter = (id) => chapters.find((c) => c.id === id);

/** About / Preface: written like a journal entry. Words in *stars* get the highlighter. */
export const preface = {
  greeting: 'Dear reader,',
  paragraphs: [
    "I'm Sanjana, a third-year *Computer Science and Engineering* student at SJB Institute of Technology, Bengaluru.",
    'I came here through a *diploma* in Computer Science, which gave me an early start in programming, databases and computer networks.',
    "I'm naturally curious about how technology can make everyday life simpler, and I enjoy turning ideas into practical projects while learning something with every line of code.",
    "When I'm not coding, I'm *journaling*, reading Kannada fiction, or lost in a film with music in my ears.",
  ],
  signOff: '— Sanjana',
};

/** Education timeline, oldest first. */
export const education = [
  {
    title: 'SSLC (Class 10)',
    place: 'Shanti Dhama English School',
    detail: 'Score: 86%',
    stamp: '86%',
    // TODO: add the year if you want it shown, e.g. year: '2019'
  },
  {
    title: 'Diploma in Computer Science',
    place: "Government Polytechnic for Women, Bengaluru",
    detail: 'Score: 76%',
    stamp: '76%',
    // TODO: add the years, e.g. year: '2019 – 2022'
  },
  {
    title: 'BE, Computer Science and Engineering',
    place: 'SJB Institute of Technology, Bengaluru',
    detail: 'Third year · 5th semester · pursuing',
    stamp: 'NOW',
  },
  {
    title: 'Graduation',
    place: 'Expected 2028',
    detail: 'This chapter is not written yet.',
    stamp: '2028',
    future: true,
  },
];

/**
 * Skills as stickers. "usedIn" is shown when someone hovers/taps a sticker.
 * Only list places where you actually used the skill.
 */
export const skills = [
  { name: 'Python', group: 'Languages', color: 'var(--yellow)', usedIn: 'Indian Fake Currency Detection (k-NN + CNN, Tkinter UI)' },
  { name: 'Java', group: 'Languages', color: 'var(--orange)', usedIn: "This portfolio's Spring Boot backend" },
  { name: 'JavaScript', group: 'Languages', color: 'var(--lime)', usedIn: 'This portfolio: interactions and GSAP animation' },
  { name: 'C', group: 'Languages', color: 'var(--pink)', usedIn: 'Diploma and engineering coursework' },
  { name: 'HTML', group: 'Web', color: 'var(--purple)', usedIn: 'This portfolio: semantic, accessible markup' },
  { name: 'CSS', group: 'Web', color: 'var(--pink)', usedIn: 'This portfolio: layout, colour plates and motion' },
  { name: 'ReactJS', group: 'Web', color: 'var(--yellow)', usedIn: 'This portfolio: reusable components' },
  { name: 'DBMS', group: 'Core', color: 'var(--lime)', usedIn: 'Core subject; MySQL stores this site\'s contact messages' },
  { name: 'Computer Networks', group: 'Core', color: 'var(--orange)', usedIn: 'Core subject and networking coursework' },
  { name: 'Routing & Switching', group: 'Networking', color: 'var(--purple)', usedIn: 'CCNA Routing and Switching certification' },
];

/**
 * Projects for the horizontal "Case Files" gallery.
 * visual: which illustration to draw ('scanner' | 'signal' | 'pulse' | 'checklist' | 'folder')
 */
export const projects = [
  {
    id: 'currency',
    title: 'Indian Fake Currency Detection',
    blurb: 'Image-based currency classification: give it a photo of a note and it decides whether the note is genuine or fake.',
    tags: ['Python', 'Tkinter', 'k-NN', 'CNN'],
    context: 'Internship project',
    visual: 'scanner',
    link: null, // TODO: add the GitHub repo URL if it's public
  },
  {
    id: 'paypulse',
    title: 'PayPulse',
    blurb: 'A payment and finance-focused project.', // TODO: add what it does
    tags: [], // TODO: add technologies
    context: 'Project',
    visual: 'pulse',
    link: null,
  },
  {
    id: 'todo',
    title: 'To-Do List',
    blurb: 'A task management application to add, track and organise daily tasks.',
    tags: [], // TODO: add technologies
    context: 'Project',
    visual: 'checklist',
    link: null,
  },
  {
    id: 'dossier',
    title: 'Dossier',
    blurb: 'A project built as part of my computer science coursework.', // TODO: add what it does
    tags: [], // TODO: add technologies
    context: 'Coursework',
    visual: 'folder',
    link: null,
  },
];

/**
 * Internship.
 * NOTE: your resume says "K-AKA Technology Services" and your project brief said
 * "A-KAK Technology". Check the exact name on your certificate and fix it here.
 */
export const internship = {
  company: 'K-AKA Technology Services',
  role: 'Intern',
  from: 'DEC 2024',
  to: 'MAR 2025',
  project: 'Indian Fake Currency Detection',
  notes: [
    'Built an image-based classifier to tell genuine Indian currency notes from fake ones.',
    'Worked with k-NN and CNN models in Python, with a Tkinter desktop interface.',
    'Received a certificate of internship.',
  ],
};

/** Certifications, shown as seals/stamps. */
export const certifications = [
  { title: 'CCNA: Routing and Switching', issuer: 'Cisco Certified Network Associate', short: 'CCNA', color: 'var(--purple)' },
  { title: 'Field Technician: Networking and Storage', issuer: 'Qualification ELE/Q4606', short: 'ELE', color: 'var(--orange)' },
  { title: 'Learning Python for Beginners', issuer: 'Udemy', short: 'PY', color: 'var(--lime)' },
];

/** After Hours: interests. */
export const interests = [
  { id: 'music', title: 'Listening to music', note: 'the soundtrack to every line of code' },
  { id: 'movies', title: 'Watching movies', note: 'one more film before sleep' },
  { id: 'journal', title: 'Journaling', note: 'a page a day, in ink' },
  { id: 'books', title: 'Reading Kannada fiction', note: 'stories in my own language' },
];

// TODO (optional): add your favourites and they'll appear on the bookshelf / film strip.
// Leave empty to show decorative placeholders.
export const favourites = {
  books: [], // e.g. ['Book title 1', 'Book title 2']
  films: [], // e.g. ['Film 1', 'Film 2']
};

