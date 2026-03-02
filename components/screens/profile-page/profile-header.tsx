import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface Skill {
  name: string;
  icon: string;
  available?: string;
}

interface UserProfileProps {
  user: {
    name: string;
    location: string;
    bio: string;
    skillsOffer: Skill[];
    skillsNeed: string[];
    exchanges: number;
    rating: number;
  };
}

export const ProfileHeader = ({ user }: UserProfileProps) => {
  return (
    <Card className="overflow-hidden border-none shadow-lg">
      <div className="h-32 -bg-linear-240 from-primary to-primary/70" />
      <CardContent className="relative pt-16">
        <Avatar className="w-24 h-24 border-4 border-white absolute -top-12 left-6 shadow-md">
          <AvatarImage src="/avatar.jpg" />
          <AvatarFallback>{user.name[0]}</AvatarFallback>
        </Avatar>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{user.name}</h1>
              <Badge
                variant="secondary"
                className="bg-emerald-100 text-emerald-700"
              >
                Verified Neighbor
              </Badge>
            </div>
            <p className="text-slate-500 text-sm">
              {user.location} • {user.exchanges} exchanges completed
            </p>
          </div>
          <div className="flex gap-2">
            <Button className="bg-primary text-white hover:bg-primary/90">
              Request Exchange
            </Button>
            <Button variant="outline">Message</Button>
          </div>
        </div>

        <p className="mt-6 text-slate-600 leading-relaxed max-w-2xl">
          {user.bio}
        </p>
      </CardContent>
    </Card>
  );
};
