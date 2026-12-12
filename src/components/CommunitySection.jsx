import HallOfFame from './HallOfFame.jsx';
import { Stories, StoryDetail } from './Stories.jsx';
import { SectionLinks } from './PublicLibrary.jsx';
import { Players, Player } from './Players.jsx';
import Rankings from './Rankings.jsx';
import { Achievements, AwardDetail } from './Achievements.jsx';

export default function CommunitySection({ section: { path, id } }) {
  return (
    <main className="season-page">
      <SectionLinks path={path} />
      {path === '/hall-of-fame' && <HallOfFame />}
      {path === '/stories' && (id ? <StoryDetail id={id} /> : <Stories />)}
      {path === '/players' && (id ? <Player id={id} /> : <Players />)}
      {path === '/rankings' && <Rankings />}
      {path === '/achievements' && (id ? <AwardDetail id={id} /> : <Achievements />)}
    </main>
  );
}
