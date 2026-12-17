import type { Metadata } from "next";
import { Deck } from "@/features/pitch/deck";
import { slides } from "@/features/pitch/slides";

export const metadata: Metadata = {
  title: "Presentación",
};

export default function PitchPage() {
  return <Deck slides={slides} />;
}
