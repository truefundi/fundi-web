import type { Metadata } from 'next';
import { TechnicianServiceReviews } from './TechnicianServiceReviews';

export const metadata: Metadata = { title: 'Technician service reviews' };

export default function TechnicianServicesPage() {
  return <TechnicianServiceReviews />;
}
