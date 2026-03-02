import { Container } from "@/components/globals/container";
import { MatchCard } from "@/components/screens/profile-page/match-card";
import { ProfileHeader } from "@/components/screens/profile-page/profile-header";
import { SkillCard } from "@/components/screens/profile-page/skill-card";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <Container>
        {/* Header Component from previous step goes here */}
        <ProfileHeader
          user={{
            bio: `Hi, I'm Alex! I'm a graphic designer and weekend baker. I love helping neighbors with

         branding projects or social media assets. In exchange, I'm looking to learn some basic

         home repair and gardening tips`,
            name: "Noor ul hassan ",
            exchanges: 12,
            location: "California ",
            rating: 4,
            skillsNeed: ["Plumber"],
            skillsOffer: [
              {
                name: "Web Dev",
                icon: "🍞",
                available: "MON",
              },
            ],
          }}
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          {/* Main Content (Left) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Skills I Offer Section */}
            <section>
              <h3 className="flex items-center gap-2 font-bold text-slate-900 mb-4">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                Skills I Offer
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SkillCard
                  icon="🎨"
                  title="Graphic Design & Branding"
                  description="Logos, flyers, and social media templates for your business or project."
                  status="Available Weekends"
                />
                <SkillCard
                  icon="🍞"
                  title="Sourdough Bread Making"
                  description="I can teach you how to maintain a starter and bake your first artisanal loaf."
                />
              </div>
            </section>

            {/* Exchange History */}
            <section className="bg-white p-6 rounded-xl border border-slate-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold">Exchange History</h3>
                <span className="text-xs text-slate-400 font-medium bg-slate-100 px-2 py-1 rounded">
                  12 total
                </span>
              </div>
              {/* Map through history items here */}
            </section>
          </div>

          {/* Sidebar (Right) */}
          <div className="space-y-6">
            <MatchCard userWants="Urban Gardening" theyWant="Graphic Design" />

            {/* Stats/Ratings Card */}
            <Card className="p-6">
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-4xl font-bold">4.9</span>
                <span className="text-yellow-400">★★★★★</span>
                <span className="text-xs text-slate-400">(23 reviews)</span>
              </div>
              <div className="space-y-3">
                {[5, 4, 3, 2].map((star) => (
                  <div
                    key={star}
                    className="flex items-center gap-4 text-xs font-medium text-slate-500"
                  >
                    <span className="w-2">{star}</span>
                    <Progress
                      value={star === 5 ? 90 : star === 4 ? 15 : 0}
                      className="h-2"
                    />
                  </div>
                ))}
              </div>
            </Card>

            {/* Response Stats */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <span className="text-emerald-500">⚡</span> Responds within 2
                hours
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <span className="text-emerald-500">✓</span> 100% acceptance rate
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}
