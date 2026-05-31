import { ArtistCard } from '../components/ArtistCard';
import { Section } from '../components/Section';
import { StateView } from '../components/StateView';
import { TrackCard } from '../components/TrackCard';
import { useAuth } from '../contexts/AuthContext';
import { useTopArtists } from '../hooks/useTopArtists';
import { useTopTracks } from '../hooks/useTopTracks';

export function DashboardPage() {
  const { logout } = useAuth();
  const artistsState = useTopArtists({ timeRange: 'medium_term', limit: 20 });
  const tracksState = useTopTracks({ timeRange: 'medium_term', limit: 20 });

  return (
    <main className="dashboard">
      <header className="dashboard__header">
        <div>
          <h1 className="dashboard__title">Your listening, last 6 months</h1>
          <p className="dashboard__subtitle">
            Pulled live from Spotify. Recommendations coming next.
          </p>
        </div>
        <button className="button button--ghost" onClick={logout}>
          Log out
        </button>
      </header>

      <Section title="Top artists">
        <StateView state={artistsState}>
          {(data) =>
            data.items.map((artist, idx) => (
              <ArtistCard key={artist.id} artist={artist} rank={idx + 1} />
            ))
          }
        </StateView>
      </Section>

      <Section title="Top tracks">
        <StateView state={tracksState}>
          {(data) =>
            data.items.map((track, idx) => (
              <TrackCard key={track.id} track={track} rank={idx + 1} />
            ))
          }
        </StateView>
      </Section>
    </main>
  );
}
