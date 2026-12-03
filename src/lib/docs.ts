/**
 * Documents (PDFs) copied from the old site's /download/ folder into /public/documents.
 * Links are served from this site, so they survive the DNS move.
 */
export const DOC_BASE = '/documents/';

const enc = (p: string) => p.split('/').map(encodeURIComponent).join('/');
export const dl = (path: string) => DOC_BASE + enc(path);

export type Doc = { label: string; href: string; note?: string };

export const docs = {
  prospectus: { label: 'Prospectus 2026-27', href: '/documents/prospectus-2026-27.pdf' },
  fees: { label: 'Fee structure, 2026-27', href: dl('KCSWFeeStructure2026-27.pdf') },
  admissionProcedure: { label: 'Admission procedure', href: dl('admission_procdure.pdf') },
  phdSeats: { label: 'Ph.D. vacant seat status', href: dl('KCSWPh.DVaccantSeatStatus.pdf') },
  phdSchedule: { label: 'College notice on Ph.D. admission, 2025-26', href: dl('phdnotice.pdf') },
  phdSchedule2324: { label: 'Ph.D. vacant seat status, 26 May 2023', href: dl('phd.pdf') },
  phdNotification: { label: 'University notification: Ph.D. provisional admission schedule, 2023-24', href: dl('NOTIFICATION_FOR_Phd.pdf') },
  academicCalendar: { label: 'Academic calendar 2023-24 (older edition)', href: dl('academic.pdf') },
  magazine: { label: 'College magazine', href: dl('magzine.pdf') },
  elibrary: { label: 'E-library', href: dl('elibrary.pdf') },
  library: { label: 'Library department', href: dl('library.pdf') },
  iqacMinutes: { label: 'IQAC minutes of meeting', href: dl('minutesofmeeting.pdf') },
  iqacMou: { label: 'MoUs (Memorandums of Understanding)', href: dl('mou.pdf') },
  ssr: { label: 'Self Study Report (SSR)', href: dl('KCSW SSR.pdf') },
  peerTeam: { label: 'NAAC Peer Team Report, 2022', href: dl('NAAC_PEER_TEAM_REPORT_2022.pdf') },
  naacCertificate: { label: 'NAAC certificate', href: '/documents/naac-certificate.pdf' },
  nirf2026Overall: { label: 'NIRF 2026, overall', href: dl('NIRF_2026_OVERALL.pdf') },
  nirf2026College: { label: 'NIRF 2026, college category', href: dl('NIRF2026_COLLEGE.pdf') },
  nirf2023Overall: { label: 'NIRF 2023, overall', href: dl('NIRF_2023_OVERALL.pdf') },
  nirf2023College: { label: 'NIRF 2023, college category', href: dl('NIRF2023_COLLEGE.pdf') },
} satisfies Record<string, Doc>;

export const aqar: Doc[] = [
  { label: 'AQAR 2016-17', href: dl('iqac/AQAR2016_17.pdf') },
  { label: 'AQAR 2017-18', href: dl('iqac/AQAR2017_18.pdf') },
  { label: 'AQAR 2018-19', href: dl('iqac/AQAR2018_19.pdf') },
  { label: 'AQAR 2019-20', href: dl('iqac/AQAR2019_20.pdf') },
  { label: 'AQAR 2020-21', href: '/documents/aqar/AQAR2020_21.pdf' },
  { label: 'AQAR 2021-22', href: '/documents/aqar/AQAR2021_22.pdf' },
];

export const alumniDocs: Doc[] = [
  { label: 'Alumni list', href: dl('alumni/Alluminalist.pdf') },
  { label: 'Alumni registration form', href: dl('alumni/AlumniRegistrationForm.pdf') },
  { label: 'Alumni registration certificate', href: dl('alumni/ALUMNIREGISTRATIONCERTIFICATE.pdf') },
  { label: 'Alumni governing body', href: dl('alumni/AlumniGoverningBody.pdf') },
  { label: 'Sample alumni feedback form', href: dl('alumni/SampleALUMNAI_FEEDBACK_FORM.pdf') },
];

