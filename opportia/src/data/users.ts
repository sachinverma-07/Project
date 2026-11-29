import type { UserRole } from '../types/auth';

export interface DemoUserAccount {
  id: string;
  email: string;
  password: string;
  role: UserRole;
  name: string;
  phone?: string;
  companyName?: string;
  prefilledProfile?: {
    phone: string;
    tenth_board: string;
    tenth_school: string;
    tenth_year: number;
    tenth_marks: number;
    twelfth_board: string;
    twelfth_school: string;
    twelfth_year: number;
    twelfth_stream: string;
    twelfth_marks: number;
    education_level: string;
    stream: string;
    institution: string;
    course: string;
    academic_year: number;
    graduation_year: number;
    marks_type: 'percentage' | 'cgpa';
    marks_percentage: number;
    cgpa: number;
    family_income: number;
    family_size: number;
    first_graduate: 'yes' | 'no';
    parent_occupation: string;
    category: 'general' | 'obc' | 'sc' | 'st' | 'ews';
    has_disability: 'yes' | 'no';
    gender: string;
    state: string;
    location: string;
    date_of_birth: string;
    career_goal: string;
    preferred_categories: string[];
    preferred_location: string;
    preferred_mode: 'online' | 'offline' | 'hybrid';
    skills: string[];
  };
}

export const DEMO_USERS: DemoUserAccount[] = [
  {
    id: 'local-student-sachinverma3374@gmail.com',
    email: 'sachinverma3374@gmail.com',
    password: 'user@123',
    role: 'student',
    name: 'Sachin Verma',
    phone: '9876543210',
    prefilledProfile: {
      phone: '9876543210',
      tenth_board: 'CBSE',
      tenth_school: 'Kendriya Vidyalaya, Lucknow',
      tenth_year: 2022,
      tenth_marks: 92,
      twelfth_board: 'CBSE',
      twelfth_school: 'Kendriya Vidyalaya, Lucknow',
      twelfth_year: 2024,
      twelfth_stream: 'Science (PCM)',
      twelfth_marks: 88,
      education_level: 'undergraduate',
      stream: 'Computer Science & Engineering',
      institution: 'Institute of Engineering & Technology, Lucknow',
      course: 'B.Tech CSE',
      academic_year: 3,
      graduation_year: 2027,
      marks_type: 'cgpa',
      marks_percentage: 80,
      cgpa: 8.4,
      family_income: 450000,
      family_size: 4,
      first_graduate: 'yes',
      parent_occupation: 'Small Business / Self-Employed',
      category: 'obc',
      has_disability: 'no',
      gender: 'male',
      state: 'Uttar Pradesh',
      location: 'Lucknow',
      date_of_birth: '2005-08-15',
      career_goal: 'Software engineer at a product company',
      preferred_categories: ['Scholarships', 'Internships', 'Competitions'],
      preferred_location: 'Bengaluru / Remote',
      preferred_mode: 'hybrid',
      skills: ['Programming', 'Data Analysis', 'Communication'],
    },
  },
  {
    id: 'local-employer-employer@opportia.com',
    email: 'employer@opportia.com',
    password: 'employer@123',
    role: 'employer',
    name: 'TechNova Solutions',
    phone: '9811223344',
    companyName: 'TechNova Solutions',
  },
  {
    id: 'local-admin-admin@opportia.com',
    email: 'admin@opportia.com',
    password: 'admin@123',
    role: 'admin',
    name: 'OPPORTIA Admin',
    phone: '9999000011',
  },
];
