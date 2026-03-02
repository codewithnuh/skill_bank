import { Container } from "../globals/container";
import { Button } from "../ui/button";

export const CTA = () => {
  return (
    <section className="bg-primary  text-center py-10">
      <Container className="space-y-4">
        <h2 className="text-white text-3xl md:text-4xl">
          Your neighborhood is full of untapped talent
        </h2>
        <p className="text-[#95D5B2]">
          Stop paying for what you can trade for. Join the thousands of
          neighbors already growing together.
        </p>
        <Button className="bg-white text-primary-foreground font-bold cursor-pointer hover:bg-slate-200">
          Join SkillBank For Free
        </Button>
      </Container>
    </section>
  );
};
