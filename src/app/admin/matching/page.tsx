import { redirect } from 'next/navigation';

export default function MatchingPage() {
  redirect('/admin/jobs?group=matching');
}
