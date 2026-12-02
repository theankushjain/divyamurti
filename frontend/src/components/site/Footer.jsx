import { Link } from "react-router-dom";
import { Logo } from "./Icons";

export const Footer = () => (
  <footer>
    <div className="wrap">
      <div className="cols">
        <div>
          <Link to="/" className="logo"><Logo light /><div><b>Divya Murti</b><span>दिव्य मूर्ति</span></div></Link>
          <p style={{ marginTop: "1.2rem", fontSize: ".92rem", maxWidth: "34ch", color: "#CDBBA3" }}>Hand-carved Makrana marble god idols for homes and temples.</p>
        </div>
        <div><h4>Murtis</h4><ul>
          {["Ganesha", "Krishna", "Lakshmi", "Ram Darbar"].map((d) => <li key={d}><Link className="link" to={`/murtis?deity=${encodeURIComponent(d)}`}>{d} idols</Link></li>)}
        </ul></div>
        <div><h4>Learn</h4><ul>
          <li><Link className="link" to="/journal">Journal</Link></li>
          <li><Link className="link" to="/journal/size-guide">Size guide</Link></li>
          <li><Link className="link" to="/#craft">The craft</Link></li>
        </ul></div>
        <div><h4>Visit</h4><ul>
          <li><Link className="link" to="/about">About us</Link></li>
          <li><Link className="link" to="/about#contact">Contact</Link></li>
          <li><Link className="link" to="/admin/login" data-testid="footer-admin-link">Admin login</Link></li>
        </ul></div>
      </div>
      <div className="big">दिव्य मूर्ति</div>
      <div className="fine"><span>© {new Date().getFullYear()} Divya Murti · divyamurti.com</span><span>Hand-carved in Makrana, Rajasthan</span></div>
    </div>
  </footer>
);