export const studentDocs: Doc[] = [
  { label: 'Agency profile', href: dl('studentcorn/AgencyProfile.pdf') },
  { label: 'Case work report', href: dl('studentcorn/CaseWorkReport.pdf') },
  { label: 'Community work', href: dl('studentcorn/CommunityWork.pdf') },
  { label: 'Dissertation, initial pages', href: dl('studentcorn/DissertationInitialPagesfinal.pdf') },
  { label: 'Exposure and orientation visit', href: dl('studentcorn/ExposureOrientationVisit.pdf') },
  { label: 'Field work report format', href: dl('studentcorn/FieldWorkReportFormat.pdf') },
  { label: 'Group work report format', href: dl('studentcorn/GROUPWORKREPORTFORMAT.pdf') },
  { label: 'Internship', href: dl('studentcorn/Internship.pdf') },
  { label: 'Mini survey', href: dl('studentcorn/MiniSurvey.pdf') },
  { label: 'Rural camp report format', href: dl('studentcorn/RURALCAMPREPORTFORMAT.pdf') },
  { label: 'Study tour report format', href: dl('studentcorn/STUDYTOURREPORTFORMAT.pdf') },
];

export const feedbackDocs: Doc[] = [
  { label: 'Alumni feedback form', href: dl('feedback/Alumni_Feedback_Form.pdf') },
  { label: 'Employer feedback form', href: dl('feedback/Employer_Feedback_Form.pdf') },
  { label: 'Faculty feedback form', href: dl('feedback/Faculty_Feedback_Form.pdf') },
  { label: 'Parent feedback form', href: dl('feedback/Parrent_Feedback_Form.pdf') },
  { label: 'Student feedback form', href: dl('feedback/Student_Feedback_Form.pdf') },
];

/** Documents supplied by the college for the UGC mandatory disclosure, kept in /public/docs/disclosure. */
const dd = (file: string, label: string): Doc => ({ label, href: `/docs/disclosure/${file}.pdf` });
export const disclosure = {
  sgrc: dd('students-grievance-redressal-committee', 'Students Grievance Redressal Committee'),
  iqac: dd('iqac-committee', 'IQAC members'),
  icc: dd('internal-complaints-committee', 'College notice of the Internal Complaints Committee, 2026'),
  library: dd('library-information-2025-26', 'Library information sheet, 2025-26'),
  fieldwork: dd('fieldwork-agencies-2025-26', 'Fieldwork agencies, 2025-26'),
  lab: dd('social-work-practical-laboratory-equipment', 'Social work practical laboratory equipment'),
  barrierFree: dd('barrier-free-facilities', 'Barrier-free building facilities for Divyangjan'),
  occupancy: dd('occupancy-certificate', 'Occupancy certificate'),
  workCompletion: dd('work-completion-certificate', 'Work completion certificate'),
  buildingPlan: dd('building-plan', 'Building plan of the college'),
  affiliation: dd('university-affiliation-letter', 'University letter continuing affiliation, 15 May 2025'),
  ugc2f: dd('ugc-2f-listing', 'UGC letter listing the college under Section 2(f)'),
  society: dd('society-registration', 'Registration of the society'),
  facultyAch: [
    dd('faculty-achievements-2025-26', 'Achievements of faculty members, 2025-26'),
    dd('faculty-achievements-2024-25', 'Achievements of faculty members, 2024-25'),
    dd('faculty-achievements-2023-24', 'Achievements of faculty members, 2023-24'),
    dd('faculty-achievements-2022-23', 'Achievements of faculty members, 2022-23'),
    dd('faculty-achievements-2021-22', 'Achievements of faculty members, 2021-22'),
  ],
  programme: [
    dd('academic-programme-2025-26', 'Academic programme details, 2025-26'),
    dd('academic-programme-2024-25', 'Academic programme details, 2024-25'),
    dd('academic-programme-2023-24', 'Academic programme details, 2023-24'),
    dd('academic-programme-2020-21', 'Academic programme details, 2020-21'),
  ],
  students: [
    dd('student-achievements-2025-26', 'Achievements of students, 2025-26'),
    dd('student-achievements-2024-25', 'Achievements of students, 2024-25'),
    dd('student-achievements-2023-24', 'Achievements of students, 2023-24'),
    dd('student-achievements-2022-23', 'Achievements of students, 2022-23'),
    dd('student-achievements-2021-22', 'Achievements of students, 2021-22'),
    dd('student-achievements-2020-21', 'Achievements of students, 2020-21'),
  ],
};
