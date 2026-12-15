import { Link } from 'react-router-dom'

export default function NotFound() {
  return <div className="glass p-10 text-center">
    <p className="eyebrow">error 404</p>
    <h1 className="mt-2 headline mt-2 !text-4xl">Page not found</h1>
    <p className="mt-2 text-sm text-slate-400">The page you are looking for does not exist or has moved.</p>
    <Link to="/" className="mt-6 btn-primary inline-block">Back to dashboard</Link>
  </div>
}
