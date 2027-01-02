import { SERVICE_CATALOG, TOTAL_SERVICE_COUNT } from '@/config/service-catalog';
import { faqs } from '@/components/landing/content';

export type FundiChatMessage = {
  id: number;
  role: 'assistant' | 'user';
  text: string;
  matchedCategory?: string;
  cta?: {
    label: string;
    href: string;
  };
};

export type FundiChatReply = {
  text: string;
  matchedCategory?: string;
  cta?: {
    label: string;
    href: string;
  };
};

export const HERO_QUICK_PROMPTS = [
  'My kitchen tap is leaking',
  'Electrical socket stopped working',
  'How much is the visit fee?',
  'How does booking work?',
] as const;

const extraKeywordsByCategory: Record<string, string[]> = {
  'home-household': ['tap', 'leak', 'pipe', 'faucet', 'socket', 'wiring', 'fridge', 'washer', 'cooker', 'lock', 'key', 'roof', 'paint', 'furniture'],
  'beauty-personal-care': ['hair', 'cut', 'salon', 'makeup', 'nails', 'spa', 'massage', 'facial', 'bridal', 'grooming', 'barber'],
  automotive: ['car', 'auto', 'bike', 'motorcycle', 'engine', 'brake', 'tyre', 'tire', 'battery', 'mechanic', 'roadside', 'wash'],
  'construction-engineering': ['build', 'architect', 'engineer', 'weld', 'metal', 'aluminium', 'glass', 'solar', 'borehole', 'tank', 'ac install'],
  'education-training': ['tutor', 'math', 'science', 'english', 'french', 'lesson', 'class', 'music', 'exam', 'coach', 'training', 'programming'],
  'business-professional': ['accountant', 'tax', 'legal', 'lawyer', 'hr', 'recruit', 'translate', 'virtual assistant', 'bookkeep', 'audit', 'finance'],
  'events-entertainment': ['event', 'wedding', 'photo', 'video', 'dj', 'mc', 'sound', 'music', 'stage', 'party', 'decor'],
  'transport-delivery': ['deliver', 'courier', 'package', 'move', 'logistics', 'driver', 'transport', 'rental', 'haul'],
  'food-catering': ['chef', 'cook', 'cake', 'baker', 'bakery', 'meal', 'dining', 'bartend', 'cater', 'food'],
  'health-fitness-wellness': ['gym', 'fitness', 'yoga', 'nutrition', 'diet', 'physio', 'sport', 'elderly', 'caregiver', 'wellness'],
  'fashion-creative': ['tailor', 'sew', 'dress', 'alteration', 'shoe', 'jewel', 'art', 'illustrat', 'embroid', 'fashion'],
  'agriculture-farming': ['farm', 'agricultur', 'irrigat', 'poultry', 'chicken', 'livestock', 'cattle', 'animal', 'tree', 'crop'],
  'cleaning-maintenance': ['office clean', 'carpet', 'sofa', 'window', 'pool', 'waste', 'trash', 'property maintenance'],
  'personal-lifestyle': ['pet', 'dog', 'cat', 'childcare', 'babysit', 'nanny', 'laundry', 'ironing', 'errand', 'travel', 'tour', 'shopping'],
};

function includesAny(text: string, terms: string[]) {
  return terms.some((term) => text.includes(term));
}

function findCatalogMatch(query: string) {
  // 1. Exact or substring match on an individual service name
  for (const group of SERVICE_CATALOG) {
    const matchedService = group.services.find((service) =>
      query.includes(service.toLowerCase()),
    );
    if (matchedService) {
      return { group, matchedService };
    }
  }

  // 2. Match on category name or category keywords
  for (const group of SERVICE_CATALOG) {
    if (query.includes(group.name.toLowerCase())) {
      return { group, matchedService: undefined };
    }
    const keywords = extraKeywordsByCategory[group.id] ?? [];
    if (includesAny(query, keywords)) {
      return { group, matchedService: undefined };
    }
  }

  // 3. Match any meaningful token from individual service names
  const words = query
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 4);

  if (words.length > 0) {
    for (const group of SERVICE_CATALOG) {
      const matchedService = group.services.find((service) => {
        const lower = service.toLowerCase();
        return words.some((word) => lower.includes(word));
      });
      if (matchedService) {
        return { group, matchedService };
      }
    }
  }

  return null;
}

