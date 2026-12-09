import { Lightbulb, Clock, Gem, HeartHandshake } from "lucide-react";
import SectionTitle from "./SectionTitle";

const ITEMS = [
  { icon: Lightbulb, title: "Smart Solutions", text: "Practical products for everyday challenges." },
  { icon: Clock, title: "More Time for You", text: "Make everyday routines more effortless." },
  { icon: Gem, title: "Thoughtful Design", text: "Functionality meets everyday aesthetics." },
  { icon: HeartHandshake, title: "Made for Everyday Life", text: "Essentials that fit naturally into your home." },
];

export default function Features() {
  return (
    <section className="sec">
      <SectionTitle eyebrow="Designed around you" title="Small innovations. Meaningful change." />
      <div className="feat-g">
        {ITEMS.map(({ icon: Icon, title, text }) => (
          <div className="feat" key={title}>
            <Icon strokeWidth={1.25} aria-hidden />
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
