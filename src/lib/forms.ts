export type FormKind = 'admission' | 'alumni';

export type Field = {
  name: string;
  label: string;
  type: 'text' | 'tel' | 'email' | 'date' | 'select' | 'textarea' | 'number';
  required?: boolean;
  options?: string[];
  max?: number;
  hint?: string;
  half?: boolean;
};

const PROGRAMMES = ['BSW', 'MSW', 'Ph.D. in Social Work', 'Certificate course in counselling'];

export const FORMS: Record<FormKind, { title: string; subject: string; done: string; fields: Field[] }> = {
  admission: {
    title: 'Admission form',
    subject: 'New admission application',
    done: 'Thank you. Your application has been received. The admission cell will contact you on the mobile number you gave.',
    fields: [
      { name: 'programme', label: 'Programme applied for', type: 'select', options: PROGRAMMES, required: true },
      { name: 'name', label: 'Full name', type: 'text', required: true, max: 80 },
      { name: 'dob', label: 'Date of birth', type: 'date', required: true, half: true },
      { name: 'gender', label: 'Gender', type: 'select', options: ['Female', 'Male', 'Other'], required: true, half: true },
      { name: 'mobile', label: 'Mobile number', type: 'tel', required: true, half: true },
      { name: 'email', label: 'Email', type: 'email', required: true, half: true },
      { name: 'address', label: 'Address', type: 'textarea', required: true, max: 300 },
      { name: 'qualification', label: 'Last qualification passed', type: 'text', required: true, max: 120, hint: 'For example B.A., B.Com., B.S.W., M.S.W.' },
      { name: 'board', label: 'Board or university', type: 'text', required: true, max: 120, half: true },
      { name: 'year', label: 'Year of passing', type: 'number', required: true, half: true },
      { name: 'percentage', label: 'Percentage or CGPA', type: 'text', required: true, max: 20, half: true },
      { name: 'category', label: 'Category', type: 'select', options: ['Open', 'SC', 'ST', 'VJ/NT', 'OBC', 'SBC', 'EWS', 'Other'], half: true },
      { name: 'guardian', label: 'Parent or guardian name', type: 'text', required: true, max: 80, half: true },
      { name: 'guardianMobile', label: 'Parent or guardian mobile', type: 'tel', required: true, half: true },
      { name: 'message', label: 'Anything else you would like to tell us', type: 'textarea', max: 500 },
    ],
  },
  alumni: {
    title: 'Alumni registration form',
    subject: 'New alumni registration',
    done: 'Thank you for registering. The alumni cell will be in touch.',
    fields: [
      { name: 'name', label: 'Full name', type: 'text', required: true, max: 80 },
      { name: 'gender', label: 'Gender', type: 'select', options: ['Female', 'Male', 'Other'], required: true, half: true },
      { name: 'dob', label: 'Date of birth', type: 'date', half: true },
      { name: 'mobile', label: 'Mobile number (WhatsApp if possible)', type: 'tel', required: true, half: true },
      { name: 'email', label: 'Email', type: 'email', required: true, half: true },
      { name: 'address', label: 'Present address', type: 'textarea', required: true, max: 300 },
      { name: 'programme', label: 'Programme completed at KCSW', type: 'select', options: ['BSW', 'MSW', 'Ph.D. in Social Work', 'Other'], required: true, half: true },
      { name: 'year', label: 'Year of passing', type: 'number', required: true, half: true },
      { name: 'occupation', label: 'Present occupation', type: 'text', max: 120, half: true },
      { name: 'organisation', label: 'Organisation and designation', type: 'text', max: 160, half: true },
      { name: 'otherEducation', label: 'Other higher education (optional)', type: 'text', max: 160 },
      { name: 'interest', label: 'Field of work you would like to join or support the college in', type: 'textarea', max: 400 },
    ],
  },
};

export function validate(kind: FormKind, raw: Record<string, unknown>): { ok: true; values: [string, string][] } | { ok: false; field: string } {
  const values: [string, string][] = [];
  for (const f of FORMS[kind].fields) {
    let v = String(raw[f.name] ?? '').trim().slice(0, f.max ?? 120);
    if (f.type === 'tel') v = v.replace(/[^\d+]/g, '').slice(0, 14);
    if (f.required && !v) return { ok: false, field: f.name };
    if (v) {
      if (f.type === 'tel' && !/^(\+91)?[6-9]\d{9}$/.test(v)) return { ok: false, field: f.name };
      if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return { ok: false, field: f.name };
      if (f.type === 'select' && !f.options?.includes(v)) return { ok: false, field: f.name };
      if (f.type === 'number' && !/^(19|20)\d{2}$/.test(v)) return { ok: false, field: f.name };
    }
    values.push([f.label, v || '-']);
  }
  return { ok: true, values };
}
