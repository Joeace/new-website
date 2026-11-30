import { HomeAbout } from "@/components/home/HomeAbout";
import { HomeApproach } from "@/components/home/HomeApproach";
import { HomeClients } from "@/components/home/HomeClients";
import { HomeAudiences } from "@/components/home/HomeAudiences";
import { HomeFeaturedWork } from "@/components/home/HomeFeaturedWork";
import { HomeFinale } from "@/components/home/HomeFinale";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeServices } from "@/components/home/HomeServices";
import { HomeTrust } from "@/components/home/HomeTrust";
import { HomeWhyChoose } from "@/components/home/HomeWhyChoose";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeAbout />
      <HomeServices />
      <HomeWhyChoose />
      <HomeApproach />
      <HomeFeaturedWork />
      <HomeClients />
      <HomeAudiences />
      <HomeTrust />
      <HomeFinale />
    </>
  );
}
