import { useEffect, useState } from 'react'; import { api } from '../services/api'; import { Container, EmergencyNote } from '../components/ui'; import { TriageLevels } from '../components/Triage';
export default function About() {
  const [h, setH] = useState([]); useEffect(() => { api.meta().then(m => setH(m.helplines)).catch(() => {}); }, []);
  return (<Container className="max-w-[820px] py-14"><p className="text-sm font-medium text-brand">About &amp; support</p><h1 className="mt-2 text-5xl font-bold">Connecting people with care that lasts.</h1>
    <div className="mt-8 space-y-5 text-lg text-ink/85"><p>Beacon Care acts as a middle step between people seeking mental health support and the clinics that provide it. Clinics list their services, counselors and appointment slots. People describe what they need, and are referred to suitable clinics.</p>
      <p>Pakistan has very few psychiatrists for its population, and many people do not know where to turn. Helplines such as Rozan and Taskeen offer vital support in urgent moments, but ongoing treatment needs a clinic. Beacon Care exists to help people reach that longer-term care.</p>
      <p>Our screening follows the Columbia (C-SSRS) risk identification approach, so that people in the greatest need are prioritised and no one is left waiting.</p></div>
    <h2 id="triage" className="mt-14 scroll-mt-24 text-3xl font-bold">How triage works</h2><p className="mt-3 text-ink/85">When you submit a care request you answer six short questions from the Columbia (C-SSRS) risk identification protocol. The answers set a priority level, which controls how clinics are ordered for you. It is a screening, not a diagnosis, and your answers are never shown to clinics or on your dashboard.</p><div className="mt-5"><TriageLevels /></div>
    <h2 id="emergency" className="mt-14 scroll-mt-24 text-3xl font-bold">Emergency support</h2><div className="mt-4"><EmergencyNote helplines={h} /></div></Container>);
}
