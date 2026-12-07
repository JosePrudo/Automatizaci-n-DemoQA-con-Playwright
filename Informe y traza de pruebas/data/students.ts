import * as path from 'path';

export interface Student {
  firstName: string;
  lastName: string;
  email?: string;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
  dateOfBirth?: { day: number; month: string; year: string };
  subjects?: string[];
  hobbies?: Array<'Sports' | 'Reading' | 'Music'>;
  picture?: string;
  address?: string;
  state?: string;
  city?: string;
}

export const fullStudent: Student = {
  firstName: 'Jose',
  lastName: 'Padilla',
  email: 'jose.padilla@example.com',
  gender: 'Male',
  mobile: '3001234567',
  dateOfBirth: { day: 15, month: 'May', year: '1990' },
  subjects: ['Maths', 'Computer Science'],
  hobbies: ['Sports', 'Music'],
  picture: path.join(__dirname, 'foto-estudiante.png'),
  address: 'Calle 100 # 10-20, Bogota',
  state: 'NCR',
  city: 'Delhi',
};

export const minimalStudent: Student = {
  firstName: 'Ana',
  lastName: 'Gomez',
  gender: 'Female',
  mobile: '3109876543',
};

export const statesAndCities: Record<string, string[]> = {
  NCR: ['Delhi', 'Gurgaon', 'Noida'],
  'Uttar Pradesh': ['Agra', 'Lucknow', 'Merrut'],
  Haryana: ['Karnal', 'Panipat'],
  Rajasthan: ['Jaipur', 'Jaiselmer'],
};
