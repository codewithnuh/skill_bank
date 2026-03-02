import Image from "next/image";
import { Container } from "../globals/container";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

export const Hero = () => (
  <section className=" bg-primary py-10">
    <Container>
      <div className="grid gap-4 items-center content-center md:grid-cols-2  ">
        <div className="flex md:items-start space-y-4 items-center flex-col">
          <Badge className="bg-[rgba(149, 213, 178, 0.2)] border-[rgba(149, 213, 178, 0.3)] backdrop-blur-2xl  py-1 text-white ">
            Smart Skill Matching
          </Badge>
          <h1 className="text-5xl md:text-6xl text-center md:text-left font-bold text-white">
            Your neighbors know things you don't.
          </h1>
          <p className="text-emerald-100 md:text-left text-center">
            Trade skills, not money. Join the local network where photography
            lessons buy you gardening help, and Excel tutoring earns you
            home-cooked meals.
          </p>
          <div className="flex items-center space-x-5">
            <Button className="py-2 cursor-pointer rounded-xl hover:shadow-2xl hover:bg-emerald-100 transition-all shadow-md bg-white font-bold  text-emerald-800">
              Start Exchanging
            </Button>
            <Button
              variant={"outline"}
              className="py-2 cursor-pointer hover:text-emerald-800 rounded-xl shadow-md bg-transparent border-white font-bold border-2 text-white"
            >
              See How It Works
            </Button>
          </div>
        </div>

        <Image
          src={"/hero.png"}
          alt="hero"
          className="drop-shadow-2xl"
          width={500}
          height={500}
        />
      </div>
    </Container>
  </section>
);
