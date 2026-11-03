import Link from './Link';
import Tagline from './Tagline';
import Marquee from './motion/Marquee';
import { CONTACT } from '@/lib/data';
import Icon from '@/components/Icon';

export default function FinalCta() {
  return (
    <section className="env-red fin-wrap" aria-labelledby="h-fin">
      <Marquee className="huge fin-mq" items={["Let's make your move", "Let's make your move"]} speed={30} sep="spark" />
      <div className="wrap fin">
        <div>
          <p className="mono" style={{ marginBottom: 22 }}>
            Your move
          </p>
          <h2 id="h-fin" className="d1">
            {'Bring us '}
            <em>the problem.</em>
          </h2>
          <div className="lines">
            <a href={'mailto:' + CONTACT.email} data-cursor="Email">
              {CONTACT.email}
            </a>
            <a href={'tel:' + CONTACT.tel} data-cursor="Call">
              {CONTACT.phone}
            </a>
          </div>
        </div>
        <div className="fin-foot">
          <Link to="/contact" className="btn">
            {'Write a brief in 30 seconds '}
            <span className="arr"><Icon name="ne" /></span>
          </Link>
          <Tagline />
        </div>
      </div>
    </section>
  );
}
