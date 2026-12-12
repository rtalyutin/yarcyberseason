import { useEffect } from 'react';
import { Broadcast, ChartLineUp, EnvelopeSimple, Headphones, Microphone, Plus, TelegramLogo, Waveform } from '@phosphor-icons/react';
import { projectContent } from '../data/project-content.js';
import { casterSchoolCover } from '../lib/caster-school.js';
import { InternalLink } from './CommunityLinks.jsx';
import { CasterPractice } from './CasterPractice.jsx';
import './caster-school.css';

const lessons = [
  {
    title: 'Голос и подача',
    icon: Waveform,
    text: 'Дважды произнеси «До конца раунда десять секунд». Сначала спокойно, затем с нарастающим напряжением. Сделай паузу перед словом «десять» и послушай, как меняется смысл.',
  },
  {
    title: 'Разбор игры',
    icon: ChartLineUp,
    text: 'Команда выиграла драку и пошла на Рошана. Объясни, почему именно сейчас. Сколько соперников ещё не возродились? Что даст команде Аегис?',
  },
  {
    title: 'Работа в паре',
    icon: Headphones,
    text: 'Опиши решающий момент и передай слово аналитику. Спроси, почему команда сменила точку атаки. Дай напарнику время ответить и подхвати его мысль.',
  },
  {
    title: 'Правила эфира',
    icon: Broadcast,
    text: 'Перед стартом проверь звук, закрой личные чаты и согласуй задержку трансляции с организатором. В эфире разбирай решения игроков, избегай переходов на личности и отделяй свои догадки от фактов.',
  },
];

const greeting = 'Здравствуйте! Хочу узнать о Школе кастеров ЯрКиберСезона. Подскажите, как присоединиться?';
const telegram = new URL(projectContent.contactTelegramUrl);
telegram.searchParams.set('text', greeting);
const email = `mailto:${projectContent.contactEmail}?subject=${encodeURIComponent('Школа кастеров')}&body=${encodeURIComponent(greeting)}`;

function SchoolProgram() {
  return <section className="caster-program" id="program" aria-labelledby="caster-program-title">
    <img className="caster-duo" src="/assets/caster-school/duo.webp" alt="Два комментатора в гарнитурах ведут матч в паре" width="1536" height="1024" loading="lazy" />
    <div>
      <h2 id="caster-program-title">Программа школы</h2>
      {lessons.map(({ title, icon: Icon, text }, index) =>
        <details key={title} className="caster-lesson" name="caster-lesson" open={index === 0}>
          <summary>
            <Icon aria-hidden="true" size={28} />
            {title}
            <Plus className="caster-toggle" size={22} aria-hidden="true" />
          </summary>
          <p>{text}</p>
        </details>)}
    </div>
  </section>;
}

export default function CasterSchoolPage() {
  // The shared router may have tried to find the fragment before this lazy page mounted.
  useEffect(() => {
    const { hash } = window.location;
    if (!['#join', '#practice', '#program'].includes(hash)) return;
    const frame = requestAnimationFrame(() => {
      if (window.location.hash === hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return <main className="caster-school">
    <section className="caster-hero" aria-labelledby="caster-title">
      <img className="caster-cover" src={casterSchoolCover} alt="" width="1942" height="809" fetchPriority="high" />
      <div className="caster-intro">
        <p className="caster-kicker"><Waveform weight="bold" size={28} aria-hidden="true" />Проект ЯрКиберСезона</p>
        <h1 id="caster-title">Школа <span>кастеров</span></h1>
        <p className="caster-lead">Научись комментировать матчи CS2 и Dota 2, объяснять решения команд и вести эфир в паре.</p>
        <div className="caster-actions">
          <a className="caster-button" href="#join">Хочу в школу</a>
          <a className="caster-button caster-secondary" href="#practice"><Microphone size={22} aria-hidden="true" />Пробный каст</a>
        </div>
      </div>
    </section>
    <SchoolProgram />
    <CasterPractice />
    <section id="join" className="caster-join" aria-labelledby="caster-join-title">
      <div>
        <h2 id="caster-join-title">Как попасть в школу?</h2>
        <p>Напиши организатору ЯрКиберСезона. Расскажи, какую игру хочешь комментировать и есть ли у тебя опыт трансляций.</p>
      </div>
      <div className="caster-contacts">
        <a className="caster-button" href={telegram.href} target="_blank" rel="noopener noreferrer">
          <TelegramLogo size={23} aria-hidden="true" weight="fill" />Написать в Telegram
        </a>
        <a className="caster-email" href={email}><EnvelopeSimple size={21} aria-hidden="true" />{projectContent.contactEmail}</a>
      </div>
    </section>
    <InternalLink className="caster-broadcasts" href="/broadcasts"><Broadcast size={24} aria-hidden="true" />Трансляции ЯрКиберСезона</InternalLink>
  </main>;
}
