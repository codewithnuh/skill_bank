import { Container } from "../globals/container";

export const Process = () => {
  const steps = [
    {
      title: "List Your Talents",
      desc: "Tell the community what you're good at and what you're looking for.",
      icon: "🎨",
    },
    {
      title: "Find Your Match",
      desc: "Our smart algorithm finds neighbors who share mutual interests with you.",
      icon: "🔍",
    },
    {
      title: "Meet & Exchange",
      desc: "Connect safely, arrange a time, and start your skill exchange journey.",
      icon: "🤝",
    },
  ];

  return (
    <section className="py-20 bg-white" id="how-it-works">
      <Container>
        <div className="text-center mb-16">
          <h2 className="text-3xl  mb-2">Exchanging skills is simple</h2>
          <div className="w-16 h-1 bg-emerald-500 mx-auto" />
        </div>
        <div className="grid md:grid-cols-3 gap-12">
          {steps.map((step, i) => (
            <div key={i} className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center text-3xl mb-6 border border-emerald-100">
                {step.icon}
              </div>
              <h3 className="text-xl font-bold mb-3">{step.title}</h3>
              <p className="text-slate-600 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};
