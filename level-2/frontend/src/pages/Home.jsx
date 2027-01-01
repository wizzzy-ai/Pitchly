import HeroSection from '../components/homepage/HeroSection'
import PopularPitches from '../components/homepage/PopularPitches'
import UpcomingMatches from '../components/homepage/UpcomingMatches'
import HowItWorks from '../components/homepage/HowItWorks'
import OrganizerCTA from '../components/homepage/OrganizerCTA'
import FAQSection from '../components/homepage/FAQSection'

export default function Home() {
  return (
    <>
      <HeroSection />
      <PopularPitches />
      <UpcomingMatches />
      <HowItWorks />
      <OrganizerCTA />
      <FAQSection />
    </>
  )
}
