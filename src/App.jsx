import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Professional from "./components/Professional";
import Films from "./components/Films";
import Food from "./components/Food";
import Places from "./components/Places";
import Grooming from "./components/Grooming";
import "./App.css";

function Home() {
  return (
    <main>
      {/* Home is now an about/intro page: only show the short Professional intro */}
      <Professional showFull={false} />
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/professional" element={<main><Professional showOnlyBiz={true} /></main>} />
        <Route path="/films" element={<main><Films /></main>} />
        <Route path="/food" element={<main><Food /></main>} />
        <Route path="/places" element={<main><Places /></main>} />
        <Route path="/grooming" element={<main><Grooming /></main>} />
      </Routes>

      <footer className="site-footer">
        <p>Koushik |  Vizag |   BPHC |  Software Engineer  |  Food & Films</p>
      </footer>
    </BrowserRouter>
  );
}
