import FeatureCard from './FeatureCard.jsx'
import './FeatureSection.css'

const features = [
  {
    icon: 'users',
    number: '01',
    title: 'Collaborate in real time',
    description:
      'Share one workspace with your team. See edits, cursors, and ideas come together as they happen.',
    tags: ['Live cursors', 'Shared workspace'],
  },
  {
    icon: 'terminal',
    number: '02',
    title: 'Run code as a team',
    description:
      'Execute code right beside the editor. Iterate together without switching tools or losing context.',
    tags: ['Instant output', 'Less context switching'],
  },
  {
    icon: 'sparkles',
    number: '03',
    title: 'Debug with AI',
    description:
      'Get a useful second opinion. Ask for explanations, spot likely bugs, and explore fixes with AI.',
    tags: ['Gemini-powered', 'Context-aware help'],
  },
]

function FeatureSection() {
  return (
    <section className="features-section" id="features">
      <div className="page-width">
        <div className="features-heading">
          <div>
            <span className="section-kicker">Built for flow</span>
            <h2 className="section-heading">Your whole dev loop, in one room.</h2>
          </div>
          <p className="section-description">
            Less bouncing between tools. More momentum from the first line to the
            final fix.
          </p>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <FeatureCard key={feature.number} {...feature} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeatureSection
