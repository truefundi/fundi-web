import {
  BadgeCheck,
  FileText,
  MapPin,
  PhoneOff,
  Receipt,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

export interface Feature {
  icon: LucideIcon;
  biIcon?: string;
  title: string;
  description: string;
}

export const customerBenefits: Feature[] = [
  {
    icon: PhoneOff,
    biIcon: 'bi-person-check',
    title: 'Find the Right Talent',
    description:
      'Discover skilled individuals and professionals who can help you get things done.',
  },
  {
    icon: BadgeCheck,
    biIcon: 'bi-cash-stack',
    title: 'Skills That Earn',
    description:
      'Turn your knowledge, experience, and abilities into opportunities to generate income.',
  },
  {
    icon: Receipt,
    biIcon: 'bi-grid',
    title: 'Services Made Simple',
    description:
      'Explore different services, compare providers, and find the right solution for your needs.',
  },
  {
    icon: ShieldCheck,
    biIcon: 'bi-shield-check',
    title: 'Transparent Engagement',
    description:
      'Understand service details, discuss expectations, and agree on terms before getting started.',
  },
  {
    icon: MapPin,
    biIcon: 'bi-award',
    title: 'Build Your Reputation',
    description:
      'Showcase your skills, grow your professional profile, and build trust through customer feedback.',
  },
  {
    icon: FileText,
    biIcon: 'bi-graph-up-arrow',
    title: 'Opportunities to Grow',
    description:
      'Connect with clients, discover collaborations, exchange knowledge, and expand your opportunities.',
  },
];

export interface FaqItem {
  id: string;
  category: 'General' | 'Fees & Payments' | 'Safety & Trust' | 'For Providers';
  question: string;
  answer: string;
}

export const faqs: FaqItem[] = [
  {
    id: 'services',
    category: 'General',
    question: 'What services can I find on TapFundi?',
    answer:
      'TapFundi offers more than 162+ services across 14+ categories including home and household work, beauty and personal care, automotive, construction and engineering, education and training, business services, events, transport, food, wellness, fashion, agriculture, cleaning and personal lifestyle.',
  },
  {
    id: 'matching',
    category: 'General',
    question: 'How does TapFundi connect me with a service provider?',
    answer:
      'TapFundi looks at who has the right skill for your request, who is available, who serves your area, their customer ratings and completed job history so you can connect with the right worker quickly.',
  },
  {
    id: 'visitation-fee',
    category: 'Fees & Payments',
    question: 'What is the visitation fee and how does it work?',
    answer:
      'The visitation fee is shown before you confirm a booking and includes TapFundi’s booking fee portion clearly itemised on your receipt. Once the job is completed, the visitation fee you already paid is deducted from the final agreed service price so you are never charged twice.',
  },
  {
    id: 'no-show',
    category: 'Fees & Payments',
    question: 'What happens if a service provider does not attend?',
    answer:
      'If a provider cannot visit the site as agreed, you can accept a replacement provider at no additional booking fee with your existing visitation fee transferred, or request a refund of the visitation fee less the disclosed booking fee portion.',
  },
  {
    id: 'approval',
    category: 'Fees & Payments',
    question: 'Will I be charged for work I did not approve?',
    answer:
      'No. You and the provider agree on the scope, estimate, materials and any extra charges before work begins. Providers must obtain your approval before materially changing the price or expanding the scope.',
  },
  {
    id: 'payment',
    category: 'Fees & Payments',
    question: 'How do I pay for a completed service?',
    answer:
      'You pay the visitation fee when booking through TapFundi. After the job is complete, you settle the remaining balance of the agreed service price directly with the provider using mobile money, cash or another agreed method.',
  },
  {
    id: 'verification',
    category: 'Safety & Trust',
    question: 'What does a Verified or Vetted label mean?',
    answer:
      'A Vetted or Verified label means TapFundi completed specific checks on identity, credentials, customer ratings or prior work at the time of review. Providers labelled Unvetted have not yet completed those checks. Always confirm any special licence or permit required for your job.',
  },
  {
    id: 'become-provider',
    category: 'For Providers',
    question: 'How do I offer my skills on TapFundi?',
    answer:
      'Download the TapFundi app, register as an individual worker or business, select your service categories and coverage area, and submit your details for verification. Once approved, you can start accepting requests and building your reputation.',
  },
  {
    id: 'availability',
    category: 'General',
    question: 'Where is TapFundi available?',
    answer:
      'TapFundi is available on Google Play and the App Store. Download the app on your Android or iOS device to find skilled workers and manage all your service requests in one place.',
  },
  {
    id: 'support',
    category: 'Safety & Trust',
    question: 'How do I report an issue or reach support?',
    answer:
      'You can reach our support team anytime through the Contact page, by emailing tapfundi@gmail.com, or by calling +250 796 591 452 with your booking reference and a brief summary of the issue.',
  },
];
