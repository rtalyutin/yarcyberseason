import { SectionLinks } from './PublicLibrary.jsx';
import { Players, Player } from './Players.jsx';
import Rankings from './Rankings.jsx';
import { Achievements, AwardDetail } from './Achievements.jsx';

export default function CommunitySection({ section: { path, id } }) {
  return (
    <main className="season-page">
      <SectionLinks path={path} />
      {path === '/players' && (id ? <Player id={id} /> : <Players />)}
      {path === '/rankings' && <Rankings />}
      {path === '/achievements' && (id ? <AwardDetail id={id} /> : <Achievements />)}
    </main>
  );
}
