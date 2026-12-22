import { Link } from 'react-router-dom';
import Constellation from '../components/Constellation.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="fullscreen-state notfound">
      <Constellation />
      <p className="eyebrow">Error 404</p>
      <h1 className="grad-text">Lost in space</h1>
      <p className="page-sub">That page does not exist. Let us get you back to familiar orbit.</p>
      <Link to="/" className="btn btn-primary">
        Back to home
      </Link>
    </div>
  );
}
