/*
  The training guide (/train/guide): how Forkbell picks and builds plans, in plain words, with the research
  behind each point. The personal notes at the top come from the profile.
*/
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { Icon } from '../components/ui';
import { ForYou } from '../components/plans/ForYou';
import { SOURCES, type SourceId } from '../lib/advice';
import '../styles/workout.css';
import '../styles/plans.css';

const TOPICS: { id: string; title: string; body: string[]; src: SourceId[] }[] = [
  {
    id: 'split',
    title: 'Full body or split?',
    body: [
      'Both work. A 2024 review of 14 studies found that split plans (a few body parts each day) and full-body plans build the same muscle and strength when the total sets in a week are the same.',
      'Full body fits 2 or 3 days a week, because each muscle still gets worked more than once. Splits fit 4 to 6 days, when there are enough days to come back to each part.',
    ],
    src: ['split'],
  },
  {
    id: 'often',
    title: 'How often',
    body: [
      'WHO advises strength training for all the major muscles on at least 2 days a week, alongside 150 to 300 minutes of moderate activity like brisk walking.',
      'For building muscle, working each muscle about twice a week tends to beat once a week. That is why the six-day split runs each session twice.',
    ],
    src: ['who', 'freq'],
  },
  {
    id: 'much',
    title: 'How much',
    body: [
      'More hard sets a week build more muscle, with the gains tapering off as the sets pile up. About 10 or more sets per muscle a week is a good target, and every plan page shows its count for each body part.',
      'Heavy weights and moderate ones both build muscle when a set ends a rep or two short of failure. Heavy sets build the most strength.',
    ],
    src: ['volume', 'load'],
  },
  {
    id: 'age',
    title: 'By age',
    body: [
      'Under 18: lifting is safe and useful with good coaching. The advice is 2 or 3 sessions a week on days that aren’t back to back, building up from there. Forkbell doesn’t plan a calorie cut under 18.',
      'From about 50: start with sets of 10 to 15 controlled reps, then work up to heavier sets of 6 to 12. Muscle and strength still grow at any age.',
      'From 65: WHO advises activity that mixes balance and strength on 3 or more days a week, to help prevent falls.',
    ],
    src: ['youth', 'youth2', 'older', 'who'],
  },
  {
    id: 'cut',
    title: 'Losing fat',
    body: [
      'Keep lifting, and keep it heavy. Trials find that strength training plus eating a little less loses the most fat while keeping muscle; eating less alone loses muscle too.',
      'Go slowly: about 0.5 to 1% of your weight a week. Get enough protein, about 1.6 g per kg a day. For more fat loss, add activity: 150 to 250 minutes a week helps, and more than 250 helps more.',
    ],
    src: ['cut', 'rate', 'protein', 'activity'],
  },
  {
    id: 'bmi',
    title: 'Weight and BMI',
    body: [
      'BMI is your weight divided by your height squared. It is a rough guide: it can’t tell muscle from fat, so it reads high for muscular people.',
      'The usual healthy range is 18.5 to 24.9. NICE advises lower cut-offs (23 for overweight, 27.5 for obesity) for people of South Asian, Chinese, other Asian, Middle Eastern, Black African or African-Caribbean family background, who tend to carry more fat around the middle. You can switch these on in Settings.',
      'Under 18.5, Forkbell won’t plan a calorie cut. Over the healthy range, it favours machines and dumbbells, which let you start light, and suggests easy-on-the-joints cardio.',
    ],
    src: ['bmi'],
  },
];

export function Guide() {
  const { hash } = useLocation();
  // links from other pages land on a topic, such as #gd-bmi
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }); }, [hash]);
  return (
    <div className="page page--narrow gd">
      <header className="page-head">
        <div>
          <Link to="/train/plans" className="wk-crumb"><Icon name="left" size="sm" />Plans</Link>
          <h1>How Forkbell picks your plan</h1>
          <p>Each suggestion follows published guidelines and research reviews. The links go to each one.</p>
        </div>
      </header>

      <ForYou guideLink={false} />

      {TOPICS.map((t) => (
        <section key={t.id} className="card gd-topic" aria-labelledby={`gd-${t.id}`}>
          <h2 id={`gd-${t.id}`}>{t.title}</h2>
          {t.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          <ul className="gd-src" aria-label="Sources">
            {t.src.map((id) => (
              <li key={id}>
                <a href={SOURCES[id].url} target="_blank" rel="noreferrer">{SOURCES[id].label}<Icon name="external-link" size="sm" /></a>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="small muted gd-foot">
        This is general guidance, not medical advice. If you have a health condition or an injury, or you’re pregnant, check with a doctor before starting.
      </p>
    </div>
  );
}
