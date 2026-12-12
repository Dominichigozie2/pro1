import { getCategories, getPublishedProducts, getShowcaseProducts } from "@/lib/catalog";
import { HeroExperience } from "@/components/site/HeroExperience";
import { FeaturedCollection } from "@/components/site/FeaturedCollection";
import { WebsiteShowcase } from "@/components/site/WebsiteShowcase";
import { HowItWorksSection } from "@/components/site/HowItWorksSection";
import { CustomDevSection } from "@/components/site/CustomDevSection";
import { WhyChooseUsSection } from "@/components/site/WhyChooseUsSection";
import { FinalCtaSection } from "@/components/site/FinalCtaSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, showcase, categories] = await Promise.all([
    getPublishedProducts(),
    getShowcaseProducts(),
    getCategories(),
  ]);

  const showcaseList = showcase.length > 0 ? showcase : products.slice(0, 6);

  return (
    <>
      <HeroExperience products={products} />
      <FeaturedCollection products={products} categories={categories} />
      <WebsiteShowcase products={showcaseList} />
      <HowItWorksSection />
      <CustomDevSection />
      <WhyChooseUsSection />
      <FinalCtaSection />
    </>
  );
}
