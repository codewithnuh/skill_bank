import Link from "next/link";
import { Container } from "../globals/container";

export const Categories = () => {
  const cats = [
    { name: "Home & Garden", count: "420+ members", icon: "🏡" },
    { name: "Tech Support", count: "210+ members", icon: "💻" },
    { name: "Education", count: "350+ members", icon: "📚" },
    { name: "Creative Arts", count: "180+ members", icon: "🎨" },
    // ... add others from your list
  ];

  return (
    <section className="py-20 bg-slate-50/50">
      <Container>
        <div className="flex md:flex-row flex-col justify-between space-y-2 md:space-y-0 md:items-end mb-10">
          <div>
            <h2 className="text-3xl font-bold mb-2">Explore Skills</h2>
            <p className="text-slate-500">
              Browse popular learning paths in your community.
            </p>
          </div>
          <Link
            href="/categories"
            className="text-primary-foreground font-semibold hover:underline"
          >
            View All 32 Categories →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cats.map((cat, i) => (
            <div
              key={i}
              className="p-6 bg-white rounded-xl border border-slate-100 hover:border-emerald-200 hover:shadow-sm transition-all cursor-pointer group"
            >
              <span className="text-2xl mb-4 block group-hover:scale-110 transition-transform">
                {cat.icon}
              </span>
              <h4 className="font-bold text-slate-900">{cat.name}</h4>
              <p className="text-xs text-slate-400 mt-1">{cat.count}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};
