"use client";
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
const data = [
  { month: "Jan", reach: 210, engagement: 72 }, { month: "Feb", reach: 320, engagement: 88 },
  { month: "Mar", reach: 280, engagement: 96 }, { month: "Apr", reach: 410, engagement: 120 },
  { month: "May", reach: 520, engagement: 146 }, { month: "Jun", reach: 490, engagement: 162 },
  { month: "Jul", reach: 680, engagement: 190 }, { month: "Aug", reach: 760, engagement: 218 }
];
export default function PerformanceChart() { return <div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf0ee"/><XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#87918b", fontSize: 10 }}/><YAxis tickLine={false} axisLine={false} tick={{ fill: "#87918b", fontSize: 10 }}/><Tooltip/><Area type="monotone" dataKey="reach" stroke="#145c4a" fill="#145c4a" fillOpacity={0.08} strokeWidth={2}/><Area type="monotone" dataKey="engagement" stroke="#7aa996" fill="#7aa996" fillOpacity={0.04} strokeWidth={2}/></AreaChart></ResponsiveContainer></div>; }
