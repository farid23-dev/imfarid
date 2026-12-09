import Hero from "../components/Hero";
import About from "../components/About";
import Resume from "../components/Resume";
import Education from "../components/Education";
import Certifications from "../components/Certifications";
import Projects from "../components/Projects";
import Results from "../components/Results";
import Skills from "../components/Skills";
import Contact from "../components/Contact";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Resume />
      <Education />
      <Certifications />
      <Projects />
      <Results />
      <Skills />
      <Contact />
      <Footer />
    </>
  );
}
