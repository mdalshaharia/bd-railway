// import Navbar from "@/components/shared/Navbar/Navbar";
import Navbar from "@/components/shared/Navbar/Navbar";
import { Hero } from "@/components/site/hero";
import { Welcome } from "@/components/site/Welcome";
// import { Hero } from "@/components/site/hero";

// Hint: public landing page (SCR-001). Add featured trains / promos as needed.
export default function Home() {
  return (
    <div className="flex flex-col">
      <Navbar />
      <Welcome />
      <Hero />
    </div>
  );
}
