import type { Metadata } from "next";
import { ConnectedBuyer } from "../../components/connected-buyer";
import "./pilot.css";

export const metadata: Metadata = { title: "Cardápio conectado · NoPique", description: "Ambiente local de desenvolvimento, sem cobrança real." };
export default function PilotPage() { return <ConnectedBuyer />; }
