import Anatomy from '../components/Anatomy/Anatomy';
import Comfort from '../components/Comfort/Comfort';
import Decks from '../components/Decks/Decks';
import DemoCard from '../components/DemoCard/DemoCard';
import Faq from '../components/Faq/Faq';
import Footer from '../components/Footer/Footer';
import Header from '../components/Header/Header';
import Hero from '../components/Hero/Hero';
import Invite from '../components/Invite/Invite';
import SkipLink from '../components/SkipLink/SkipLink';
import Stats from '../components/Stats/Stats';
import Steps from '../components/Steps/Steps';

function LandingPage() {
  return (
    <>
      <SkipLink />
      <Header />
      <main id="main">
        <Hero>
          <DemoCard />
        </Hero>
        <Stats />
        <Steps />
        <Anatomy />
        <Decks />
        <Comfort />
        <Faq />
        <Invite />
      </main>
      <Footer />
    </>
  );
}

export default LandingPage;
