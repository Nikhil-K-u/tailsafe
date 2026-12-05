// Indigo → violet palette, matching the web app's Tailwind look.
export const colors = {
  primary: '#4f46e5',
  primaryDark: '#4338ca',
  accent: '#7c3aed',
  bg: '#f5f6fb',
  card: '#ffffff',
  text: '#111827',
  muted: '#6b7280',
  border: '#e5e7eb',
  success: '#16a34a',
  warning: '#d97706',
  danger: '#dc2626',
};

export const statusColor: Record<string, string> = {
  ACTIVE: colors.success,
  APPROVED: colors.success,
  ELIGIBLE: colors.success,
  PENDING: colors.warning,
  PROCESSING: colors.warning,
  REJECTED: colors.danger,
  NOT_ELIGIBLE: colors.danger,
  CANCELLED: colors.muted,
  EXPIRED: colors.muted,
};
