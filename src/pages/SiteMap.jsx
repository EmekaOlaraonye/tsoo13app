import { Link } from 'react-router-dom';
import Reveal from '../components/ui/Reveal';
import SectionHead from '../components/ui/SectionHead';
import { Blob } from '../components/ui/Blobs';
import { Tomato } from '../components/ui/Tomato';
import { Arrow } from '../components/ui/Icons';
import { PAGES } from '../siteMapData';

/**
 * Everything on the site, on one page.
 *
 * The 404 already listed the nine pages, but you only ever reach the 404 by
 * getting something wrong. This is the same answer somewhere a reader can
 * choose to go, and it goes one level deeper: each page also lists the
 * sections inside it that have a real address, so you can land on the film
 * or the five stops rather than at the top of a long page.
 *
 * Both read from siteMapData, so the two cannot drift apart again.
 */
const SiteMap = () => (
  <section className="section section--top">
    <Blob color="soft-lime" size={400} top={-150} right="-11%" />
    <Blob color="red" size={15} bottom="22%" left="7%" />
    <Tomato color="var(--c-green-lt)" size={110} bottom="8%" right="5%" opacity={0.12} rotate={-10} outline />

    <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
      <SectionHead
        as="h1"
        eyebrow="Everything there is"
        dot="var(--c-lime)"
        color="var(--c-green-text)"
        variant="left"
        title={<>The whole <span className="t-red">site</span>.</>}
        lede="Nine pages, and the parts of each one you can go straight to."
      />

      <nav className="smap" aria-label="All pages">
        {PAGES.map((page) => (
          <Reveal key={page.to} className="smap__row" style={{ '--dot': page.dot }}>
            <Link to={page.to} className="smap__page">
              <i aria-hidden="true" />
              <span className="smap__label">{page.label}</span>
              <span className="smap__go" aria-hidden="true"><Arrow size={15} /></span>
            </Link>
            <p className="smap__desc">{page.desc}</p>
            {page.parts.length > 0 && (
              <ul className="smap__parts">
                {page.parts.map((part) => (
                  <li key={part.hash}>
                    <Link to={`${page.to}${part.hash}`} className="smap__part">
                      {part.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        ))}
      </nav>
    </div>
  </section>
);

export default SiteMap;
