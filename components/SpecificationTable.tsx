import type { ProductSpecification } from '@/lib/product-specifications';
import styles from './SpecificationTable.module.css';

type SpecificationTableProps = {
  title: string;
  specs: readonly ProductSpecification[];
  subtitle?: string;
  framed?: boolean;
  compact?: boolean;
  standalone?: boolean;
};

export default function SpecificationTable({ title, specs, subtitle, framed = true, compact = false, standalone = false }: SpecificationTableProps) {
  const density = standalone ? styles.standalone : compact ? styles.compact : '';

  return (
    <div className={`${styles.container} min-w-0 overflow-hidden bg-white ${framed ? 'rounded-xl border border-blue-200' : ''}`}>
      <div className={`border-b border-blue-100 bg-[#172033] text-white ${standalone ? 'px-6 py-6 md:px-8' : 'px-6 py-5'}`}>
        <h3 className={`${standalone ? 'text-2xl' : 'text-xl'} font-bold`}>{title}</h3>
        {subtitle && <p className="mt-2 text-sm leading-relaxed text-blue-100">{subtitle}</p>}
      </div>
      <dl className={`${styles.list} ${density} divide-y divide-blue-100`}>
        {specs.map((item, index) => (
          <div key={`${item.label}-${index}`} className={`${styles.row} even:bg-blue-50/40`}>
            <dt className={`${styles.label} text-sm text-slate-700 ${standalone ? 'gap-3 border-blue-100 font-bold uppercase tracking-normal' : 'font-semibold'}`}>
              {standalone &&
                <span aria-hidden="true" className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-white text-[11px] font-bold text-slate-500 ring-1 ring-blue-200">{String(index + 1).padStart(2, '0')}</span>
              }
              <span className="min-w-0">{item.label}</span>
            </dt>
            <dd className={`${styles.value} leading-relaxed text-slate-800 ${standalone ? 'text-base' : 'text-sm'}`}>{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
