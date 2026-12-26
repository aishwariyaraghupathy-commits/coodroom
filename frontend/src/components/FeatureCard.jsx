import Icon from './Icon.jsx'
import './FeatureCard.css'

function FeatureCard({ icon, number, title, description, tags }) {
  return (
    <article className="feature-card">
      <div className="feature-card-top">
        <span className="feature-icon">
          <Icon name={icon} size={21} />
        </span>
        <span className="feature-number">{number}</span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="feature-tags">
        {tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
    </article>
  )
}

export default FeatureCard
