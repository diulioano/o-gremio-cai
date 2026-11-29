import { useMemo, useRef } from 'preact/hooks';
import { simulate } from '../domain/simulate';
import { TEAMS, type TeamSlug } from '../shared/teams';
import { HomePage } from './components/home/HomePage';
import { GoalBanner } from './components/team/GoalBanner';
import { GoalStinger } from './components/team/GoalStinger';
import { TeamPage } from './components/team/TeamPage';
import { useLiveGoals } from './hooks/useLiveGoals';
import { useMatchData } from './hooks/useMatchData';
import { useViewport } from './hooks/useViewport';
import ty from './styles/type.module.css';

export function App({ slug }: { slug: TeamSlug | null }) {
  const team = slug ? TEAMS[slug] : null;
  const beforeDataUpdateRef = useRef<(() => void) | null>(null);
  const data = useMatchData(team, () => beforeDataUpdateRef.current?.());
  const { raw, P } = data;
  const real = useMemo(() => (P ? simulate(P, {}) : null), [P]);
  const liveGoals = useLiveGoals(raw, P?.gid ?? null, real);
  const viewport = useViewport();

  return (
    <div data-theme="dark" data-font="archivo" class={ty.page} style={{ '--accent': team?.accent }}>
      {slug ? (
        <TeamPage
          slug={slug}
          data={data}
          real={real}
          liveGoals={liveGoals}
          viewport={viewport}
          beforeDataUpdateRef={beforeDataUpdateRef}
        />
      ) : (
        <>
          <HomePage data={data} real={real} viewport={viewport} />
          <GoalBanner
            events={liveGoals.goalEvents}
            pin={null}
            mobile={viewport.mobile}
            onDismiss={liveGoals.dismissEvent}
          />
        </>
      )}
      <GoalStinger event={liveGoals.stinger} mobile={viewport.mobile} />
    </div>
  );
}
