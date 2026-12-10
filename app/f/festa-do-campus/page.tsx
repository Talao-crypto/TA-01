import type { Metadata } from "next";
import { EventMenu } from "../../../components/event-menu";

export const metadata: Metadata = {
  title: "Festa do Campus · Cardápio NoPique",
  description: "Experimente o cardápio e o carrinho demonstrativo da NoPique. Sem cobrança real.",
};

export default function EventPage() { return <EventMenu />; }
