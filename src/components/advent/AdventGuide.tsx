import type { ReactNode } from 'react';
import { ADVENT_DAYS, ON_TIME_BONUS } from '../../domain/advent';
import { LEVEL_POINTS } from '../../data/types';
import { graphic } from '../../data/adventImages';
import { Sheet, useSheetClose } from '../Sheet';
import { IconChevron, IconClose, IconInfo } from '../icons';

/** Högsta möjliga poäng: svåraste nivån plus stjärnan på varje lucka. */
const MAX_POINTS = ADVENT_DAYS * (LEVEL_POINTS.S + ON_TIME_BONUS);

interface GuideProps {
  /** Ledare (coach) får avsnittet "För dig som ledare" tidigt i guiden. */
  leader: boolean;
  /** Antal spelare i laget och hur många som tänder ett ljus, om laget är känt. */
  teamSize?: number;
  threshold?: number;
  onClose: () => void;
}

/** Guiden "Så funkar julkalendern" i ett blad: för spelare, föräldrar och ledare. */
export function AdventGuideSheet(props: GuideProps) {
  return (
    <Sheet onClose={props.onClose} label="Så funkar julkalendern">
      <GuideBody {...props} />
    </Sheet>
  );
}

function GuideBody({ leader, teamSize, threshold }: GuideProps) {
  const close = useSheetClose();
  const mascot = graphic('mascot-cheer');
  const knownTeam = teamSize !== undefined && threshold !== undefined && teamSize > 0;

  return (
    <div className="advent-guide">
      <div className="sheet__head">
        <div className="grow">
          <div className="sheet__eyebrow">Julkalendern</div>
          <div className="sheet__title">Så funkar det</div>
        </div>
        <button className="btn btn--ghost btn--sm" onClick={() => close()} aria-label="Stäng">
          <IconClose width={18} height={18} />
        </button>
      </div>

      <div className="advent-guide__summary">
        {mascot && <img className="advent-guide__art" src={mascot} alt="" aria-hidden width={262} height={320} />}
        <div className="stack" style={{ gap: 'var(--space-2)' }}>
          <strong>Kort sagt</strong>
          <ul>
            <li>En ny fotbollsutmaning varje dag 1–24 december.</li>
            <li>Klara den på Lätt, Medel eller Svår och samla poäng. Samma dag ger en extra stjärna.</li>
            <li>
              Lagets mål: tänd alla {ADVENT_DAYS} ljus i julgranen så att <strong>stjärnan i toppen</strong> lyser.
            </li>
          </ul>
        </div>
      </div>

      {leader && <LeaderSection knownTeam={knownTeam} teamSize={teamSize} threshold={threshold} />}

      <Section title="Så gör du varje dag">
        <ol>
          <li>
            Gå till fliken <strong>Jul</strong> och tryck på dagens lucka. Den lyser och glittrar så att den är lätt att
            hitta.
          </li>
          <li>
            Läs utmaningen och stegen under <em>Så gör du</em>. Varje lucka har tre nivåer: Lätt, Medel och Svår.
          </li>
          <li>
            Gör övningen. Det mesta går att göra inomhus med en mjuk boll, några ute i snön och några handlar om att
            vara en bra lagkompis. Börja gärna på Lätt och försök sedan klättra.
          </li>
          <li>
            Välj den nivå du klarade och tryck <strong>Klarat!</strong> Då får luckan en stämpel och dina poäng
            räknas.
          </li>
        </ol>
        <p>
          Klarade du en svårare nivå senare? Öppna luckan igen och tryck <strong>Byt nivå</strong>. Stjärnan för samma
          dag finns kvar. Blev det fel kan du trycka <strong>Ångra</strong>.
        </p>
        <p className="advent-guide__note">
          Appen litar på dig. Det finns ingen domare, så välj den nivå du verkligen klarade. Det är så alla får en
          rättvis topplista.
        </p>
      </Section>

      <Section title="Så samlar du poäng">
        <div className="advent-guide__points" role="table" aria-label="Poäng per lucka">
          <div role="row">
            <span role="cell">Lätt</span>
            <strong role="cell">{LEVEL_POINTS.L} p</strong>
          </div>
          <div role="row">
            <span role="cell">Medel</span>
            <strong role="cell">{LEVEL_POINTS.M} p</strong>
          </div>
          <div role="row">
            <span role="cell">Svår</span>
            <strong role="cell">{LEVEL_POINTS.S} p</strong>
          </div>
          <div role="row" className="advent-guide__points-bonus">
            <span role="cell">Klarad samma dag som luckan öppnas</span>
            <strong role="cell">+{ON_TIME_BONUS} p</strong>
          </div>
        </div>
        <ul>
          <li>Du kan bara klara varje lucka en gång, men du kan byta nivå efteråt.</li>
          <li>
            Missade du en dag? Luckan går att klara i efterhand och ger nivåpoängen, men inte stjärnan.
          </li>
          <li>
            Mest du kan få är {MAX_POINTS} poäng: Svår på alla {ADVENT_DAYS} luckor, varje dag i tid.
          </li>
          <li>Texterna är anpassade efter din ålder, men poängen är samma för alla.</li>
        </ul>
      </Section>

      <Section title="Slutmålet: lagets julgran">
        <p>
          Under <strong>Lagets julgran</strong> har granen ett ljus för varje lucka. Ett ljus tänds när minst hälften
          av lagets spelare har klarat luckan, oavsett nivå.
          {knownTeam && (
            <>
              {' '}
              I ert lag behövs <strong>{threshold} av {teamSize}</strong> spelare.
            </>
          )}
        </p>
        <p>
          När alla {ADVENT_DAYS} ljus lyser tänds stjärnan i toppen. Det är lagets gemensamma mål, och det klarar ni
          bara tillsammans. Varje lucka du gör hjälper laget, även en Lätt.
        </p>
        <p>
          Under granen ser ni vilka som redan klarat <em>dagens lucka</em> och lagets egen topplista för julkalendern.
        </p>
      </Section>

      <Section title="Topplistorna">
        <ul>
          <li>
            <strong>Lagets topplista</strong> rankar spelarna efter poäng. Vid lika poäng går den med flest klarade
            luckor före.
          </li>
          <li>
            <strong>Ledartoppen</strong> är ledarnas egen topplista för hela föreningen. Ledarna gör samma luckor,
            men deras luckor räknas inte i lagens granar eller topplistor.
          </li>
        </ul>
      </Section>

      <Section title="Viktiga datum">
        <dl className="advent-guide__dates">
          <dt>1 december</dt>
          <dd>Första luckan öppnas. Därefter en ny lucka varje dag.</dd>
          <dt>24 december</dt>
          <dd>Sista luckan, på julafton.</dd>
          <dt>6 januari</dt>
          <dd>Sista dagen att klara missade luckor (trettondedag jul).</dd>
          <dt>7 januari</dt>
          <dd>Kalendern stängs. Allt finns kvar att titta på, men inget kan ändras.</dd>
        </dl>
        <p>Låsta luckor visar bara en nedräkning. Ingen tjuvkikning!</p>
      </Section>

      {!leader && (
        <p className="advent-guide__foot">
          Är du ledare? Logga in som ledare så visas en egen del om hur ni kör julkalendern i laget.
        </p>
      )}
    </div>
  );
}

