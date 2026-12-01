// Verified from the college website course pages. Subjects and syllabus PDFs come from the official site.
// Languages and "helpful for" notes are indicative; the department should confirm them.
// Courses without a published syllabus keep `semesters: []` until the college supplies the details.

export const DEGREES = ["Bachelor's", "Master's"];

export const programs = [
  {
    id: 'bca',
    title: 'BCA',
    degree: "Bachelor's",
    departmentId: 'it',
    departmentName: 'IT Department',
    summary:
      'Undergraduate program in computer applications covering programming, databases, networking, web technology, and emerging topics such as AI and cyber security.',
    learningOutcomes: [
      'Programming in C, C++, Java, C# and Python',
      'Data structures and object-oriented design',
      'Web programming and content management with WordPress',
      'Databases and SQL with Oracle',
      'Networking, internet technologies and Unix/Linux basics',
      'Software testing, cyber security and AI fundamentals',
      'Hands-on practice through a mini project',
    ],
    syllabus: [
      { label: 'Semesters 1 and 2', url: 'https://www.sarvodayacollege.org/files/BCA-syllabus-sem-1-2.pdf' },
      { label: 'Semesters 3 and 4', url: 'https://www.sarvodayacollege.org/files/BCA-syllabus-sem-3-4.pdf' },
      { label: 'Semester 5', url: 'https://www.sarvodayacollege.org/files/BCA-syllabus-sem-5.pdf' },
    ],
    semesters: [
      {
        id: 'sem-1', name: 'Semester 1',
        subjects: [
          'Problem Solving Methodologies and Programming in C', 'Networking and Internet Environment',
          'Computer Fundamentals and Emerging Technologies', 'Practical based on Programming in C and Networking',
          'English Language and Communication Skills', 'Mathematical and Statistical Foundation of Computer Science',
          'Mathematics in Ancient India: Vedic Mathematics',
        ],
        languages: ['C', 'English for technical communication'],
        helpfulFor: ['Structured problem solving and logic', 'Understanding networks and how the internet works', 'Clear technical writing and presentations'],
      },
      {
        id: 'sem-2', name: 'Semester 2',
        subjects: [
          'Data Structure Using C Language', 'Web Programming', 'SAD, Software Quality Assurance and Testing',
          'Practical based on Data Structure and Web Programming', 'Computer Organization and Architecture',
          'Environmental Science',
        ],
        languages: ['C', 'HTML, CSS and JavaScript'],
        helpfulFor: ['Data structures used in almost every software system', 'Building simple websites and web applications', 'Testing and quality assurance of software'],
      },
      {
        id: 'sem-3', name: 'Semester 3',
        subjects: [
          'C++ and Object Oriented Programming', 'RDBMS Using Oracle', 'Content Management System Using WordPress',
          'Practical based on CS-15, CS-16 and CS-17', 'Open Source Tools', 'Network Technology and Administration',
          'Constitutional Values and Fundamental Duties',
        ],
        languages: ['C++', 'SQL', 'PHP (through WordPress)'],
        helpfulFor: ['Object-oriented design', 'Designing and querying databases', 'Building and managing websites with a content management system'],
      },
      {
        id: 'sem-4', name: 'Semester 4',
        subjects: [
          'Programming with Java', 'Programming with C#', 'Operating Systems Concepts with Unix/Linux',
          'Practical based on CS-22, CS-23 and CS-24', 'Fundamentals of IoT', 'Web Searching Technology and Optimization',
          'Digital Empowerment',
        ],
        languages: ['Java', 'C#', 'Unix/Linux shell commands'],
        helpfulFor: ['Application development for business and cross-platform use', 'Operating system and server basics', 'Internet of Things (IoT) device projects'],
      },
      {
        id: 'sem-5', name: 'Semester 5',
        subjects: [
          'Advanced Java Programming (J2EE)', 'Programming in Python', 'Cyber Security', 'Mini Project',
          'Practical based on CS-29 and CS-30', 'Introduction to AI',
        ],
        languages: ['Java (J2EE)', 'Python'],
        helpfulFor: ['Enterprise web applications', 'Scripting, data analysis and AI experiments', 'Cyber security and a mini project for your portfolio'],
      },
    ],
  },
  {
    id: 'bsc-it',
    title: 'BSc (IT)',
    degree: "Bachelor's",
    departmentId: 'it',
    departmentName: 'IT Department',
    summary: 'Undergraduate program in information technology offered by the IT Department.',
    note: 'Learning outcomes, semester subjects and the syllabus will be published by the college.',
    semesters: [],
  },
  {
    id: 'msc-it-ca',
    title: 'MSc (IT & CA)',
    degree: "Master's",
    departmentId: 'it',
    departmentName: 'IT Department',
    summary: 'Postgraduate program in information technology and computer applications offered by the IT Department.',
    note: 'Learning outcomes, semester subjects and the syllabus will be published by the college.',
    semesters: [],
  },
  ...['botany', 'chemistry', 'microbiology', 'zoology'].map((id) => {
    const title = id.charAt(0).toUpperCase() + id.slice(1);
    return {
      id,
      title,
      degree: "Bachelor's",
      departmentId: 'science',
      departmentName: 'Science Department',
      summary: `Science program in ${id} offered by the Science Department.`,
      note: 'Learning outcomes, semester subjects and the syllabus will be published by the college.',
      semesters: [],
    };
  }),
];

const titleOf = (id) => programs.find((p) => p.id === id)?.title ?? id;

export const departments = [
  {
    id: 'it',
    title: 'IT Department',
    summary: 'Computer applications, information technology and computer science programs.',
    programIds: ['bca', 'bsc-it', 'msc-it-ca'],
    body: `Programs offered: ${['bca', 'bsc-it', 'msc-it-ca'].map(titleOf).join(', ')}.`,
    programs: ['bca', 'bsc-it', 'msc-it-ca'].map((id) => ({ id, title: titleOf(id) })),
  },
  {
    id: 'science',
    title: 'Science Department',
    summary: 'Science programs in botany, chemistry, microbiology and zoology.',
    programIds: ['botany', 'chemistry', 'microbiology', 'zoology'],
    body: `Programs offered: ${['botany', 'chemistry', 'microbiology', 'zoology'].map(titleOf).join(', ')}.`,
    programs: ['botany', 'chemistry', 'microbiology', 'zoology'].map((id) => ({ id, title: titleOf(id) })),
  },
];

// Semester resource kinds, used by the admin editor and the semester page.
export const RESOURCE_KINDS = [
  { value: 'old-paper', label: 'Old question paper' },
  { value: 'study-pdf', label: 'Study PDF' },
  { value: 'coding-task', label: 'Coding challenge' },
];
