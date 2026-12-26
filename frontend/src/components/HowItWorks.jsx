import StepCard from './StepCard.jsx'
import Icon from './Icon.jsx'
import './HowItWorks.css'

const steps = [
  {
    number: '01 / CREATE',
    icon: 'code',
    title: 'Open a room',
    description: 'Start a focused coding session in seconds. Your workspace is ready when you are.',
  },
  {
    number: '02 / INVITE',
    icon: 'users',
    title: 'Bring your people',
    description: 'Share the room with a teammate and see their changes appear as they work.',
  },
  {
    number: '03 / BUILD',
    icon: 'play',
    title: 'Make it work',
    description: 'Run your code, talk through the tricky bits, and ask AI for a hand when you need it.',
  },
]

function HowItWorks() {
  return (
    <section className="how-section" id="how-it-works">
      <div className="page-width how-layout">
        <div className="how-intro">
          <span className="section-kicker">Simple by design</span>
          <h2 className="section-heading">From blank room to working code.</h2>
          <p className="section-description">
            A calm, shared space to think clearly and move from idea to working
            code—together.
          </p>
          <a className="how-link" href="#top">
            Back to the top
            <Icon name="arrowUpRight" size={16} />
          </a>
        </div>
        <div className="steps-grid">
          {steps.map((step) => (
            <StepCard key={step.number} {...step} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
