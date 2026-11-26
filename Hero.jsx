import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import { ChevronDown, SearchIcon, SparkIcon } from './Icons';
import { t, listingTitle, listingDescription } from '../i18n';

const POPULAR = ['Nasr City', 'New Cairo', 'Mohandessin', 'Sheikh Zayed', 'Smouha', 'Sidi Bishr'];

/**
 * The dynamic home hero.
 *
 * variant="css"   (default) — the Cairo Tower photo animates with CSS:
 *                  it zooms out from dark to bright (2.6 s), then drifts
 *                  slowly forever like a video. Light: one 260 KB image.
 * variant="video" — plays public/videos/hero-loop.mp4 instead (the
 *                  same look, rendered as a real video file).
 *
 * The headline, search box and chips rise in one after another.
 * Everything turns off for users who prefer reduced motion.
 */
export default function Hero({ variant = 'css' }) {
  const [deal, setDeal] = useState('sale');
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const asset = (path) => `${import.meta.env.BASE_URL}${path}`;

  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams({ deal });
    if (query.trim()) params.set('q', query.trim());
    navigate(`/search?${params.toString()}`);
  };

  return (
    <section className="hero" aria-label={t("Find your ideal property")}>
      {variant === 'video' ? (
        <div className="hero-layer hero-photo hero-video-full" aria-hidden="true">
          <video
            className="hero-media"
            src={asset('videos/hero-loop.mp4')}
            poster={asset('images/hero-poster.jpg')}
            autoPlay
            muted
            loop
            playsInline
          />
        </div>
      ) : (
        <>
          <div className="hero-layer hero-bg" aria-hidden="true" />
          <div className="hero-layer hero-glow" aria-hidden="true" />
          <div className="hero-layer hero-photo" aria-hidden="true">
            <img className="hero-media" src={asset('images/cairo-tower-hero.jpg')} alt="" />
          </div>
          <div className="hero-layer hero-scrim" aria-hidden="true" />
          <div className="hero-layer hero-scrim-bottom" aria-hidden="true" />
        </>
      )}

      <Header variant="hero" />

      <div className="container hero-content">
        <div className="hero-eyebrow rise d1">
          <SparkIcon color="#F4B860" />
          {t("Real estate in Cairo, Giza and Alexandria")}
        </div>

        <h1 className="hero-title">
          <span className="rise d2">{t("Find your")}</span>
          <span className="rise d3 accent">{t("ideal property")}</span>
        </h1>

        <p className="hero-sub rise d4">
          {t("Are you still searching for your dream apartment? It might just be waiting for you on the House Key platform.")}
        </p>

        <form className="rise d5" onSubmit={submit} style={{ maxWidth: 640 }}>
          <div className="hero-tabs" role="group" aria-label={t("Deal type")}>
            <button type="button" className={`hero-tab${deal === 'sale' ? ' is-on' : ''}`} aria-pressed={deal === 'sale'} onClick={() => setDeal('sale')}>{t("Buy")}</button>
            <button type="button" className={`hero-tab${deal === 'rent' ? ' is-on' : ''}`} aria-pressed={deal === 'rent'} onClick={() => setDeal('rent')}>{t("Rent")}</button>
          </div>
          <label htmlFor="hero-q" className="hero-search-label">{t("Search")}</label>
          <div className="hero-search">
            <input
              id="hero-q"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Enter your request")}
            />
            <button type="submit" className="btn btn-primary btn-lg">
              <SearchIcon color="var(--on-primary)" />{' '}{t("Search")}
            </button>
          </div>
        </form>

        <div className="hero-chips rise d6">
          <span className="label-light">{t("Popular:")}</span>
          {POPULAR.map((d) => (
            <button key={d} type="button" className="hero-chip" onClick={() => navigate(`/search?deal=${deal}&district=${encodeURIComponent(d)}`)}>
              {t(d)}
            </button>
          ))}
        </div>
      </div>

      <div className="hero-cue" aria-hidden="true"><ChevronDown color="#fff" /></div>
    </section>
  );
}