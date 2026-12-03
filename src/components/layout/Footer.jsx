import { Mail, MapPin, Phone } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <div className="footer__brand-name">NILUSHKA POORNIMA</div>
            <div className="footer__brand-sub">INFORMATION &amp; COMMUNICATION TECHNOLOGY</div>
            <p className="footer__desc">
              G.C.E. සාමාන්‍ය පෙළ සිසුන්ට පැහැදිලි න්‍යායික දැනුම, ප්‍රායෝගික කේතීකරණ (coding) හා තර්කන අභ්‍යාස, මෙන්ම විභාග ජයගැනීමේ දක්ෂ උපායමාර්ග ලබා දෙමින්, 'A' සාමාර්ථයක් ලබා ගැනීමේ ස්ථිර විශ්වාසයක් ගොඩනැගීම.
            </p>
          </div>

          <div>
            <h3 className="footer__heading">Quick Links</h3>
            <ul className="footer__links">
              <li><a href="#results">O/L Results</a></li>
              <li><a href="#timetable">Class Timetable</a></li>
              <li><a href="#gallery">Class Gallery</a></li>
              <li><a href="#reviews">Student Reviews</a></li>
              <li><a href="#competition">Annual Competition</a></li>
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Classes</h3>
            <ul className="footer__links">
              <li><a href="#timetable">Grade 10 — Foundation</a></li>
              <li><a href="#timetable">Grade 11 — Theory &amp; Practical</a></li>
              <li><a href="#timetable">O/L Paper &amp; Revision</a></li>
              <li><a href="#lab">Interactive ICT Lab</a></li>
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Contact</h3>
            <div className="footer__contact-item">
              <Phone size={16} />
              <span>+94 71 684 3344 (WhatsApp/Hotline)</span>
            </div>
            <div className="footer__contact-item">
              <Mail size={16} />
              <span>nilushkapoornima@gmail.com</span>
            </div>
            <div className="footer__contact-item">
              <MapPin size={16} />
              <span>දෙහිඅත්තකන්ඩිය - සිරිපුර - නුවරගල </span>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <span>&copy; {new Date().getFullYear()} Nilushka Poornima — Art of ICT. All rights reserved.</span>
          <span>G.C.E. O/L Information &amp; Communication Technology</span>
        </div>
      </div>
    </footer>
  );
}
