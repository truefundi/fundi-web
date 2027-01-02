import { cn } from '@/lib/utils';
import type { Feature } from './content';

export function FeatureGrid({ features, dark = false }: { features: Feature[]; dark?: boolean }) {
  if (dark) {
    return (
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ title, description }, index) => {
          const num = String(index + 1).padStart(2, '0');
          return (
            <li
              key={title}
              className="chamfer-card group bg-white/[0.12] p-[1px] transition-colors duration-300 hover:bg-brand-500/45"
            >
              <div className="chamfer-card flex h-full min-h-[210px] flex-col bg-[#08090c]/90 p-7 backdrop-blur-sm sm:p-8">
                <span className="font-mono text-xs font-medium tracking-[0.18em] text-brand-500">
                  [ {num} ]
                </span>
                <h3 className="mt-4 text-xl font-medium tracking-tight text-zinc-200">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400 opacity-85">
                  {description}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {features.map(({ icon: Icon, biIcon, title, description }) => (
        <li key={title} className="flex gap-4">
          <span
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
              'bg-brand-50 text-brand-600',
            )}
          >
            {biIcon ? (
              <i className={`bi ${biIcon} text-lg leading-none`} aria-hidden />
            ) : (
              <Icon className="h-5 w-5" aria-hidden />
            )}
          </span>
          <div>
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">{description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
