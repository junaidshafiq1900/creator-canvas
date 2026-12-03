import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, Clock3, Flame, Play, Radio, Sparkles, Users, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import VideoCard from '@/components/video/VideoCard';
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

const CyberpunkHome = ({ trending, featured, latest, creators, loading }: CyberpunkHomeProps) => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [showAllCategories, setShowAllCategories] = useState(false);

  const allVideos = useMemo(() => {
    const seen = new Set<string>();
    return [...featured, ...trending, ...latest].filter(video => {
      if (seen.has(video.id)) return false;
      seen.add(video.id);
      return true;
    });
  }, [featured, latest, trending]);

  const filterCategory = (videos: HomeVideo[]) => activeCategory === 'All'
    ? videos
    : videos.filter(video => video.category === activeCategory);

  const spotlight = trending[0] ?? featured[0] ?? latest[0];
  const spotlightCreator = spotlight?.profiles?.display_name || spotlight?.profiles?.username || 'Joulecorp creator';
  const categories = showAllCategories ? VIDEO_CATEGORIES : VIDEO_CATEGORIES.slice(0, 9);

  const renderVideoGrid = (videos: HomeVideo[], count = 4) => {
    if (loading) {
      return (
        <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: count }, (_, index) => <Skeleton key={index} className="aspect-video rounded-lg" />)}
        </div>
      );
    }

    if (!videos.length) {
      return <p className="py-8 text-sm text-muted-foreground">{activeCategory === 'All' ? 'No videos are available yet.' : `No ${activeCategory.toLowerCase()} videos are available yet.`}</p>;
    }

    return (
      <div className="cyberpunk-video-grid grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {videos.slice(0, count).map(video => {
          const profile = video.profiles;
          return (
            <VideoCard
              key={video.id}
              id={video.id}
              title={video.title}
              thumbnail={video.thumbnail_url}
              creator={profile?.display_name || profile?.username || 'Creator'}
              creatorAvatar={profile?.avatar_url}
              views={formatCount(video.views || 0)}
              date={new Date(video.created_at).toLocaleDateString()}
              category={video.category}
              duration={video.duration}
            />
          );
        })}
      </div>
    );
  };

  const filteredTrending = filterCategory(trending);
  const filteredFeatured = filterCategory(featured);
  const filteredLatest = filterCategory(latest);
  const filteredDiscovery = filterCategory(allVideos).filter(video => !filteredTrending.some(item => item.id === video.id));

  return (
    <main className="cyberpunk-home overflow-hidden bg-background pb-16">
      <section className="neon-hero relative isolate flex min-h-[590px] items-center overflow-hidden sm:min-h-[650px] lg:min-h-[710px]">
        <img
          src={spotlight?.thumbnail_url || heroBg}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/25" />
        <div className="neon-hero-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute right-0 top-1/4 hidden h-56 w-[30%] border-y border-primary/15 lg:block" />
        <div className="pointer-events-none absolute right-0 top-[31%] hidden h-28 w-[22%] border-y border-accent/20 lg:block" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/35 bg-background/70 px-3 py-1.5 text-xs font-semibold text-primary backdrop-blur-md">
              <span className="neon-signal-dot h-2 w-2 rounded-full bg-primary" />
              <Radio className="h-3.5 w-3.5" />
              JOULECORP / VIDEO SIGNAL
            </div>
            <p className="mb-3 text-xs font-semibold text-accent sm:text-sm">VIDEO CULTURE, WITHOUT THE STATIC</p>
            <h1 className="max-w-3xl text-4xl font-black leading-[1.05] text-foreground sm:text-6xl lg:text-7xl">
              Find your next
              <span className="text-gradient-primary block">favorite signal.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              A fresh feed of creators, stories, and sounds worth staying up for.
            </p>

            {spotlight && (
              <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span className="text-primary">Spotlight</span>
                <span aria-hidden="true">/</span>
                <span className="max-w-[min(70vw,24rem)] truncate font-medium text-foreground">{spotlight.title}</span>
                <span className="text-accent">by {spotlightCreator}</span>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="neon-primary-cta">
                <Link to={spotlight ? `/watch/${spotlight.id}` : '/videos'}>
                  <Play className="h-4 w-4 fill-current" />
                  {spotlight ? 'Watch spotlight' : 'Explore videos'}
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-accent/40 bg-background/55 hover:border-accent hover:bg-accent/10">
                <Link to="/videos">Explore all videos <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>

            <div className="mt-12 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px w-10 bg-primary/70" />
              <span>CURATED FROM THE COMMUNITY</span>
              <ArrowDownRight className="h-4 w-4 text-primary" />
            </div>
          </motion.div>
        </div>
        <div className="neon-section-rule absolute inset-x-0 bottom-0 h-px" />
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8" aria-labelledby="category-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-semibold text-primary">TUNE YOUR FEED</p>
            <h2 id="category-heading" className="text-2xl font-bold text-foreground">Choose your frequency</h2>
          </div>
          {activeCategory !== 'All' && <span className="text-sm text-muted-foreground">Showing {activeCategory}</span>}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          <Button
            type="button"
            variant={activeCategory === 'All' ? 'default' : 'outline'}
            aria-pressed={activeCategory === 'All'}
            onClick={() => setActiveCategory('All')}
            className="h-11 justify-start rounded-lg"
          >
            <Sparkles className="h-4 w-4" /> All signals
          </Button>
          {categories.map((category, index) => (
            <Button
              key={category}
              type="button"
              variant={activeCategory === category ? 'default' : 'outline'}
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              className={`h-11 justify-start rounded-lg ${activeCategory !== category ? (index % 3 === 1 ? 'border-accent/25 hover:border-accent/60 hover:bg-accent/10' : 'border-primary/25 hover:border-primary/60 hover:bg-primary/10') : ''}`}
            >
              <span className={`neon-signal-dot h-1.5 w-1.5 rounded-full ${index % 3 === 1 ? 'bg-accent' : 'bg-primary'}`} />
              <span className="truncate">{category}</span>
            </Button>
          ))}
        </div>
        <div className="mt-3">
          <Button type="button" variant="ghost" size="sm" onClick={() => setShowAllCategories(current => !current)} className="text-muted-foreground hover:text-primary">
            {showAllCategories ? 'Show fewer' : 'All categories'}
            <ArrowRight className={`h-3.5 w-3.5 transition-transform ${showAllCategories ? '-rotate-90' : 'rotate-90'}`} />
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8" aria-labelledby="trending-heading">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold text-accent">THE CROWD IS WATCHING</p>
            <h2 id="trending-heading" className="flex items-center gap-2 text-2xl font-bold text-foreground"><Flame className="h-5 w-5 text-accent" /> Trending now</h2>
          </div>
          <Button asChild variant="ghost" size="sm" className="shrink-0 text-primary">
            <Link to="/videos">View all <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
        {renderVideoGrid(filteredTrending)}
      </section>

      {!loading && filteredFeatured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8" aria-labelledby="featured-heading">
          <div className="mb-6">
            <p className="mb-2 text-xs font-semibold text-primary">HAND-PICKED FOR YOU</p>
            <h2 id="featured-heading" className="flex items-center gap-2 text-2xl font-bold text-foreground"><Zap className="h-5 w-5 text-primary" /> Featured signals</h2>
          </div>
          {renderVideoGrid(filteredFeatured)}
        </section>
      )}

      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <AdSlot slot="home-mid" format="horizontal" />
      </div>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8" aria-labelledby="creators-heading">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold text-accent">THE PEOPLE BEHIND THE PLAY</p>
            <h2 id="creators-heading" className="flex items-center gap-2 text-2xl font-bold text-foreground"><Users className="h-5 w-5 text-accent" /> Creator spotlight</h2>
          </div>
          <Button asChild variant="ghost" size="sm" className="shrink-0 text-primary"><Link to="/videos">Meet more creators <ArrowRight className="h-4 w-4" /></Link></Button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {loading
            ? Array.from({ length: 7 }, (_, index) => <Skeleton key={index} className="h-36 rounded-lg" />)
            : creators.map((creator, index) => {
              const label = creator.display_name || creator.username || 'Creator';
              return (
                <Link key={creator.id} to={`/channel/${creator.username || creator.id}`} className="neon-creator-card group flex min-h-36 flex-col items-center justify-center gap-3 rounded-lg border border-border bg-card/60 p-4 text-center">
                  <div className={`relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border ${index % 2 === 0 ? 'border-primary/60' : 'border-accent/60'}`}>
                    {creator.avatar_url
                      ? <img src={creator.avatar_url} alt="" className="h-full w-full object-cover" />
                      : <span className="text-lg font-bold text-primary">{label.slice(0, 1).toUpperCase()}</span>}
                  </div>
                  <span className="line-clamp-2 text-sm font-medium text-foreground group-hover:text-primary">{label}</span>
                </Link>
              );
            })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8" aria-labelledby="latest-heading">
        <div className="mb-6">
          <p className="mb-2 text-xs font-semibold text-primary">JUST TRANSMITTED</p>
          <h2 id="latest-heading" className="flex items-center gap-2 text-2xl font-bold text-foreground"><Clock3 className="h-5 w-5 text-primary" /> Fresh uploads</h2>
        </div>
        {renderVideoGrid(filteredLatest)}
      </section>

      {filteredDiscovery.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8" aria-labelledby="discovery-heading">
          <div className="mb-6">
            <p className="mb-2 text-xs font-semibold text-accent">FOLLOW THE RABBIT HOLE</p>
            <h2 id="discovery-heading" className="flex items-center gap-2 text-2xl font-bold text-foreground"><Sparkles className="h-5 w-5 text-accent" /> More to explore</h2>
          </div>
          {renderVideoGrid(filteredDiscovery, 8)}
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 pb-8 pt-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-lg border border-primary/30 bg-card px-6 py-12 sm:px-10 lg:px-14">
          <div className="neon-hero-grid pointer-events-none absolute inset-0 opacity-30" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="mb-3 text-xs font-semibold text-primary">YOUR CHANNEL STARTS HERE</p>
              <h2 className="text-3xl font-bold text-foreground sm:text-4xl">Make something worth watching.</h2>
              <p className="mt-3 text-muted-foreground">Bring your point of view to the Joulecorp community.</p>
            </div>
            <Button asChild size="lg" className="neon-primary-cta shrink-0">
              <Link to="/upload"><Play className="h-4 w-4 fill-current" /> Start creating <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default CyberpunkHome;