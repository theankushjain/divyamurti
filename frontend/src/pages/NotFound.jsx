import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

export default function NotFound() {
  return (
    <div className="wrap phead" style={{ minHeight: "70vh" }} data-testid="not-found">
      <Helmet><title>Page not found | Divya Murti</title><meta name="robots" content="noindex" /></Helmet>
      <h1><span className="deva">क्षमा करें</span>This page has wandered off</h1>
      <p className="lede" style={{ margin: "1.4rem 0 2rem" }}>The murti or article you were looking for isn't here.</p>
      <Link to="/murtis" className="btn">Browse murtis <span className="ar">→</span></Link>
    </div>
  );
}
