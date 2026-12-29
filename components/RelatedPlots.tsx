import Link from 'next/link';
import { ArrowRight, Calendar, Compass, MapPin } from 'lucide-react';
import { createPublicSupabase } from '@/lib/seo';
import {
  type PropertyCardItem,
  getPrimaryCorridor,
  matchCorridorSlugs,
} from '@/lib/property-utils';

const FALLBACK_PLOT_IMG =
  'ht' + 'tps://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80';

export default async function RelatedPlots({
  currentSlug,
  location,
  name,
}: {
  currentSlug: string;
  location: string | null;
  name?: string | null;
}) {
  const supabase = createPublicSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from('properties')
    .select(
      'id, slug, name, price, plot_size, location, tag, road_width, rera_number, status, image_url'
    )
    .neq('status', 'Sold')
    .neq('slug', currentSlug)
    .order('created_at', { ascending: false })
    .limit(12);

  const candidates = (data || []) as PropertyCardItem[];
  if (candidates.length === 0) return null;

  const currentCorridor = getPrimaryCorridor(location, name);
  const currentSlugs = new Set(matchCorridorSlugs(location, name));

  const sameCorridor = candidates.filter((p) =>
    matchCorridorSlugs(p.location, p.name).some((s) => currentSlugs.has(s))
  );
  const others = candidates.filter((p) => !sameCorridor.includes(p));
  const picks = [...sameCorridor, ...others].slice(0, 3);

  return (
    <section className="pt-10 border-t border-stone-200 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
            <Compass className="w-3.5 h-3.5" />
            Keep Exploring
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
            {currentCorridor && sameCorridor.length > 0
              ? `More Plots Near ${currentCorridor.name}`
              : 'Other Active Plots in Jaipur'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
          {currentCorridor && (
            <Link
              href={`/plots/${currentCorridor.slug}`}
              className="text-[#8C6812] hover:underline"
            >
              {currentCorridor.name} Hub
            </Link>
          )}
          <Link
            href="/visit"
            className="inline-flex items-center gap-1 text-slate-700 hover:text-[#8C6812] transition"
          >
            <Calendar className="w-3.5 h-3.5 text-[#9A7418]" />
            Book Site Visit
          </Link>
          <Link
            href="/property"
            className="inline-flex items-center gap-1 text-[#8C6812] hover:underline"
          >
            All Plots
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {picks.map((p) => (
          <Link
            key={p.id}
            href={`/property/${p.slug}`}
            className="group rounded-2xl overflow-hidden border border-stone-200 bg-white hover:border-[#D4AF37]/70 transition flex flex-col"
          >
            <img
              src={p.image_url || FALLBACK_PLOT_IMG}
              alt={p.name}
              className="w-full h-40 object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="p-4 flex-1 flex flex-col justify-between gap-2">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-900 group-hover:text-[#8C6812] transition line-clamp-1">
                  {p.name}
                </h3>
                <p className="inline-flex items-center gap-1 text-xs text-slate-600 truncate">
                  <MapPin className="w-3 h-3 text-[#9A7418] shrink-0" />
                  <span className="truncate">{p.location || 'Jaipur'}</span>
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
                <span className="font-semibold text-[#8C6812]">
                  {p.price || 'On Request'}
                </span>
                <span className="text-[11px] text-slate-500">
                  {p.plot_size || 'Flexible'}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}