"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeightLog } from "@prisma/client";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from "recharts";
import { format } from "date-fns";
import { logWeight } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useTransition } from "react";
import { Plus } from "lucide-react";

interface WeightChartProps {
    data: WeightLog[];
    referenceWeight: number;
}

export function WeightChart({ data, referenceWeight }: WeightChartProps) {
    const [isAdding, setIsAdding] = useState(false);
    const [isPending, startTransition] = useTransition();

    const chartData = data.map(log => ({
        date: format(new Date(log.date), "MMM d"),
        weight: log.weight
    }));

    const currentWeight = data.length > 0 ? data[data.length - 1].weight : referenceWeight;
    const change = (currentWeight - referenceWeight).toFixed(1);
    const isLoss = currentWeight < referenceWeight;

    return (
        <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Weight Progress</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                        {isLoss ? (
                            <span className="text-green-500">Lost {Math.abs(Number(change))} kg</span>
                        ) : (
                            <span className="text-red-500">Gained {change} kg</span>
                        )}
                        {" "}from baseline
                    </p>
                </div>
                <Button size="icon" variant="outline" onClick={() => setIsAdding(!isAdding)}>
                    <Plus className="h-4 w-4" />
                </Button>
            </CardHeader>

            {isAdding && (
                <div className="px-6 pb-4">
                    <form action={(formData) => {
                        startTransition(async () => {
                            await logWeight(formData);
                            setIsAdding(false);
                        });
                    }} className="flex gap-2">
                        <Input type="number" step="0.1" name="weight" placeholder="New Weight" required className="flex-1" />
                        <Button type="submit" size="sm" disabled={isPending}>{isPending ? "..." : "Log"}</Button>
                    </form>
                </div>
            )}

            <CardContent className="flex-1 min-h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                        <XAxis
                            dataKey="date"
                            stroke="#888888"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#888888"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            domain={['auto', 'auto']}
                            tickFormatter={(value) => `${value}kg`}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                            itemStyle={{ color: '#f8fafc' }}
                        />
                        <ReferenceLine y={referenceWeight} stroke="#94a3b8" strokeDasharray="3 3" />
                        <Line
                            type="monotone"
                            dataKey="weight"
                            stroke="#38bdf8"
                            strokeWidth={2}
                            dot={{ r: 4, fill: "#38bdf8" }}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
