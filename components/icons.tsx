import type { SVGProps } from "react";

export function BagIcon(props: SVGProps<SVGSVGElement>) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" {...props}><path d="M5 7h14l1 14H4L5 7Z" /><path d="M8 8V6a4 4 0 0 1 8 0v2" /></svg>;
}

export function ArrowIcon(props: SVGProps<SVGSVGElement>) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
}

export function PinIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
}

export function DrinkIllustration({ kind }: { kind: "water" | "soda" | "beer" | "juice" }) {
  if (kind === "water") {
    return <svg className="drink-art water-art" width="90" height="140" viewBox="0 0 90 140" fill="none" aria-hidden="true"><path d="M34 19h22v15l8 13v71c0 8-38 8-38 0V47l8-13V19Z" fill="#E5F6F4" stroke="currentColor" strokeWidth="2" /><rect x="32" y="12" width="26" height="12" rx="3" fill="currentColor" /><path d="M27 58h36v39H27z" fill="currentColor" /><path d="M45 67c0 0-9 10-9 15a9 9 0 0 0 18 0c0-5-9-15-9-15Z" fill="#E5F6F4" /><path d="M32 106h26m-26 6h26M35 39l-4 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
  }
  const fill = kind === "beer" ? "#F7D58B" : kind === "juice" ? "#DED3EE" : "#F6CFD8";
  return <svg className={`drink-art ${kind}-art`} width="90" height="140" viewBox="0 0 90 140" fill="none" aria-hidden="true"><rect x="20" y="21" width="50" height="106" rx="11" fill={fill} stroke="currentColor" strokeWidth="2" /><ellipse cx="45" cy="24" rx="23" ry="5" fill="var(--color-background)" stroke="currentColor" strokeWidth="2" /><path d="M37 24h16m-25 89c8 5 26 5 34 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d={kind === "beer" ? "m22 55 46-13v48l-46 13V55Z" : "m22 56 46 13v36l-46-13V56Z"} fill="currentColor" /><text x="45" y="83" textAnchor="middle" fill={fill} fontFamily="Arial, sans-serif" fontWeight="900" fontSize="23">{kind === "beer" ? "P!" : kind === "juice" ? "S!" : "R!"}</text><path d="M27 38v13" stroke="white" strokeWidth="3" strokeLinecap="round" /></svg>;
}
