import { Categories } from "@/components/section/category";
import { CTA } from "@/components/section/cta";
import { Hero } from "@/components/section/hero";
import { Process } from "@/components/section/process";
import { Stats } from "@/components/section/stats";
import { Testimonials } from "@/components/section/testimonials";

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <Process />
      <Categories />
      <Testimonials />
      <CTA />
    </>
  );
}
