import { Container } from "./container";

export const Footer = () => {
  return (
    <footer className="py-4 bg-zinc-900 text-white">
      <Container className="flex flex-col md:flex-row text-center  justify-between items-center">
        <span className="font-bold text-xl">SkillBank</span>
        <p>
          &copy;2026 All Rights Reserverd Made with &#x1f495; by Noor ul Hassan
        </p>
      </Container>
    </footer>
  );
};
