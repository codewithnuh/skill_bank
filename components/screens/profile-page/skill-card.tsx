import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SkillCardProps {
  icon: string;
  title: string;
  description: string;
  status?: string;
}

export const SkillCard = ({
  icon,
  title,
  description,
  status,
}: SkillCardProps) => (
  <Card className="p-5 border-slate-100 shadow-none hover:border-emerald-200 transition-colors">
    <div className="flex justify-between items-start mb-3">
      <span className="text-2xl">{icon}</span>
      {status && (
        <Badge
          variant="secondary"
          className="bg-emerald-50 text-emerald-700 text-[10px] uppercase"
        >
          {status}
        </Badge>
      )}
    </div>
    <h4 className="font-bold text-slate-900">{title}</h4>
    <p className="text-sm text-slate-500 mt-1 leading-relaxed">{description}</p>
  </Card>
);
