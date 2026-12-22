import type { Metadata } from 'next';
import CollectionClient from './CollectionClient';
import { getShopifyCatalogPage } from '@/lib/shopify';

const CATEGORY_TITLES: Record<string, string> = {all: 'Healthcare & Medical Products Catalog | MedVenta India', ...{"apparel":"Apparel | Medical Supplies | MedVenta India","beds-mattresses":"Beds & Mattresses | Medical Supplies | MedVenta India","gloves":"Gloves | Medical Supplies | MedVenta India","patient-id-wristbands":"Patient ID Wristbands | Medical Supplies | MedVenta India","infection-prevention":"Infection Prevention | Medical Supplies | MedVenta India","office-supplies":"Office Supplies | Medical Supplies | MedVenta India","textiles":"Textiles | Medical Supplies | MedVenta India","labeling-products":"Labeling Products | Medical Supplies | MedVenta India","medical-records-imaging-supplies":"Medical Records | Medical Supplies | MedVenta India","equipment-protection":"Equipment Protection | Medical Supplies | MedVenta India","wound-care":"Advanced Wound Care | Medical Supplies | MedVenta India","anesthesia":"Anesthesia | Medical Supplies | MedVenta India","surgical-supplies":"Operating Room & Surgery | Medical Supplies | MedVenta India","respiratory":"Respiratory | Medical Supplies | MedVenta India","vascular-access":"Vascular Access | Medical Supplies | MedVenta India","diagnostics":"Diagnostics | Medical Supplies | MedVenta India","laboratory-equipment":"Lab Supplies | Medical Supplies | MedVenta India","mammography-products":"Mammography Products | Medical Supplies | MedVenta India","diagnostic-medical-imaging-supplies":"Medical Imaging Supplies | Medical Supplies | MedVenta India","durable-medical-equipment-dme":"Durable Medical Equipment (DME) | Medical Supplies | MedVenta India","bath-safety":"Bath Safety | Medical Supplies | MedVenta India","transfer-equipment":"Transfer Equipment | Medical Supplies | MedVenta India","wheelchairs":"Wheelchairs | Medical Supplies | MedVenta India","rollators":"Rollators | Medical Supplies | MedVenta India","incontinence":"Incontinence | Medical Supplies | MedVenta India","nursing-supplies-patient-care":"Nursing Supplies | Medical Supplies | MedVenta India","nutrition":"Nutrition | Medical Supplies | MedVenta India","skin-care":"Skin Care | Medical Supplies | MedVenta India","urology-ostomy":"Urology & Ostomy | Medical Supplies | MedVenta India","sutures":"Sutures | Medical Supplies | MedVenta India","catheters":"Catheters | Medical Supplies | MedVenta India","nephrology":"Nephrology | Medical Supplies | MedVenta India","sutures-wound-closure":"Sutures & Wound Closure | MedVenta India"}};

interface CollectionPageProps {
  params: { slug: string };
  searchParams: Record<string, string | string[] | undefined>;
}

export async function generateMetadata({
  params,
  searchParams,
}: CollectionPageProps): Promise<Metadata> {
  const slug = (params.slug || 'all').toLowerCase();
  const isVendorFacet = slug === 'vendors' || slug === 'frontpage';
  const hasFacetParams = Object.keys(searchParams || {}).length > 0;

  const cleanCanonical = isVendorFacet
    ? 'https://www.medventa.in/collections/all'
    : `https://www.medventa.in/collections/${slug}`;

  const title =
    CATEGORY_TITLES[slug] ||
    `${slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} Medical Catalog | MedVenta India`;

  return {
    title,
    description:
      'Over 48,000 US FDA-approved and CE-marked medical supplies, surgical sutures, vascular access catheters, and diagnostic consumables for hospital procurement across India.',
    alternates: {
      canonical: cleanCanonical,
    },
    robots:
      isVendorFacet || hasFacetParams
        ? { index: false, follow: true }
        : { index: true, follow: true },
  };
}

export default async function CollectionSlugPage({ params }: CollectionPageProps) {
  const CATEGORY_SEARCH: Record<string, string> = {"apparel":"gown","beds-mattresses":"mattress","gloves":"glove","patient-id-wristbands":"product_type:\"Patient ID Wristbands\" OR wristband","infection-prevention":"disinfect","office-supplies":"paper","textiles":"towel","labeling-products":"label","medical-records-imaging-supplies":"chart","equipment-protection":"cover","wound-care":"dressing","anesthesia":"anesthesia","surgical-supplies":"surgical","respiratory":"oxygen","vascular-access":"cannula","diagnostics":"diagnostic","laboratory-equipment":"laboratory","mammography-products":"product_type:\"Mammography Products\"","diagnostic-medical-imaging-supplies":"x-ray","durable-medical-equipment-dme":"walker","bath-safety":"bath","transfer-equipment":"transfer","wheelchairs":"wheelchair","rollators":"rollator","incontinence":"incontinence","nursing-supplies-patient-care":"nursing","nutrition":"feeding","skin-care":"skin care","urology-ostomy":"ostomy","sutures":"suture","catheters":"catheter","nephrology":"dialysis","sutures-wound-closure":"suture"};
  const search = CATEGORY_SEARCH[(params.slug || 'all').toLowerCase()] || '';
  const page = await getShopifyCatalogPage({ first: 48, search });
  return (
    <CollectionClient
      params={params}
      initialItems={page?.items}
      initialHasNext={page?.hasNextPage}
      initialCursor={page?.endCursor}
    />
  );
}
