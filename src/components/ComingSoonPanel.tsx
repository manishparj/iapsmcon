import { Clock } from 'lucide-react';

interface ComingSoonPanelProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
}

export function ComingSoonPanel({
  id,
  eyebrow,
  title = 'Coming Soon...',
  description = 'This section is being finalized by the Organizing Committee and will be published shortly.',
}: ComingSoonPanelProps) {
  return (
    <section
      id={id}
      aria-label={eyebrow ?? title}
      className="scroll-mt-32 bg-white border border-[#E0D8C8] rounded-xl px-6 py-16 sm:px-12 sm:py-24 text-center shadow-sm"
    >
      <div className="max-w-lg mx-auto space-y-4">
        <div className="mx-auto w-14 h-14 rounded-full bg-[#F4F0E7] border border-[#E0D8C8] flex items-center justify-center">
          <Clock className="w-6 h-6 text-[#183D7A]" aria-hidden="true" />
        </div>
        {eyebrow && (
          <p className="font-mono text-xs tracking-widest uppercase text-[#B07C25] font-semibold">
            {eyebrow}
          </p>
        )}
        <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#171A21]">
          {title}
        </h2>
        <p className="text-sm sm:text-base text-[#525866] leading-relaxed">
          {description}
        </p>
      </div>
    </section>
  );
}
