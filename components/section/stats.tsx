import { Container } from "../globals/container";

export const Stats = () => {
  const stats = [
    { label: "Members", value: "2,400+" },
    { label: "Skill Categories", value: "18" },
    { label: "Exchanges", value: "4,200+" },
    { label: "Avg Rating", value: "4.9/5" },
    { label: "Monthly", value: "Free" },
  ];

  return (
    <section className="py-12 border-b border-slate-100">
      <Container>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 text-center">
          {stats.map((stat, i) => (
            <div key={i} className="flex flex-col">
              <span className="text-3xl font-bold text-emerald-700">
                {stat.value}
              </span>
              <span className="text-sm text-slate-500 uppercase tracking-wider">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};
