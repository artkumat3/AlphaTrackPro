import { AuthUser } from "./types";

export const AUTH_STORAGE_KEY = "lfis_auth_user";

export function setAuthUser(user: AuthUser): void {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
}

export function getAuthUser(): AuthUser | null {
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function clearAuthUser(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function getUserDisplayRole(role: string): string {
  switch (role) {
    case 'student':
      return 'Student - Class 10 Alpha';
    case 'parent':
      return 'Parent';
    case 'teacher':
      return 'Teacher/Admin';
    default:
      return 'User';
  }
}

export function generateNextUserId(role: string, existingUserIds: string[]): string {
  let prefix = '';
  switch (role) {
    case 'student':
      prefix = 'LFIS2024';
      break;
    case 'parent':
      prefix = 'PAR2024';
      break;
    case 'teacher':
      prefix = 'TEA2024';
      break;
    default:
      throw new Error('Invalid role');
  }

  // Find the highest number for this prefix
  const filteredIds = existingUserIds.filter(id => id.startsWith(prefix));
  const numbers = filteredIds.map(id => {
    const numPart = id.replace(prefix, '');
    return parseInt(numPart, 10);
  }).filter(num => !isNaN(num));

  const maxNumber = numbers.length > 0 ? Math.max(...numbers) : 0;
  const nextNumber = maxNumber + 1;
  
  return `${prefix}${nextNumber.toString().padStart(3, '0')}`;
}

export function getDefaultPassword(role: string): string {
  switch (role) {
    case 'student':
      return 'stud1234';
    case 'parent':
      return 'pare1234';
    case 'teacher':
      return 'teach123';
    default:
      return 'default123';
  }
}
