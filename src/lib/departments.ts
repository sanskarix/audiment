export interface DepartmentOption {
  value: string;
  label: string;
}

export const DEPARTMENT_OPTIONS: DepartmentOption[] = [
  { value: 'hygiene', label: 'Hygiene' },
  { value: 'sanitation', label: 'Sanitation' },
  { value: 'safety', label: 'Safety' },
  { value: 'fire_safety', label: 'Fire Safety' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'housekeeping', label: 'Housekeeping' },
  { value: 'security', label: 'Security' },
  { value: 'operations', label: 'Operations' },
  { value: 'inventory', label: 'Inventory' },
  { value: 'general', label: 'General' },
  { value: 'custom', label: 'Other' },
];

export function normalizeDepartment(value?: string | null): string {
  if (!value) return 'general';
  return String(value).toLowerCase().trim().replace(/\s+/g, '_');
}

export function getDepartmentLabel(value?: string | null): string {
  if (!value) return 'General';
  const normalized = normalizeDepartment(value);
  const match = DEPARTMENT_OPTIONS.find((opt) => opt.value === normalized);
  if (match) return match.label;
  return normalized
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
