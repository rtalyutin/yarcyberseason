import { ArrowUpRight, ArrowRight } from '@phosphor-icons/react';
import { TechiesEgg } from './TechiesEgg.jsx';
import { InternalLink } from './CommunityLinks.jsx';
import { infoHref } from './SeasonHome.jsx';
import { getMatchBroadcastLinks } from '../lib/broadcast-links.js';
import { PreparationLink } from './PreparationLink.jsx';
import './ceramic.css';

export function CeramicCover({ season }) {
  const live = season.liveGames[0],
    lead = live?.t || season.intro;
  const game = live?.match;
  return (
    <section className="ceramic-cover" aria-labelledby="home-title">
      <p className="ceramic-city">ЯрКиберСезон · Ярославль</p>
      <h1 id="home-title">
        <span>Твой город.</span> <span>Твоя лига.</span>
      </h1>
      <div className="ceramic-turn">
        <div className="ceramic-separator" aria-hidden="true" />
        {lead ? (
          <>
            <p className="ceramic-status">{live ? 'Прямой эфир' : lead.statusLabel}</p>
            <h2>
              {game
                ? [game.team1 || 'Участник уточняется', game.team2 || 'Участник уточняется'].join(' — ')
                : lead.title}
            </h2>
            <p>{game ? lead.title : lead.dates?.display || 'Даты уточняются'}</p>
          </>
        ) : (
          <>
            <p className="ceramic-status">{season.offSeason ? 'Межсезонье' : 'Итоги турниров'}</p>
            <h2>{season.final?.title || 'Календарь лиги'}</h2>
          </>
        )}
        <div className="ceramic-actions">
          {live ? (
            <>
              {getMatchBroadcastLinks(game).map((l) => (
                <a
                  key={l.platform}
                  href={l.href}
                  rel="noreferrer noopener"
                  target="_blank"
                  className="ceramic-cta"
                >
                  Смотреть · {l.label}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              ))}
              <InternalLink href={'/tournaments/' + lead.slug + '/matches/' + game.id}>К матчу</InternalLink>
            </>
          ) : (
            <>
              <InternalLink className="ceramic-cta" href={lead ? infoHref(lead) : '/tournaments'}>
                {lead
                  ? lead.status === 'registration_open'
                    ? 'Как участвовать'
                    : 'О турнире'
                  : 'Выбрать турнир'}{' '}
                <ArrowRight aria-hidden="true" />
              </InternalLink>
              <PreparationLink source="/">Подготовка к турнирам</PreparationLink>
            </>
          )}
        </div>
      </div>
      <div className="ceramic-art">
        <picture>
          <source
            media="(max-width: 700px)"
            width="1122"
            height="1402"
            srcSet="/assets/ceramic/portrait-480.webp 480w, /assets/ceramic/portrait-760.webp 760w, /assets/ceramic/portrait-1122.webp 1122w"
            sizes="(max-width: 520px) 94vw, 480px"
          />
          <img
            src="/assets/ceramic/ursa-1120.webp"
            srcSet="/assets/ceramic/ursa-720.webp 720w, /assets/ceramic/ursa-1120.webp 1120w, /assets/ceramic/ursa-1402.webp 1402w"
            width="1402"
            height="1122"
            sizes="(max-width: 1640px) 51vw, 820px"
            alt="Урса над Волгой на ярославской Стрелке. Панно с ротондой и золотыми куполами."
            fetchPriority="high"
          />
        </picture>
        <TechiesEgg />
      </div>
    </section>
  );
}
