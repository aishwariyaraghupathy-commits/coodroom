import Icon from './Icon.jsx'
import './StepCard.css'

function StepCard({ number, title, description, icon }) {
  return (
    <article className="step-card">
      <div className="step-card-heading">
        <span className="step-number">{number}</span>
        <span className="step-icon"><Icon name={icon} size={19} /></span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  )
}

export default StepCard
