"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const data = [
  { week: "Semana 1", received: 42, solved: 31 },
  { week: "Semana 2", received: 55, solved: 48 },
  { week: "Semana 3", received: 49, solved: 52 },
  { week: "Semana 4", received: 63, solved: 60 },
];

const config = {
  received: { label: "Recibidas", color: "var(--chart-1)" },
  solved: { label: "Resueltas", color: "var(--chart-2)" },
} satisfies ChartConfig;

export function SampleChart() {
  return (
    <div className="space-y-6">
      <ChartContainer config={config} className="aspect-auto h-64 w-full">
        <BarChart data={data} barGap={2} accessibilityLayer>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} width={32} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar
            dataKey="received"
            fill="var(--color-received)"
            radius={[4, 4, 0, 0]}
            barSize={24}
          />
          <Bar dataKey="solved" fill="var(--color-solved)" radius={[4, 4, 0, 0]} barSize={24} />
        </BarChart>
      </ChartContainer>

      <Table>
        <TableCaption>Datos inventados, solo para mostrar el estilo.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Semana</TableHead>
            <TableHead className="text-right">Recibidas</TableHead>
            <TableHead className="text-right">Resueltas</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow key={row.week}>
              <TableCell className="font-medium">{row.week}</TableCell>
              <TableCell className="text-right">{row.received}</TableCell>
              <TableCell className="text-right">{row.solved}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
