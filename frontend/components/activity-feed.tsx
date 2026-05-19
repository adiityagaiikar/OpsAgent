import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Truck, DollarSign, AlertCircle, Clock } from "lucide-react";

const events = [
  {
    id: 1,
    time: "09:45 AM",
    message: "Smart Contract 0x..abc released $200 to Supplier X.",
    type: "payment",
    icon: DollarSign,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/20"
  },
  {
    id: 2,
    time: "09:42 AM",
    message: "AI detected 50 Milk cartons delivered.",
    type: "success",
    icon: CheckCircle2,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/20"
  },
  {
    id: 3,
    time: "09:30 AM",
    message: "Shipment #4022 delayed by 4 hours.",
    type: "warning",
    icon: AlertCircle,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/20"
  },
  {
    id: 4,
    time: "09:15 AM",
    message: "New order #105 created for 500kg Flour.",
    type: "info",
    icon: Truck,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/20"
  },
  {
    id: 5,
    time: "08:55 AM",
    message: "Supplier Y confirmed receipt of PO #104.",
    type: "success",
    icon: CheckCircle2,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/20"
  },
];

export function ActivityFeed() {
  return (
    <Card className="col-span-1 h-full border-white/5 bg-black/20 backdrop-blur-xl ring-1 ring-white/10 flex flex-col overflow-hidden">
      <CardHeader className="pb-4 border-b border-white/5 bg-white/5">
        <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </div>
                <span className="text-base font-semibold text-white tracking-tight">Live Activity</span>
            </div>
            <Badge variant="outline" className="border-white/10 bg-black/50 text-xs text-muted-foreground font-normal">Real-time</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex-1">
        <ScrollArea className="h-[400px] w-full">
          <div className="p-4 space-y-3">
            {events.map((event) => (
              <div key={event.id} className="group relative flex gap-4 p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 transition-all cursor-default">
                
                {/* Icon Box */}
                <div className={`mt-0.5 p-2.5 rounded-xl h-fit ${event.color} ${event.bgColor} border ${event.borderColor} group-hover:scale-110 transition-transform duration-300`}>
                  <event.icon className="h-4 w-4" />
                </div>

                {/* Content */}
                <div className="flex-1 space-y-1.5">
                  <p className="text-sm font-medium text-neutral-200 leading-relaxed group-hover:text-white transition-colors">
                    {event.message}
                  </p>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3 w-3 text-neutral-600 group-hover:text-neutral-500 transition-colors" />
                    <span className="text-xs text-neutral-500 font-mono group-hover:text-neutral-400 transition-colors">{event.time}</span>
                  </div>
                </div>

                {/* Hover Glow Effect */}
                <div className={`absolute inset-0 rounded-xl bg-gradient-to-r ${event.bgColor.replace('bg-', 'from-')} to-transparent opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none`} />
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
