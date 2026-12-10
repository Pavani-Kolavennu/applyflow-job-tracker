import { Link } from 'react-router-dom'

export default function AuthLayout({ eyebrow, title, description, children, footer }) {
  return (
    <main className="auth-page">
      <Link to="/" className="brand auth-brand" aria-label="ApplyFlow home">
        <span className="brand-mark">A</span>
        <span>applyflow</span>
      </Link>
      <section className="auth-card">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="auth-description">{description}</p>
        {children}
        <p className="auth-footer">{footer}</p>
      </section>
      <p className="auth-caption">A calmer way to navigate your job search.</p>
    </main>
  )
}