function LeaderSection({
  knownTeam,
  teamSize,
  threshold,
}: {
  knownTeam: boolean;
  teamSize?: number;
  threshold?: number;
}) {
  return (
    <section className="advent-guide__section advent-guide__section--leader" aria-labelledby="guide-leader">
      <h3 id="guide-leader" className="advent-guide__title">
        För dig som ledare
      </h3>
      <p>
        Julkalendern håller igång laget under uppehållet. Spelarna gör övningarna hemma, och ert jobb är att få igång
        dem, peppa och hålla koll på granen.
      </p>

      <h4 className="advent-guide__subtitle">Före 1 december</h4>
      <ul>
        <li>
          Skicka ut <strong>lag-koden</strong> till spelare och föräldrar. Den står under <em>Coach → Alla lag</em>.
          Man loggar in med koden och väljer sitt namn, inga lösenord.
        </li>
        <li>
          Den som inte hittar sitt namn trycker <em>Hittar du inte ditt namn?</em> och lägger till sig själv.
        </li>
        <li>
          Kolla <em>Coach → Julkalendern → Åldersindelning</em>. Där ser du vilken ålderstext varje spelare får och kan
          ändra den. Spelare som lagt till sig själva är märkta <em>(tillagd själv)</em> och behöver läggas in i
          föreningens register.
        </li>
        <li>Visa kalendern på en träning: hur man öppnar en lucka, väljer nivå och trycker Klarat!</li>
      </ul>

      <h4 className="advent-guide__subtitle">Under december</h4>
      <ul>
        <li>
          Påminn gärna om dagens lucka i lagets chatt. Stjärnan för samma dag gör att det lönar sig att vara med
          varje dag.
        </li>
        <li>
          Titta under <strong>Lagets julgran</strong>: där ser du hur många ljus som är tända och vilka som klarat
          dagens lucka.
          {knownTeam && (
            <>
              {' '}
              I ert lag tänds ett ljus när {threshold} av {teamSize} spelare klarat luckan.
            </>
          )}
        </li>
        <li>Lyft laget mer än topplistan. Granen är det gemensamma målet, och alla nivåer räknas lika där.</li>
        <li>
          Prata om ärlighet: man väljer den nivå man faktiskt klarade. Appen kontrollerar inte, den litar på spelarna.
        </li>
        <li>
          Gör luckorna själv och var en förebild. Du tävlar i <strong>Ledartoppen</strong> mot föreningens andra
          ledare, och dina luckor räknas inte i lagets gran.
        </li>
      </ul>

      <h4 className="advent-guide__subtitle">Öppna alla luckor</h4>
      <p>
        Under <em>Coach → Julkalendern</em> finns brytaren <strong>Öppna alla</strong> för varje lag. Använd den om ni
        vill provköra, om laget ska komma ikapp efter ett uppehåll, eller om ni vill köra luckor tillsammans på en
        träning. Slår du av den igen gäller en lucka om dagen. Det spelarna redan klarat ligger kvar. Luckor som görs
        före sitt datum ger ingen stjärna.
      </p>

      <h4 className="advent-guide__subtitle">Laglistan</h4>
      <p>
        Granen räknar med alla i laglistan, även dem som aldrig börjat. Under <em>Coach → Julkalendern</em> finns{' '}
        <strong>Laglistan</strong> för varje lag: där tar du bort spelare som gjort färre än två luckor. Julgranen räknas
        då om direkt, även för luckor som redan varit, så ljus som nu når den nya gränsen tänds. Inget raderas. Den som
        vill vara med igen trycker på <em>Hittar du inte ditt namn?</em> vid inloggningen och lägger till sig, och det
        hen redan klarat finns kvar.
      </p>

      <h4 className="advent-guide__subtitle">Efter jul</h4>
      <ul>
        <li>Missade luckor går att klara till och med 6 januari. Ett bra tillfälle att få granen att lysa fullt.</li>
        <li>
          Fira på första träningen efter uppehållet: visa granen, nämn dem som var med varje dag och dem som klättrade
          i nivå, inte bara de med flest poäng.
        </li>
      </ul>
    </section>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = `guide-${title.toLowerCase().replace(/[^a-zåäö]+/g, '-')}`;
  return (
    <section className="advent-guide__section" aria-labelledby={id}>
      <h3 id={id} className="advent-guide__title">
        {title}
      </h3>
      {children}
    </section>
  );
}

/** Knappen som öppnar guiden "Så funkar julkalendern". */
export function GuideButton({ leader, onOpen }: { leader: boolean; onOpen: () => void }) {
  return (
    <button className="guide-btn" onClick={onOpen}>
      <IconInfo width={20} height={20} aria-hidden />
      <span className="grow">
        <span className="guide-btn__title">Så funkar julkalendern</span>
        <span className="guide-btn__sub">
          {leader ? 'Poäng, julgranen och hur du kör den i laget' : 'Poäng, stjärnor och lagets julgran'}
        </span>
      </span>
      <IconChevron width={18} height={18} aria-hidden />
    </button>
  );
}
