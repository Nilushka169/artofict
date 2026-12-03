import Navbar from './Navbar';
import Footer from './Footer';

export default function MainLayout({ children }) {
  return (
    <>
      <Navbar />
      <main id="top">{children}</main>
      <Footer />
    </>
  );
}
