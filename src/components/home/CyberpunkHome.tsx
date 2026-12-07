import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, Clock3, Flame, Play, Radio, Sparkles, Users, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import AdSlot from '@/components/ads/AdSlot';
import { VIDEO_CATEGORIES } from '@/types/database';
import heroBg from '@/assets/hero-bg.jpg';

interface CreatorProfile {
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
}

interface HomeVideo {
  id: string;
  title: string;
  thumbnail_url: string | null;
  category: string;
  views: number | null;
  created_at: string;
  duration: number | null;
  profiles: CreatorProfile | null;
}

interface HomeCreator {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
}

interface CyberpunkHomeProps {
  trending: HomeVideo[];
  featured: HomeVideo[];
  latest: HomeVideo[];
  creators: HomeCreator[];
  loading: boolean;
}

const formatCount = (value: number) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(value);
};

function VideoPoster({ video, index, variant = 'standard' }: { video: HomeVideo; index: number; variant?: 'feature' | 'standard' | 'compact' }) {
  const creator = video.profiles?.display_name || video.profiles?.username || 'Joulecorp creator';
  const duration = video.duration && video.duration > 0
    ? `${Math.floor(video.duration / 60)}:${String(video.duration % 60).padStart(2, '0')}`
    : null;

  return (
    <Link to={`/watch/${video.id}`} className={`neon-poster neon-poster--${variant} group block min-w-0`}>
      <div className={`neon-poster__image relative overflow-hidden ${variant === 'feature' ? 'aspect-[4/3]' : 'aspect-video'}`}>
        <img
          src={video.thumbnail_url || heroBg}
          alt={`${video.title} thumbnail`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-background/10" />
        <span className="absolute left-3 top-3 border border-primary/45 bg-background/85 px-2 py-1 font-mono text-[10px] font-semibold text-primary">
          {String(index + 1).padStart(2, '0')} / {video.category || 'SIGNAL'}
        </span>
        {duration && <span className="absolute bottom-3 right-3 bg-background/85 px-2 py-1 font-mono text-[10px] text-foreground">{duration}</span>}
        <span className="neon-poster__play absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full border border-primary/80 bg-background/75 text-primary backdrop-blur-sm" aria-hidden="true">
          <Play className="ml-0.5 h-5 w-5 fill-current" />
        </span>
      </div>
      <div className="pt-3">
        <h3 className={`line-clamp-2 font-semibold leading-snug text-foreground transition-colors group-hover:text-primary ${variant === 'feature' ? 'text-xl sm:text-2xl' : 'text-base'}`}>
          {video.title}
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span className="text-accent">{creator}</span>
          <span aria-hidden="true">·</span>
          <span>{formatCount(video.views || 0)} views</span>
          <span aria-hidden="true">·</span>
          <span>{new Date(video.created_at).toLocaleDateString()}</span>
        </div>
      </div>
    </Link>
  );
}

const CyberpunkHome = ({ trending, featured, latest, creators, loading }: CyberpunkHomeProps) => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const allVideos = useMemo(() => {
    const seen = new Set<string>();
    return [...featured, ...trending, ...latest].filter(video => {
      if (seen.has(video.id)) return false;
      seen.add(video.id);
      return true;
    });
  }, [featured, latest, trending]);

  const filteredVideos = activeCategory === 'All'
    ? allVideos
    : allVideos.filter(video => video.category === activeCategory);
  const spotlight = filteredVideos.find(video => video.id === selectedVideoId) ?? filteredVideos[0];
  const nextUp = filteredVideos.filter(video => video.id !== spotlight?.id).slice(0, 3);
  const filteredTrending = activeCategory === 'All' ? trending : trending.filter(video => video.category === activeCategory);
  const filteredFeatured = activeCategory === 'All' ? featured : featured.filter(video => video.category === activeCategory);
  const filteredLatest = activeCategory === 'All' ? latest : latest.filter(video => video.category === activeCategory);
  const discovery = filteredVideos.filter(video => !filteredTrending.some(item => item.id === video.id));
  const categories = showAllCategories ? VIDEO_CATEGORIES : VIDEO_CATEGORIES.slice(0, 7);
  const spotlightCreator = spotlight?.profiles?.display_name || spotlight?.profiles?.username || 'Joulecorp creator';

  const renderLoadingPosters = (count: number, variant: 'feature' | 'standard' | 'compact' = 'standard') => (
    Array.from({ length: count }, (_, index) => (
      <div key={index}>
        <Skeleton className={`${variant === 'feature' ? 'aspect-[4/3]' : 'aspect-video'} rounded-md`} />
        <Skeleton className="mt-3 h-5 w-4/5 rounded-sm" />
        <Skeleton className="mt-2 h-3 w-2/5 rounded-sm" />
      </div>
    ))
  );

  const renderPosters = (videos: HomeVideo[], count = 4, variant: 'feature' | 'standard' | 'compact' = 'standard') => {
    if (loading) return renderLoadingPosters(Math.min(count, 4), variant);
    if (!videos.length) {
      return <p className="col-span-full border-l-2 border-primary/50 py-5 pl-4 text-sm text-muted-foreground">No videos in this frequency yet.</p>;
    }
    return videos.slice(0, count).map((video, index) => (
      <VideoPoster key={video.id} video={video} index={index} variant={variant} />
    ));
  };

  return (
    <main className="cyberpunk-home relative min-h-screen overflow-hidden bg-background pb-20">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[44rem]" aria-hidden="true" />

      <section className="relative mx-auto max-w-[1500px] px-4 pb-14 pt-7 sm:px-7 sm:pt-10 lg:px-10 lg:pb-20" aria-labelledby="neon-home-title">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-primary/20 pb-4 font-mono text-[10px] uppercase text-muted-foreground sm:text-xs">
          <span className="flex items-center gap-2 text-primary"><span className="neon-signal-dot h-2 w-2 rounded-full bg-primary" /> Joulecorp / After dark</span>
          <span>Independent video. Infinite frequency.</span>
        </div>

        <div className="grid items-center gap-9 lg:grid-cols-[0.78fr_1.22fr] lg:gap-10 xl:gap-14">
          <motion.div
            initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, ease: 'easeOut' }}
            className="relative z-10 py-2 lg:py-8"
          >
            <p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase text-accent"><Radio className="h-4 w-4" /> Your next signal is here</p>
            <h1 id="neon-home-title" className="max-w-[13ch] text-5xl font-black leading-[0.98] text-foreground sm:text-7xl xl:text-8xl">
              Watch beyond <span className="neon-headline-accent block">ordinary.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
              Find independent voices, unexpected stories, and videos made to keep you watching.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="neon-primary-cta rounded-md px-5">
                <Link to={spotlight ? `/watch/${spotlight.id}` : '/videos'}><Play className="h-4 w-4 fill-current" /> Play the spotlight</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-md border-accent/50 bg-background/40 px-5 hover:bg-accent/10">
                <Link to="/videos">Explore the archive <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>
            <div className="mt-9 flex items-center gap-3 font-mono text-[10px] uppercase tracking-normal text-muted-foreground sm:text-xs">
              <span className="h-px w-9 bg-primary" />
              <span>Made for the curious</span>
              <ArrowDownRight className="h-4 w-4 text-primary" />
            </div>
          </motion.div>

          <div className="relative min-w-0">
            <div className="neon-screen-frame relative overflow-hidden rounded-md border border-primary/50 bg-card p-1.5 sm:p-2">
              {spotlight ? (
                <Link to={`/watch/${spotlight.id}`} className="neon-stage group relative block aspect-video overflow-hidden rounded-sm" aria-label={`Watch ${spotlight.title}`}>
                  <img src={spotlight.thumbnail_url || heroBg} alt={`${spotlight.title} video still`} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/25 to-background/10" />
                  <span className="absolute left-4 top-4 flex items-center gap-2 border border-accent/55 bg-background/80 px-3 py-1.5 font-mono text-[10px] uppercase text-accent backdrop-blur-sm">
                    <span className="neon-signal-dot h-1.5 w-1.5 rounded-full bg-accent" /> Now playing
                  </span>
                  <span className="neon-stage-play absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-primary bg-background/75 text-primary backdrop-blur-sm sm:h-20 sm:w-20" aria-hidden="true">
                    <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" />
                  </span>
                  <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-5">
                    <span className="mb-2 block font-mono text-[10px] uppercase text-primary">Spotlight / {spotlight.category || 'Community pick'}</span>
                    <h2 className="line-clamp-2 max-w-2xl text-xl font-black leading-tight text-foreground sm:text-3xl">{spotlight.title}</h2>
                    <p className="mt-2 text-xs text-muted-foreground sm:text-sm">{spotlightCreator} <span aria-hidden="true">·</span> {formatCount(spotlight.views || 0)} views</p>
                  </div>
                </Link>
              ) : (
                <div className="flex aspect-video items-center justify-center rounded-sm bg-muted text-sm text-muted-foreground">
                  {loading ? <Skeleton className="h-full w-full" /> : 'The next signal is yours to upload.'}
                </div>
              )}
              <div className="neon-stage-meter mt-1.5 h-1" aria-hidden="true"><span /></div>
              <div className="flex items-center justify-between gap-3 px-2 pb-1 pt-3 font-mono text-[10px] uppercase text-muted-foreground sm:px-3 sm:text-xs">
                <span>Joulecorp cinema / 01</span>
                <span className="text-primary">Community videos / creator stories</span>
              </div>
            </div>

            {nextUp.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3" aria-label="Choose a different spotlight">
                {nextUp.map((video, index) => (
                  <Button
                    key={video.id}
                    type="button"
                    variant="ghost"
                    aria-label={`Feature ${video.title}`}
                    onClick={() => setSelectedVideoId(video.id)}
                    className="neon-queue-item group h-auto min-w-0 justify-start overflow-hidden rounded-sm border border-border bg-card/60 p-1.5 text-left hover:bg-card sm:p-2"
                  >
                    <span className="relative block aspect-video w-full overflow-hidden rounded-sm">
                      <img src={video.thumbnail_url || heroBg} alt="" loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-[1.04]" />
                      <span className="absolute left-1 top-1 bg-background/85 px-1.5 py-0.5 font-mono text-[9px] text-accent">UP NEXT {index + 1}</span>
                    </span>
                    <span className="mt-2 block w-full truncate text-xs font-semibold text-foreground group-hover:text-primary">{video.title}</span>
                    <span className="mt-0.5 block w-full truncate text-[10px] text-muted-foreground">{video.profiles?.display_name || video.profiles?.username || 'Joulecorp creator'}</span>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="neon-frequency-band border-y border-primary/20" aria-labelledby="frequency-title">
        <div className="mx-auto max-w-[1500px] px-4 py-9 sm:px-7 sm:py-12 lg:px-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mb-2 font-mono text-[10px] uppercase text-accent">Tune into what moves you</p>
              <h2 id="frequency-title" className="text-2xl font-black text-foreground sm:text-3xl">Choose your frequency.</h2>
            </div>
            <span className="font-mono text-xs text-muted-foreground">{activeCategory === 'All' ? 'ALL CHANNELS' : activeCategory.toUpperCase()}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
            <Button
              type="button"
              variant="outline"
              aria-pressed={activeCategory === 'All'}
              onClick={() => setActiveCategory('All')}
              className={`neon-frequency-tile h-16 justify-between rounded-sm px-3 text-left ${activeCategory === 'All' ? 'is-active' : ''}`}
            >
              <span className="flex flex-col items-start gap-1"><span className="font-mono text-[9px] text-primary">00 / ALL</span><span className="font-semibold">Everything</span></span>
              <Sparkles className="h-4 w-4 text-primary" />
            </Button>
            {categories.map((category, index) => (
              <Button
                key={category}
                type="button"
                variant="outline"
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
                className={`neon-frequency-tile h-16 justify-between rounded-sm px-3 text-left ${activeCategory === category ? 'is-active' : ''}`}
              >
                <span className="flex min-w-0 flex-col items-start gap-1"><span className="font-mono text-[9px] text-muted-foreground">{String(index + 1).padStart(2, '0')} / GENRE</span><span className="w-full truncate font-semibold">{category}</span></span>
                <span className={`neon-signal-dot h-2 w-2 shrink-0 rounded-full ${index % 2 === 0 ? 'bg-primary' : 'bg-accent'}`} />
              </Button>
            ))}
          </div>
          {VIDEO_CATEGORIES.length > 7 && (
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowAllCategories(current => !current)} className="mt-3 px-1 text-xs text-muted-foreground hover:text-primary">
              {showAllCategories ? 'Show fewer frequencies' : 'Show all frequencies'} <ArrowRight className={`h-3.5 w-3.5 transition-transform ${showAllCategories ? '-rotate-90' : 'rotate-90'}`} />
            </Button>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 pb-4 pt-14 sm:px-7 sm:pt-20 lg:px-10" aria-labelledby="trending-heading">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 font-mono text-[10px] uppercase text-accent">01 / The crowd is watching</p>
            <h2 id="trending-heading" className="flex items-center gap-3 text-3xl font-black text-foreground sm:text-4xl"><Flame className="h-6 w-6 text-accent" />Trending now</h2>
          </div>
          <Button asChild variant="ghost" size="sm" className="text-primary"><Link to="/videos">See the full archive <ArrowRight className="h-4 w-4" /></Link></Button>
        </div>
        <div className="grid gap-x-6 gap-y-8 md:grid-cols-[1.15fr_0.85fr] lg:gap-x-10">
          {renderPosters(filteredTrending, 1, 'feature')}
          <div className="grid content-start gap-7 sm:grid-cols-2 md:grid-cols-1">
            {renderPosters(filteredTrending.slice(1), 3, 'compact')}
          </div>
        </div>
      </section>

      {!loading && filteredFeatured.length > 0 && (
        <section className="neon-editorial-band mt-16 border-y border-accent/20 py-14 sm:py-16" aria-labelledby="featured-heading">
          <div className="mx-auto grid max-w-[1500px] gap-8 px-4 sm:px-7 lg:grid-cols-[0.7fr_1.3fr] lg:items-center lg:px-10">
            <div>
              <p className="mb-2 font-mono text-[10px] uppercase text-primary">02 / Selected by the signal</p>
              <h2 id="featured-heading" className="max-w-sm text-3xl font-black text-foreground sm:text-5xl">The editor’s cut.</h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">Standout stories picked from the Joulecorp community.</p>
              <Button asChild variant="outline" className="mt-6 rounded-sm border-accent/50 hover:bg-accent/10"><Link to="/videos">Browse all picks <ArrowRight className="h-4 w-4" /></Link></Button>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">{renderPosters(filteredFeatured, 2, 'standard')}</div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1500px] px-4 pt-14 sm:px-7 sm:pt-20 lg:px-10" aria-labelledby="creators-heading">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 font-mono text-[10px] uppercase text-primary">03 / The people behind the play</p>
            <h2 id="creators-heading" className="flex items-center gap-3 text-3xl font-black text-foreground sm:text-4xl"><Users className="h-6 w-6 text-primary" />Creator orbit</h2>
          </div>
          <span className="font-mono text-[10px] uppercase text-muted-foreground">Meet the makers</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {loading
            ? Array.from({ length: 7 }, (_, index) => <Skeleton key={index} className="h-36 rounded-sm" />)
            : creators.slice(0, 7).map((creator, index) => {
              const label = creator.display_name || creator.username || 'Creator';
              return (
                <Link key={creator.id} to={`/channel/${creator.username || creator.id}`} className="neon-creator-card group flex min-h-36 flex-col items-center justify-center gap-3 border border-border bg-card/45 p-4 text-center">
                  <span className={`neon-creator-orbit flex h-[4.25rem] w-[4.25rem] items-center justify-center overflow-hidden rounded-full border ${index % 2 === 0 ? 'border-primary/60' : 'border-accent/60'}`}>
                    {creator.avatar_url
                      ? <img src={creator.avatar_url} alt="" loading="lazy" className="h-full w-full object-cover" />
                      : <span className="text-xl font-black text-primary">{label.slice(0, 1).toUpperCase()}</span>}
                  </span>
                  <span className="line-clamp-2 text-sm font-semibold text-foreground group-hover:text-primary">{label}</span>
                  <span className="font-mono text-[9px] uppercase text-muted-foreground">Creator / {String(index + 1).padStart(2, '0')}</span>
                </Link>
              );
            })}
        </div>
      </section>

      <div className="mx-auto max-w-[1500px] px-4 pt-12 sm:px-7 lg:px-10"><AdSlot slot="home-mid" format="horizontal" /></div>

      <section className="mx-auto max-w-[1500px] px-4 pt-14 sm:px-7 sm:pt-20 lg:px-10" aria-labelledby="latest-heading">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 font-mono text-[10px] uppercase text-accent">04 / Just transmitted</p>
            <h2 id="latest-heading" className="flex items-center gap-3 text-3xl font-black text-foreground sm:text-4xl"><Clock3 className="h-6 w-6 text-primary" />Fresh uploads</h2>
          </div>
          <Button asChild variant="ghost" size="sm" className="text-primary"><Link to="/videos">More new videos <ArrowRight className="h-4 w-4" /></Link></Button>
        </div>
        <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">{renderPosters(filteredLatest, 6, 'standard')}</div>
      </section>

      {discovery.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-4 pt-14 sm:px-7 sm:pt-20 lg:px-10" aria-labelledby="discovery-heading">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 font-mono text-[10px] uppercase text-primary">05 / Keep wandering</p>
              <h2 id="discovery-heading" className="flex items-center gap-3 text-3xl font-black text-foreground sm:text-4xl"><Sparkles className="h-6 w-6 text-accent" />More to explore</h2>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-primary"><Link to="/videos">Open all videos <ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
          <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">{renderPosters(discovery, 8, 'standard')}</div>
        </section>
      )}

      <section className="mx-auto max-w-[1500px] px-4 pb-12 pt-16 sm:px-7 sm:pb-16 sm:pt-24 lg:px-10">
        <div className="neon-create-band relative overflow-hidden border border-primary/40 px-6 py-10 sm:px-10 sm:py-14 lg:px-16">
          <div className="relative z-10 flex flex-col items-start justify-between gap-7 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <p className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase text-primary"><Zap className="h-4 w-4" /> Your channel starts here</p>
              <h2 className="text-4xl font-black leading-tight text-foreground sm:text-6xl">Make something <span className="neon-headline-accent">impossible to ignore.</span></h2>
              <p className="mt-4 max-w-xl text-muted-foreground">Bring your point of view to the Joulecorp community.</p>
            </div>
            <Button asChild size="lg" className="neon-primary-cta shrink-0 rounded-md px-6"><Link to="/upload">Start creating <ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default CyberpunkHome;