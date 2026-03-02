import { Container } from "../globals/container";

export const Testimonials = () => {
  const reviews = [
    {
      name: "John D.",
      role: "Web Designer",
      text: "I finally learned how to prune my apple trees thanks to local neighbors!",
      stars: 5,
    },
    {
      name: "Elena R.",
      role: "Gardener",
      text: "SkillBank has completely changed how I interact with my neighborhood.",
      stars: 5,
    },
    {
      name: "Victor M.",
      role: "Chef",
      text: "Trading my cooking skills for yoga lessons has been amazing!",
      stars: 5,
    },
  ];

  return (
    <section className="py-20 bg-emerald-50/30">
      <Container>
        <div className="text-center mb-16">
          <h2 className="text-3xl  mb-2">Community Stories</h2>
          <p className="text-slate-600">
            See how your neighbors are making friends.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {reviews.map((review, i) => (
            <div
              key={i}
              className="bg-white p-8 rounded-2xl shadow-sm border border-emerald-100 relative"
            >
              <span className="text-emerald-200 text-6xl absolute top-4 left-4 opacity-50 font-serif">
                “
              </span>
              <p className="text-slate-700 italic mb-6 relative z-10">
                {review.text}
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-200 rounded-full" />{" "}
                {/* Avatar Placeholder */}
                <div>
                  <p className="font-bold text-sm">{review.name}</p>
                  <p className="text-xs text-slate-400">{review.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};
