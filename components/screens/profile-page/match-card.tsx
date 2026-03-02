import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const MatchCard = ({
  userWants,
  theyWant,
}: {
  userWants: string;
  theyWant: string;
}) => (
  <Card className="p-6 bg-yellow-50/50 border-yellow-100 border-2">
    <div className="flex items-center gap-2 text-yellow-700 font-bold mb-4">
      <span>⚡</span>
      <h3>You Match!</h3>
    </div>
    <p className="text-xs text-yellow-800/70 mb-4">
      You offer what they need and vice versa! This is the perfect opportunity
      to exchange.
    </p>
    <div className="space-y-2 mb-6">
      <div className="flex justify-between p-3 bg-white rounded-lg border border-yellow-100 text-sm">
        <span className="text-slate-400">You want:</span>
        <span className="font-semibold text-emerald-700">{userWants}</span>
      </div>
      <div className="flex justify-between p-3 bg-white rounded-lg border border-yellow-100 text-sm">
        <span className="text-slate-400">They want:</span>
        <span className="font-semibold text-emerald-700">{theyWant}</span>
      </div>
    </div>
    <Button className="w-full bg-[#1a4d3e] hover:bg-[#143d31] text-white py-6">
      Send Exchange Request
    </Button>
  </Card>
);
