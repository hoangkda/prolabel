import { type Label } from '$lib/stores/labelStore';

export const parseBulk = (text: string): Omit<Label, 'id'>[] => {
  if (!text.trim()) return [];
  
  return text.split('\n')
    .filter(line => line.trim().length > 0)
    .map(line => {
      const parts = line.split(',');
      const name = parts[0]?.trim() || '';
      const className = parts[1]?.trim() || '';
      const subject = parts[2]?.trim() || '';
      const year = parts[3]?.trim() || '';
      const school = parts[4]?.trim() || '';

      return {
        full_name: name,
        class_name: className,
        subject: subject,
        school_year: year,
        school_name: school
      };
    });
};
