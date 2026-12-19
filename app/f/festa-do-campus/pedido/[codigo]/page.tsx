import { BuyerDemoOrder } from "../../../../../components/buyer-demo-order";

export default async function DemoOrderPage({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  return <BuyerDemoOrder code={codigo} />;
}