export function getFundiAIReply(message: string): FundiChatReply {
  const query = message.toLowerCase();

  const match = findCatalogMatch(query);
  if (match) {
    const { group, matchedService } = match;
    const sampleList = group.services.slice(0, 4).join(', ');
    const text = matchedService
      ? `${matchedService} is available under ${group.name}. TapFundi connects you with verified workers near you, with upfront pricing and quote approval before work starts.`
      : `${group.name} includes ${group.services.length} services such as ${sampleList}, and more. TapFundi matches you with verified workers near you with transparent upfront pricing.`;

    return {
      matchedCategory: group.name,
      text,
      cta: { label: 'Get the App to Book', href: '/download' },
    };
  }

  const faqById = (id: string) =>
    faqs.find((item) => item.id === id)?.answer ?? '';

  if (includesAny(query, ['fee', 'price', 'cost', 'how much', 'charge', 'diagnos', 'visit'])) {
    return {
      text: faqById('visitation-fee'),
      cta: { label: 'Booking & Payment Policy', href: '/booking-payment-policy' },
    };
  }

  if (includesAny(query, ['approve', 'quote', 'extra work', 'surprise'])) {
    return {
      text: faqById('approval'),
    };
  }

  if (includesAny(query, ['pay', 'payment', 'cash', 'mobile money', 'momo'])) {
    return {
      text: faqById('payment'),
    };
  }

  if (includesAny(query, ['technician', 'fundi', 'worker', 'match', 'choose', 'who comes', 'verified'])) {
    return {
      text: faqById('matching'),
      cta: { label: 'Explore Services', href: '/services' },
    };
  }

  if (includesAny(query, ['where', 'download', 'play store', 'playstore', 'app store', 'appstore', 'android', 'ios', 'available', 'location'])) {
    return {
      text: faqById('availability'),
      cta: { label: 'Get the App', href: '/download' },
    };
  }

  if (includesAny(query, ['become', 'join', 'work as', 'technician account', 'apply'])) {
    return {
      text: faqById('become-provider'),
      cta: { label: 'For Workers', href: '/for-workers' },
    };
  }

  if (includesAny(query, ['account', 'sign up', 'signup', 'register'])) {
    return {
      text: 'You can ask questions and explore services here without creating an account. To book a verified worker and track your job live, download the TapFundi app.',
      cta: { label: 'Get the App', href: '/download' },
    };
  }

  if (includesAny(query, ['how does', 'how do i request', 'how it work', 'book', 'steps'])) {
    return {
      text: 'Describe what you need with your location and timing in the TapFundi app. We match you with a verified worker nearby who shares a clear quote, and work only starts after you approve it.',
      cta: { label: 'How It Works', href: '/how-it-works' },
    };
  }

  if (includesAny(query, ['service', 'trade', 'category', 'categories', 'what can you', 'list'])) {
    const names = SERVICE_CATALOG.slice(0, 6).map((c) => c.name).join(', ');
    return {
      text: `TapFundi offers more than ${TOTAL_SERVICE_COUNT}+ services across ${SERVICE_CATALOG.length}+ categories including ${names}, and more. Tell me what you need done and I will match you with the right category.`,
      cta: { label: 'Browse All Services', href: '/services' },
    };
  }

  return {
    text: `I can help you find any of our ${TOTAL_SERVICE_COUNT} services across ${SERVICE_CATALOG.length} categories, or explain pricing, approvals, and how TapFundi connects you with verified workers. What do you need help with?`,
    cta: { label: 'Browse All Services', href: '/services' },
  };
}

export function getChatAnswer(message: string): string {
  return getFundiAIReply(message).text;
}
