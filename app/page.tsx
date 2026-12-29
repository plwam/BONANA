import Hero from "@/components/Hero";
import Pointer from "@/components/Pointer";

export default function Home() {
  return (
    <>
      <Pointer />
      <div className="bn">
        <a className="bn-skip" href="#contenu">
          Aller au contenu
        </a>
        <main id="contenu">
          <Hero />
        </main>
      </div>
    </>
  );
}
