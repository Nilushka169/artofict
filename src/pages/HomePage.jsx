import HeroSection from '../components/home/HeroSection';
import InteractiveLabSection from '../components/home/InteractiveLabSection';
import ResultsSection from '../components/home/ResultsSection';
import TimetableSection from '../components/home/TimetableSection';
import CompetitionSection from '../components/home/CompetitionSection';
import GallerySection from '../components/home/GallerySection';
import ReviewsSection from '../components/home/ReviewsSection';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <InteractiveLabSection />
      <ResultsSection />
      <TimetableSection />
      <CompetitionSection />
      <GallerySection />
      <ReviewsSection />
    </>
  );
}
