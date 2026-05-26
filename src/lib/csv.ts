import Papa from 'papaparse';
import type { Prospect } from '../types';
import { uid } from './storage';

const FIELD_ALIASES: Record<keyof Prospect, string[]> = {
  id: [],
  workspaceId: [],
  name: ['name', 'full name', 'fullname', 'contact'],
  email: ['email', 'email address'],
  title: ['title', 'job title', 'position', 'role'],
  company: ['company', 'organization', 'org', 'account'],
  linkedinUrl: ['linkedin', 'linkedinurl', 'linkedin url', 'li'],
  workExperience: ['work experience', 'experience', 'bio'],
  socialLinks: [],
  companyInfo: ['company info', 'company description', 'about'],
  notes: ['notes', 'comments'],
  dossier: [],
  score: [],
  scoreReasoning: [],
  qualificationStatus: [],
  qualificationReason: [],
  createdAt: [],
};

const norm = (s: string) => s.trim().toLowerCase().replace(/[_-]/g, ' ');

const pickField = (row: Record<string, string>, key: keyof Prospect): string => {
  const aliases = FIELD_ALIASES[key];
  for (const alias of aliases) {
    const match = Object.keys(row).find((k) => norm(k) === alias);
    if (match && row[match]) return row[match].trim();
  }
  return '';
};

export interface ParsedImport {
  prospects: Prospect[];
  rejected: Array<{ row: Record<string, string>; reason: string }>;
}

export const parseProspectCSV = async (file: File, workspaceId: string): Promise<ParsedImport> =>
  new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const prospects: Prospect[] = [];
        const rejected: ParsedImport['rejected'] = [];
        for (const row of results.data) {
          const name = pickField(row, 'name');
          const email = pickField(row, 'email');
          const company = pickField(row, 'company');
          if (!name || !company) {
            rejected.push({ row, reason: 'missing name or company' });
            continue;
          }
          prospects.push({
            id: uid('p'),
            workspaceId,
            name,
            email,
            title: pickField(row, 'title'),
            company,
            linkedinUrl: pickField(row, 'linkedinUrl'),
            workExperience: pickField(row, 'workExperience'),
            socialLinks: [],
            companyInfo: pickField(row, 'companyInfo'),
            notes: pickField(row, 'notes'),
            qualificationStatus: 'pending',
            createdAt: new Date().toISOString(),
          });
        }
        resolve({ prospects, rejected });
      },
      error: (err) => reject(err),
    });
  });
