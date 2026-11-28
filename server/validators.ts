import { z } from 'zod';

export const SERVICE_CATEGORIES = [
  'Mutual Funds',
  'Life Insurance',
  'Health Insurance',
  'General Insurance',
  'Fixed Deposits & Bonds',
  'Financial Planning',
  'General Inquiry',
] as const;

export const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Closed'] as const;

export const ADVISOR_TRACKS = ['Life Insurance Advisor', 'POSP Advisor'] as const;

export const ADVISOR_STATUSES = ['Pending', 'Reviewed', 'Onboarded', 'Rejected'] as const;

export const createLeadSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91[\-\s]?)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().trim().email('Enter a valid email address').or(z.literal('')).optional().default(''),
  city: z.string().trim().max(80).optional().default('Kalyan / Mumbai'),
  serviceCategory: z.enum(SERVICE_CATEGORIES),
  calculatorSnapshot: z.string().max(1500).optional().default(''),
  message: z.string().trim().max(1000).optional().default(''),
});

export const updateLeadSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
});

export const createAdvisorSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91[\-\s]?)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().trim().email('Enter a valid email address').or(z.literal('')).optional().default(''),
  city: z.string().trim().min(2, 'City is required').max(80),
  track: z.enum(ADVISOR_TRACKS),
  experienceYears: z.coerce.number().int().min(0).max(50).default(0),
  currentOccupation: z.string().trim().max(120).optional().default(''),
  notes: z.string().trim().max(1000).optional().default(''),
});

export const updateAdvisorSchema = z.object({
  status: z.enum(ADVISOR_STATUSES).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
