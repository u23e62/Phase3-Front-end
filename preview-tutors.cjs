const tutors = [
  {
    listingId: 1,
    tutorName: 'Priya Okafor',
    initials: 'PO',
    subject: 'CSC',
    courseCode: 'CSC 220',
    courseTitle: 'Data Structures',
    professor: 'Alex Rivera',
    description: 'We can work through lists, trees, and recursion together. I like drawing diagrams and tracing code one step at a time.',
    availability: ['Mon 2:00–4:00 PM', 'Wed 10:00 AM–12:00 PM', 'Fri 1:00–3:00 PM'],
  },
  {
    listingId: 2,
    tutorName: 'Maya Chen',
    initials: 'MC',
    subject: 'MATH',
    courseCode: 'MATH 226',
    courseTitle: 'Calculus I',
    professor: 'Jordan Lee',
    description: 'Bring a problem set or a topic you want to review. I use graphs and worked examples to explain limits and derivatives.',
    availability: ['Tue 9:00–11:00 AM', 'Thu 12:00–2:00 PM'],
  },
  {
    listingId: 3,
    tutorName: 'Leo Santos',
    initials: 'LS',
    subject: 'ECON',
    courseCode: 'ECON 101',
    courseTitle: 'Principles of Microeconomics',
    professor: 'Sam Patel',
    description: 'Practice supply and demand graphs, elasticity calculations, and multiple-choice questions before an exam.',
    availability: ['Mon 11:00 AM–12:00 PM', 'Wed 3:00–5:00 PM'],
  },
];

function searchTutors(params) {
  const category = (params.get('category') ?? '').trim();
  const q = (params.get('q') ?? '').trim().slice(0, 100);
  const subject = category.toUpperCase();
  const query = q.toLowerCase();
  const results = tutors.filter(tutor => {
    if (subject && subject !== 'ALL' && subject !== tutor.subject) return false;
    return [tutor.courseCode, tutor.courseTitle, tutor.tutorName, tutor.professor, tutor.description]
      .join(' ').toLowerCase().includes(query);
  });
  return { count: results.length, category, q, results };
}

module.exports = searchTutors;
