import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CrystalSnowflakeDefs } from './CrystalSnowflake';
import {
  getCachedSeason,
  normalizeSeason,
  SEASON_STORAGE_KEY,
  settingsAPI,
  syncSeasonCache,
} from '../../api/settings';
import './SeasonEffects.css';

const SNOW_COUNT = 42;
const SNOW_PARTICLES = Array.from({ length: SNOW_COUNT }, (_, i) => {
  // Spread evenly across viewport width with subtle jitter
  const left = ((i + Math.random() * 0.85) / SNOW_COUNT) * 100;
  // Depth-based size mix: delicate background flakes + crisp foreground crystal snowflakes
  const tier = i % 6;
  const size =
    tier === 0
      ? 34 + Math.random() * 10 // Large detailed foreground crystal (34-44px)
      : tier < 3
        ? 23 + Math.random() * 9 // Medium crystal (23-32px)
        : 14 + Math.random() * 8; // Smaller distant crystal (14-22px)
  const duration = tier === 0 ? 9 + Math.random() * 4 : 11 + Math.random() * 6;
  const delay = -(Math.random() * duration);
  const swayDuration = 3.8 + Math.random() * 3.4;
  const swayDelay = -(Math.random() * swayDuration);
  const swayX = 14 + Math.random() * 26;
  const spinDuration = 8 + Math.random() * 12;
  const spinDirection = i % 2 === 0 ? 'normal' : 'reverse';
  const opacity = tier === 0 ? 0.96 : tier < 3 ? 0.88 : 0.76;

  return {
    left,
    size,
    duration,
    delay,
    swayDuration,
    swayDelay,
    swayX,
    spinDuration,
    spinDirection,
    opacity,
  };
});

const OTHER_PARTICLES = Array.from({ length: 50 }, () => ({
  left: Math.random() * 100,
  duration: Math.random() * 5 + 5,
  delay: Math.random() * -10,
  size: Math.random() * 0.5 + 0.8,
  spinDuration: Math.random() * 2 + 2,
}));

const RAIN_DROPS = Array.from({ length: 80 }, () => ({
  left: Math.random() * 120 - 10,
  duration: Math.random() * 0.5 + 0.5,
  delay: Math.random() * -2,
}));

export default function SeasonEffects() {
  const location = useLocation();
  const [activeSeason, setActiveSeason] = useState(() => getCachedSeason());

  useEffect(() => {
    let isMounted = true;

    const loadGlobalSeason = async () => {
      try {
        const result = await settingsAPI.getPublicSeason();
        if (!isMounted) return;
        setActiveSeason(result.season);
        syncSeasonCache(result.season, { dispatch: false });
      } catch (err) {
        // Fallback to cached localStorage state if backend is unreachable
        console.warn('Failed to fetch global season setting:', err);
      }
    };

    loadGlobalSeason();

    const handleSeasonChange = (event) => {
      if (event?.detail && 'season' in event.detail) {
        setActiveSeason(normalizeSeason(event.detail.season));
      } else {
        setActiveSeason(getCachedSeason());
      }
    };

    const handleStorageChange = (event) => {
      if (!event.key || event.key === SEASON_STORAGE_KEY) {
        setActiveSeason(getCachedSeason());
      }
    };

    window.addEventListener('season-change', handleSeasonChange);
    // Support regular storage event if changed from other tabs
    window.addEventListener('storage', handleStorageChange);

    return () => {
      isMounted = false;
      window.removeEventListener('season-change', handleSeasonChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Dashboard hamda admin sahifalarida fasl effektini ko'rsatmaslik
  if (location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/admin')) {
    return null;
  }

  if (!activeSeason || activeSeason === 'yoz') return null;

  const isWinter = activeSeason === 'qish';
  const isAutumn = activeSeason === 'kuz';

  return (
    <div className="season-effects-container pointer-events-none" aria-hidden="true">
      {/* Detailed crystal snowflakes for Winter */}
      {isWinter && (
        <>
          <CrystalSnowflakeDefs />
          {SNOW_PARTICLES.map((p, i) => (
            <div
              key={`snow-${i}`}
              className="particle particle-qish"
              style={{
                left: `${p.left}%`,
                animationDuration: `${p.duration}s`,
                animationDelay: `${p.delay}s`,
              }}
            >
              <div
                className="snowflake-sway"
                style={{
                  '--sway-x': `${p.swayX}px`,
                  animationDuration: `${p.swayDuration}s`,
                  animationDelay: `${p.swayDelay}s`,
                }}
              >
                <div
                  className="snowflake-crystal"
                  style={{
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    opacity: p.opacity,
                    animationDuration: `${p.spinDuration}s`,
                    animationDirection: p.spinDirection,
                  }}
                >
                  <svg
                    viewBox="-100 -100 200 200"
                    width="100%"
                    height="100%"
                    className="snowflake-svg"
                  >
                    <use href="#urspi-crystal-snowflake" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </>
      )}

      {/* Existing particles for Spring (petals) and Autumn (leaves) */}
      {!isWinter &&
        OTHER_PARTICLES.map((p, i) => (
          <div
            key={`p-${i}`}
            className={`particle particle-${activeSeason}`}
            style={{
              left: `${p.left}%`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          >
            <div
              className="particle-shape"
              style={{
                transform: `scale(${p.size})`,
                animationDuration: `${p.spinDuration}s`,
              }}
            />
          </div>
        ))}

      {/* Rain drops for Autumn */}
      {isAutumn &&
        RAIN_DROPS.map((r, i) => (
          <div
            key={`r-${i}`}
            className="rain-particle"
            style={{
              left: `${r.left}%`,
              animationDuration: `${r.duration}s`,
              animationDelay: `${r.delay}s`,
            }}
          />
        ))}
    </div>
  );
}
