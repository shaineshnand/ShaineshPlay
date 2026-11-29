import type { WhereToWatch as WatchInfo, WatchOffer } from '@/types/title';

const GROUPS = [
  ['Stream', 'stream'],
  ['Free', 'free'],
  ['Rent', 'rent'],
  ['Buy', 'buy'],
] as const;

function Offer({ offer, href }: { offer: WatchOffer; href: string | null }) {
  const body = (
    <>
      {offer.logo ? <img src={offer.logo} alt="" /> : <span className="offer-fallback" />}
      {offer.name}
    </>
  );
  if (!href) return <span className="offer">{body}</span>;
  return (
    <a className="offer" href={href} target="_blank" rel="noreferrer">
      {body}
    </a>
  );
}

export function WhereToWatch({ watch, imdbId }: { watch: WatchInfo; imdbId: string | null }) {
  const groups = GROUPS.map(([label, key]) => ({ label, offers: watch[key] })).filter((group) => group.offers.length > 0);

  return (
    <section className="watch-block">
      <div className="rail-head">
        <h2>Where to watch</h2>
        {imdbId ? (
          <a className="imdb-link" href={`https://www.imdb.com/title/${imdbId}/`} target="_blank" rel="noreferrer">
            IMDb
          </a>
        ) : null}
      </div>
      {groups.length > 0 ? (
        <div className="watch-groups">
          {groups.map((group) => (
            <div className="watch-group" key={group.label}>
              <h3>{group.label}</h3>
              <div className="offer-row">
                {group.offers.map((offer) => (
                  <Offer key={offer.id} offer={offer} href={watch.link} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="watch-empty">No legal streaming offer is listed for New Zealand.</p>
      )}
      <p className="watch-credit">Legal offers for New Zealand come from JustWatch. Play opens the official trailer.</p>
    </section>
  );
}
