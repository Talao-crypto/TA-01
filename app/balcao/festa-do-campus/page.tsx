import { CounterDemo } from "../../../components/counter-demo";

export default async function CounterDemoPage({ searchParams }: { searchParams: Promise<{ pedido?: string }> }) {
  const { pedido } = await searchParams;
  return <CounterDemo initialCode={typeof pedido === "string" ? pedido.slice(0, 30).toUpperCase() : ""} />;
}
