import type { StudentProfileRow, StudentSkillRow } from '../types/auth';
import type { EligibilityRequirementRow, OpportunityRow } from '../types/opportunity';
import { evaluateOpportunityEligibility } from './eligibility';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  usedFallback?: boolean;
}

const CHAT_KEY = 'opportia_chat';

export const QUICK_REPLIES = [
  'Show eligible opportunities',
  'Upcoming deadlines',
  'How to apply',
  'Required documents',
];

export function getChatHistory(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_KEY);
    if (raw) return JSON.parse(raw) as ChatMessage[];
  } catch {
    // ignore
  }
  return [];
}

export function saveChatHistory(messages: ChatMessage[]): void {
  localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
  window.dispatchEvent(new Event('opportia-chat-updated'));
}

export function clearChatHistory(): void {
  localStorage.removeItem(CHAT_KEY);
  window.dispatchEvent(new Event('opportia-chat-updated'));
}

function buildRuleBasedFallback(params: {
  userMessage: string;
  student: StudentProfileRow | null;
  skills: StudentSkillRow[];
  opportunities: OpportunityRow[];
  requirementsByOpp?: Record<string, EligibilityRequirementRow[]>;
}): string {
  const q = params.userMessage.toLowerCase();
  const { student, skills, opportunities, requirementsByOpp = {} } = params;

  const evaluated = opportunities.map((opp) => ({
    opp,
    res: evaluateOpportunityEligibility(student, skills, opp, requirementsByOpp[opp.id] ?? []),
  }));

  if (q.includes('eligible') || q.includes('scholarship') || q.includes('match') || q.includes('patra')) {
    const eligible = evaluated.filter((e) => e.res.state === 'eligible').slice(0, 4);
    const potential = evaluated.filter((e) => e.res.state === 'potentially_eligible').slice(0, 3);
    const lines: string[] = [];
    if (eligible.length > 0) {
      lines.push(
        `Eligible opportunities based on your profile (${eligible.length} top matches):`,
        ...eligible.map(
          (e) => `• ${e.opp.title} (${e.opp.organization}) — ${e.res.matchScore}% match`
        )
      );
    } else {
      lines.push('No opportunities are 100% confirmed eligible yet — update your profile marks/income on /profile.');
    }
    if (potential.length > 0) {
      lines.push(
        '',
        'Potentially eligible (complete missing fields on /eligibility to confirm):',
        ...potential.map((e) => `• ${e.opp.title}`)
      );
    }
    return lines.join('\n');
  }

  if (q.includes('deadline') || q.includes('date') || q.includes('kab') || q.includes('last')) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcoming = opportunities
      .filter((o) => o.deadline && new Date(o.deadline) >= today)
      .sort((a, b) => new Date(a.deadline as string).getTime() - new Date(b.deadline as string).getTime())
      .slice(0, 5);
    if (upcoming.length === 0) {
      return 'Most current opportunities have rolling cycles. Check /deadlines for the full calendar.';
    }
    return [
      'Upcoming deadlines:',
      ...upcoming.map((o) => `• ${o.title} — Due ${o.deadline}`),
      '',
      'Open /deadlines to switch between List & Calendar views or set custom reminders.',
    ].join('\n');
  }

  if (q.includes('document') || q.includes('kagaz') || q.includes('certificate')) {
    const docSet = new Set<string>();
    for (const o of opportunities.slice(0, 6)) {
      for (const d of o.required_documents) docSet.add(d.replace(/_/g, ' '));
    }
    return [
      'Commonly required documents across top opportunities:',
      ...Array.from(docSet).slice(0, 8).map((d) => `• ${d}`),
      '',
      'Track and mark your documents ready in /documents.',
    ].join('\n');
  }

  if (q.includes('apply') || q.includes('kaise') || q.includes('step')) {
    const top = evaluated[0]?.opp;
    return [
      'How to apply on OPPORTIA:',
      '1. Check your eligibility on /eligibility and verify your profile on /profile.',
      '2. Click "Apply" on any opportunity card or detail page to track it in /applications.',
      '3. Open the Official Website link on the opportunity detail page to submit the final form.',
      top ? `\nTop match right now: ${top.title} (${top.official_url})` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `I found ${opportunities.length} verified opportunities in OPPORTIA across Scholarships, Internships, Fellowships, Competitions, and Grants.`,
    'Try asking about:',
    '• "Show eligible opportunities"',
    '• "Upcoming deadlines"',
    '• "How to apply"',
    '• "Required documents"',
  ].join('\n');
}

export async function askOpenAIChat(params: {
  history: ChatMessage[];
  userMessage: string;
  student: StudentProfileRow | null;
  skills: StudentSkillRow[];
  opportunities: OpportunityRow[];
  requirementsByOpp?: Record<string, EligibilityRequirementRow[]>;
}): Promise<{ reply: string; usedFallback: boolean; fallbackReason?: string }> {
  const recentMessages = [
    ...params.history.slice(-9).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user' as const, content: params.userMessage },
  ];

  // Send only opportunity titles & deadlines (no private student data)
  const safeOpportunities = params.opportunities.slice(0, 20).map((o) => ({
    title: o.title,
    deadline: o.deadline,
  }));

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: recentMessages,
        opportunities: safeOpportunities,
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as { reply?: string };
      if (data.reply && data.reply.trim()) {
        return { reply: data.reply.trim(), usedFallback: false };
      }
    }

    const errJson = (await res.json().catch(() => ({}))) as { error?: string };
    return {
      reply: buildRuleBasedFallback(params),
      usedFallback: true,
      fallbackReason: errJson.error || `Server returned ${res.status}`,
    };
  } catch {
    return {
      reply: buildRuleBasedFallback(params),
      usedFallback: true,
      fallbackReason: 'AI endpoint offline; answered using local OPPORTIA rules.',
    };
  }
}
