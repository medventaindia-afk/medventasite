'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import AnnouncementBar from '@/components/AnnouncementBar';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

import { PRODUCTS, type Product } from '@/data/products';
import type { CatalogItem } from '@/lib/shopify';

function itemToProduct(i: CatalogItem): Product & { variantId?: string } {
  return {
    id: i.id, handle: i.handle, name: i.name, category: i.category, categorySlug: i.categorySlug,
    brand: i.brand, sku: i.sku, price: i.price, compareAtPrice: i.compareAtPrice,
    specs: i.sku ? `${i.category} | SKU: ${i.sku}` : i.category, technicalSpecs: [],
    certifications: 'US FDA / CE Marked / CDSCO Import Compliant', description: '', features: [],
    image: i.image, gallery: [i.image], inStock: i.inStock, variantId: i.variantId,
  };
}

const CATEGORY_SEARCH: Record<string,string> = {"apparel":"gown","beds-mattresses":"mattress","gloves":"glove","patient-id-wristbands":"product_type:\"Patient ID Wristbands\" OR wristband","infection-prevention":"disinfect","office-supplies":"paper","textiles":"towel","labeling-products":"label","medical-records-imaging-supplies":"chart","equipment-protection":"cover","wound-care":"dressing","anesthesia":"anesthesia","surgical-supplies":"surgical","respiratory":"oxygen","vascular-access":"cannula","diagnostics":"diagnostic","laboratory-equipment":"laboratory","mammography-products":"product_type:\"Mammography Products\"","diagnostic-medical-imaging-supplies":"x-ray","durable-medical-equipment-dme":"walker","bath-safety":"bath","transfer-equipment":"transfer","wheelchairs":"wheelchair","rollators":"rollator","incontinence":"incontinence","nursing-supplies-patient-care":"nursing","nutrition":"feeding","skin-care":"skin care","urology-ostomy":"ostomy","sutures":"suture","catheters":"catheter","nephrology":"dialysis","sutures-wound-closure":"suture"};
import { useCart } from '@/context/CartContext';

const CATEGORIES = [{"name":"All Products","slug":"all"},{"name":"Apparel","slug":"apparel"},{"name":"Beds & Mattresses","slug":"beds-mattresses"},{"name":"Gloves","slug":"gloves"},{"name":"Patient ID Wristbands","slug":"patient-id-wristbands"},{"name":"Infection Prevention","slug":"infection-prevention"},{"name":"Office Supplies","slug":"office-supplies"},{"name":"Textiles","slug":"textiles"},{"name":"Labeling Products","slug":"labeling-products"},{"name":"Medical Records","slug":"medical-records-imaging-supplies"},{"name":"Equipment Protection","slug":"equipment-protection"},{"name":"Advanced Wound Care","slug":"wound-care"},{"name":"Anesthesia","slug":"anesthesia"},{"name":"Operating Room & Surgery","slug":"surgical-supplies"},{"name":"Respiratory","slug":"respiratory"},{"name":"Vascular Access","slug":"vascular-access"},{"name":"Diagnostics","slug":"diagnostics"},{"name":"Lab Supplies","slug":"laboratory-equipment"},{"name":"Mammography Products","slug":"mammography-products"},{"name":"Medical Imaging Supplies","slug":"diagnostic-medical-imaging-supplies"},{"name":"Durable Medical Equipment (DME)","slug":"durable-medical-equipment-dme"},{"name":"Bath Safety","slug":"bath-safety"},{"name":"Transfer Equipment","slug":"transfer-equipment"},{"name":"Wheelchairs","slug":"wheelchairs"},{"name":"Rollators","slug":"rollators"},{"name":"Incontinence","slug":"incontinence"},{"name":"Nursing Supplies","slug":"nursing-supplies-patient-care"},{"name":"Nutrition","slug":"nutrition"},{"name":"Skin Care","slug":"skin-care"},{"name":"Urology & Ostomy","slug":"urology-ostomy"},{"name":"Sutures","slug":"sutures"},{"name":"Catheters","slug":"catheters"},{"name":"Nephrology","slug":"nephrology"}];

const SLUG_ALIASES: Record<string, string> = {
  'sutures-wound-closure': 'sutures',
  'vascular-access-infusion': 'catheters',
  'laboratory-diagnostics': 'laboratory-equipment',
  'electrosurgery-hemostasis': 'surgical-supplies',
  'diagnostic-instrumentation': 'diagnostics',
  'nephrology-dialysis': 'nephrology',
  'advanced-wound-care': 'wound-care',
};

const CATEGORY_INTRO: Record<string, [string, string]> = {"apparel":["Gowns, scrubs and protective clothing for clinical staff and patients. Compare fabrics and sizes, then request bulk pricing for your facility.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/SPVNIT2710EA_PRI01.jpg"],"beds-mattresses":["Hospital and patient-care mattresses and bed accessories. Check sizes and surface types before you order.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/SLG11012990_PRI02.jpg"],"gloves":["Examination and surgical gloves in a range of materials and sizes. Ask us for case pricing for clinics and hospitals.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/OPIMMX250CSH_PRI02.jpg"],"patient-id-wristbands":["Patient identification wristbands and bracelets for wards, day-care and emergency use.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/WBCLASP-FR3.jpg"],"infection-prevention":["Disinfectants, sanitisers and sterilisation supplies that support cleaner wards and operating rooms.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/contentonly_126e6cf8-f99d-4a61-b1c4-e057fa15fbf8.jpg"],"office-supplies":["Paper, markers and everyday office items for clinics, labs and hospital administration.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/ROL22291ELD_PRI01.jpg"],"textiles":["Towels, linens and sheets for patient rooms and treatment areas.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/PWF51108101H_PRI01_d90f1310-26df-44ee-b93d-f7237656eecc.jpg"],"labeling-products":["Labels and marking supplies for specimens, medication and records.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/TTR-FED110G30-1.jpg"],"medical-records-imaging-supplies":["Charts, record-keeping and filing supplies that keep patient documentation organised.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/59708433.jpg"],"equipment-protection":["Covers and sleeves that protect clinical equipment between uses.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/PRB-110.jpg"],"wound-care":["Dressings for acute and chronic wounds, including foam and alginate options. Choose by wound type and exudate level.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/MSC1200BH_PRI02.jpg"],"anesthesia":["Circuits, masks and consumables used in anesthesia delivery and monitoring.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/DRAMX00004H_PRI01_de66bd04-0cbe-4928-a42e-d5fd78c82dc0.jpg"],"surgical-supplies":["Operating-room and surgical consumables for theatres and surgical centres. Share your monthly requirement for a quote.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/00_ada180a3-03b8-427d-ba95-9c8008a82d12.jpg"],"respiratory":["Oxygen delivery, nebulizer and airway supplies for wards, ICUs and home care.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/SBMVPB15112H_PRI02.jpg"],"vascular-access":["Cannulas, IV sets and accessories for reliable vascular access.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/DYNJNDLNESTH_PRI03.jpg"],"diagnostics":["Diagnostic supplies for clinics and labs, from lancets and thermometers to point-of-care items.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/DDXTH5001H_PRI01.jpg"],"laboratory-equipment":["Blood collection tubes and everyday laboratory consumables for pathology labs and collection centres.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/GRI456085Z_PRI01_5199c078-bb86-4195-bd64-7180e637da9c.jpg"],"mammography-products":["Supplies for mammography and breast-imaging departments.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/scp-p60.jpg"],"diagnostic-medical-imaging-supplies":["X-ray and imaging accessories for radiology departments.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/upi-401.jpg"],"durable-medical-equipment-dme":["Walkers, mobility aids and long-term care equipment for patients at home and in facilities.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/WCA806910_PRI04_3a1d048b-287f-4118-b901-ef79fded5457.jpg"],"bath-safety":["Bathing and shower aids that help prevent falls and support independence.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/SDJ7989210_PRI01.jpg"],"transfer-equipment":["Transfer aids and patient-lift accessories for safer movement.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/WYA633010H_PRI01.jpg"],"wheelchairs":["Manual and transport wheelchairs for hospitals and home care.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/WCA806910_PRI04_3a1d048b-287f-4118-b901-ef79fded5457.jpg"],"rollators":["Rollators and walking aids for stable, supported mobility.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/MDS86800XWBSK_PRI01.jpg"],"incontinence":["Briefs, underpads and continence-care products for patient comfort and dignity.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/G991-2-50-min_1f696c1c-6895-4c20-8882-89e79ee6e840.jpg"],"nursing-supplies-patient-care":["Everyday nursing and patient-care consumables for wards and home-care teams.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/TAH6AGAS3200H_PRI02.jpg"],"nutrition":["Feeding and nutrition supplies for patients who need dietary support.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/BXTF31876_PRI01.jpg"],"skin-care":["Skin-care products for patient hygiene and pressure-area care.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/Capture_10ddca39-eb0d-45f7-b649-8279d24cbb52.jpg"],"urology-ostomy":["Urinary and ostomy care supplies for hospitals and home-care programmes.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/1_8b34998a-86e5-4403-97c4-4c01d476f96e.jpg"],"sutures":["Absorbable and non-absorbable sutures, with or without needles, for general surgery, orthopaedics and wound closure.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/ETH8806H_PRI03.jpg"],"catheters":["Urinary and vascular catheters and drainage products for wards, ICUs and home care.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/1_8b34998a-86e5-4403-97c4-4c01d476f96e.jpg"],"nephrology":["Dialysis and renal-care consumables for dialysis units and nephrology departments.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/DYNJCAPR_PRI01.jpg"],"sutures-wound-closure":["Absorbable and non-absorbable sutures, with or without needles, for general surgery, orthopaedics and wound closure.","https://cdn.shopify.com/s/files/1/0007/0510/1881/products/ETH8806H_PRI03.jpg"]};

export default function CollectionPage({
  params: propParams,
  initialItems,
  initialHasNext = false,
  initialCursor = null,
}: {
  params?: { slug?: string };
  initialItems?: CatalogItem[];
  initialHasNext?: boolean;
  initialCursor?: string | null;
}) {
  const routeParams = useParams();
  const rawSlug = propParams?.slug || (routeParams?.slug as string) || 'all';
  const normalizedSlug = rawSlug.toLowerCase();
  const currentSlug = SLUG_ALIASES[normalizedSlug] || normalizedSlug;

  const [selectedCategory, setSelectedCategory] = useState<string>(
    CATEGORIES.some(c => c.slug === currentSlug) ? currentSlug : 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [sortBy, setSortBy] = useState<'featured' | 'name-asc' | 'name-desc'>('featured');
  const router = useRouter();
  const { addToCart } = useCart();

  const live = !!(initialItems && initialItems.length);
  const [items, setItems] = useState<Product[]>(
    live ? initialItems!.map(itemToProduct) : PRODUCTS
  );
  const [hasNext, setHasNext] = useState(initialHasNext);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [loading, setLoading] = useState(false);
  const firstRun = useRef(true);

  const serverQuery = (searchQuery.trim() || CATEGORY_SEARCH[selectedCategory] || '').trim();

  const fetchPage = async (after: string | null, replace: boolean) => {
    setLoading(true);
    try {
      const r = await fetch(`/api/catalog?q=${encodeURIComponent(serverQuery)}${after ? `&after=${encodeURIComponent(after)}` : ''}`);
      if (!r.ok) throw new Error('catalog');
      const j = await r.json();
      const mapped = (j.items as CatalogItem[]).map(itemToProduct);
      setItems(prev => (replace ? mapped : [...prev, ...mapped]));
      setHasNext(!!j.hasNextPage);
      setCursor(j.endCursor || null);
    } catch {
      /* keep what is already shown */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!live) return;
    if (firstRun.current) { firstRun.current = false; if (!serverQuery) return; }
    const t = setTimeout(() => fetchPage(null, true), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverQuery]);

  const handleBuyNow = (product: Product) => {
    addToCart(product, 1);
    router.push('/checkout');
  };

  // Filtered list
  const filteredProducts = useMemo(() => {
    return items.filter(p => {
      const matchCat = live || selectedCategory === 'all' || p.categorySlug === selectedCategory;
      const matchBrand = selectedBrand === 'All' || p.brand === selectedBrand;
      const matchSearch =
        live || !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchBrand && matchSearch;
    }).sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      return 0;
    });
  }, [items, live, selectedCategory, selectedBrand, searchQuery, sortBy]);

  const activeCategoryObj = CATEGORIES.find(c => c.slug === selectedCategory) || CATEGORIES[0];
  const brands = ['All', ...Array.from(new Set(items.map(p => p.brand)))];

  return (
    <div style={{ background: '#fcfcfc', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AnnouncementBar />
      <Navbar />

      {/* Catalog Banner & Breadcrumbs */}
      <div style={{ background: '#f5f7f9', borderBottom: '1px solid #e5e8ec', padding: '24px 20px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          {/* Breadcrumb */}
          <div style={{ fontSize: '12px', color: '#666', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <Link href="/" style={{ color: '#046e82', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <Link href="/collections/all" style={{ color: '#046e82', textDecoration: 'none' }}>Catalog</Link>
            {activeCategoryObj.slug !== 'all' && (
              <>
                <span>/</span>
                <span style={{ color: '#1d1d1d', fontWeight: 600 }}>{activeCategoryObj.name}</span>
              </>
            )}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', fontWeight: 700, color: '#1d1d1d', margin: '0 0 6px 0' }}>
                {activeCategoryObj.slug === 'all' ? 'Healthcare & Medical Products Catalog' : activeCategoryObj.name}
              </h1>
              <p style={{ margin: 0, fontSize: '14px', color: '#666', maxWidth: '700px' }}>
                Over 48,000 World-Class Healthcare Products – Sourced Globally. Serving Hospitals, Surgical Clinics & Healthcare Institutions Across India.
              </p>
            </div>
            <div style={{ background: '#ffffff', border: '1px solid #dcdfe4', borderRadius: '6px', padding: '6px 14px', fontSize: '13px', color: '#444' }}>
              Showing <strong style={{ color: '#1d1d1d' }}>{filteredProducts.length}</strong> medical products{hasNext ? '+' : ''}
            </div>
          </div>

      {CATEGORY_INTRO[(activeCategoryObj.slug||"").toLowerCase()] && (
        <div style={{ display: "flex", gap: "16px", alignItems: "center", background: "#ffffff", border: "1px solid #dcdfe4", borderRadius: "6px", padding: "12px", marginTop: "16px", flexWrap: "wrap" }}>
          <img src={CATEGORY_INTRO[(activeCategoryObj.slug||"").toLowerCase()][1]} alt={activeCategoryObj.name} loading="lazy" style={{ width: "120px", height: "120px", objectFit: "contain" }} />
          <p style={{ margin: 0, fontSize: "14px", color: "#444", maxWidth: "720px", lineHeight: 1.6 }}>{CATEGORY_INTRO[(activeCategoryObj.slug||"").toLowerCase()][0]}</p>
        </div>
      )}
        </div>
      </div>

      {/* Main Catalog Body */}
      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 20px', flex: 1, width: '100%' }}>
        {/* Category Pills Bar */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '14px', marginBottom: '24px' }}>
          {CATEGORIES.map(cat => {
            const isActive = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                style={{
                  background: isActive ? '#046e82' : '#ffffff',
                  color: isActive ? '#ffffff' : '#333333',
                  border: isActive ? '1px solid #046e82' : '1px solid #d5d9de',
                  borderRadius: '24px',
                  padding: '8px 18px',
                  fontSize: '13px',
                  fontWeight: isActive ? 600 : 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  boxShadow: isActive ? '0 2px 8px rgba(4,110,130,0.25)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Filters and Search Bar */}
        <div style={{ background: '#ffffff', border: '1px solid #eaeaea', borderRadius: '10px', padding: '16px 20px', marginBottom: '28px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', flex: '1 1 300px' }}>
            <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#888' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              placeholder="Search by product name, brand, SKU or application..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px 9px 38px',
                border: '1px solid #d0d5dd',
                borderRadius: '6px',
                fontSize: '13px',
                outline: 'none',
              }}
            />
          </div>

          {/* Brand Filter & Sorting */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '13px', color: '#666', fontWeight: 500 }}>Brand:</span>
              <select
                value={selectedBrand}
                onChange={e => setSelectedBrand(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d0d5dd', fontSize: '13px', outline: 'none', background: '#fff' }}
              >
                {brands.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '13px', color: '#666', fontWeight: 500 }}>Sort By:</span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d0d5dd', fontSize: '13px', outline: 'none', background: '#fff' }}
              >
                <option value="featured">Featured Relevance</option>
                <option value="name-asc">Product Name (A-Z)</option>
                <option value="name-desc">Product Name (Z-A)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: '#ffffff', borderRadius: '10px', border: '1px solid #eaeaea' }}>
            <h3 style={{ fontSize: '18px', color: '#1d1d1d', margin: '0 0 8px 0' }}>No matching products found</h3>
            <p style={{ fontSize: '14px', color: '#666', margin: '0 0 18px 0' }}>Try changing your filter settings or search query.</p>
            <button
              onClick={() => { setSelectedCategory('all'); setSelectedBrand('All'); setSearchQuery(''); }}
              style={{ background: '#046e82', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '8px 18px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '24px' }}>
            {filteredProducts.map(product => (
              <div
                key={product.id}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e6e8eb',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
                }}
                className="catalog-product-card"
              >
                {/* Image Section */}
                <div style={{ height: '220px', position: 'relative', background: '#fbfbfb', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
                  <Link href={`/products/${product.handle}`} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', width: '100%' }}>
                    <img
                      src={product.image}
                      alt={product.name}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/cdn/shop/collections/ChatGPT_Image_Aug_13_2025_02_37_44_PM_1024x1024.png';
                      }}
                      style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', transition: 'transform 0.2s ease' }}
                      loading="lazy"
                    />
                  </Link>
                  {product.badge && (
                    <span style={{ position: 'absolute', top: '12px', left: '12px', background: '#046e82', color: '#ffffff', fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {product.badge}
                    </span>
                  )}
                  <span style={{ position: 'absolute', top: '12px', right: '12px', background: '#f1f5f9', color: '#475569', fontSize: '11px', fontWeight: 600, padding: '3px 8px', borderRadius: '4px' }}>
                    {product.brand}
                  </span>
                </div>

                {/* Content Section */}
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  {/* Category & SKU */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#046e82', fontWeight: 600 }}>{product.category}</span>
                    <span style={{ fontSize: '11px', color: '#888', fontFamily: 'monospace' }}>SKU: {product.sku}</span>
                  </div>

                  {/* Title */}
                  <Link href={`/products/${product.handle}`} style={{ textDecoration: 'none', color: '#1d1d1d', flexGrow: 1 }}>
                    <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1d1d1d', margin: '0 0 8px 0', lineHeight: 1.4 }} className="catalog-product-title">
                      {product.name}
                    </h3>
                  </Link>

                  {/* Specs */}
                  <p style={{ fontSize: '12px', color: '#555', background: '#f8fafc', padding: '6px 10px', borderRadius: '4px', margin: '0 0 10px 0', border: '1px solid #edf2f7' }}>
                    <strong>Specs:</strong> {product.specs}
                  </p>

                  {/* Certifications */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#16a34a', fontWeight: 600, marginBottom: '16px' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                      <polyline points="22 4 12 14.01 9 11.01"/>
                    </svg>
                    <span>{product.certifications}</span>
                  </div>

                  {/* D2C Buy Now + B2B Quote CTA */}
                  <div style={{ paddingTop: '14px', borderTop: '1px solid #f0f0f0' }}>
                    {/* Price display */}
                    <div style={{ marginBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                        <span style={{ fontSize: '18px', fontWeight: 800, color: '#1d1d1d' }}>
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                        {product.compareAtPrice && (
                          <span style={{ fontSize: '13px', color: '#949494', textDecoration: 'line-through' }}>
                            ₹{product.compareAtPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: '10px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginTop: '2px' }}>
                        Excl. GST / Bulk Sourcing Available
                      </span>
                    </div>
                    {/* Two CTAs: Buy Now (D2C Direct) and Get Quote (B2B) */}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleBuyNow(product)}
                        style={{
                          flex: 1,
                          background: '#046e82',
                          color: '#ffffff',
                          padding: '10px 12px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: 'none',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          transition: 'opacity 0.15s ease',
                          letterSpacing: '0.02em',
                          textTransform: 'uppercase',
                        }}
                      >
                        Buy Now
                      </button>
                      <Link
                        href={`/in/b2b-quote?product=${encodeURIComponent(product.name)}`}
                        rel="nofollow"
                        style={{
                          background: 'linear-gradient(135deg, #e99114 0%, #cf7b07 100%)',
                          color: '#ffffff',
                          padding: '10px 12px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 700,
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          boxShadow: '0 2px 6px rgba(233,145,20,0.3)',
                          transition: 'opacity 0.15s ease',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Get Quote
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {hasNext && (
          <div style={{ textAlign: 'center', marginTop: '32px' }}>
            <button
              onClick={() => fetchPage(cursor, false)}
              disabled={loading}
              style={{ background: '#046e82', color: '#fff', border: 'none', borderRadius: '6px', padding: '12px 28px', fontSize: '14px', fontWeight: 700, cursor: 'pointer' }}
            >
              {loading ? 'Loading…' : 'Load more products'}
            </button>
          </div>
        )}

        {/* Bottom B2B Custom Sourcing Banner */}
        <div style={{ marginTop: '48px', background: 'linear-gradient(135deg, #0a1b2a 0%, #042e38 100%)', borderRadius: '12px', padding: '36px 32px', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ maxWidth: '680px' }}>
            <span style={{ background: 'rgba(233,145,20,0.2)', color: '#f59e0b', fontSize: '12px', fontWeight: 700, padding: '4px 10px', borderRadius: '20px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Custom Procurement
            </span>
            <h3 style={{ fontSize: '22px', fontWeight: 700, margin: '12px 0 8px 0', color: '#ffffff' }}>
              Need a product or brand not listed in the catalog?
            </h3>
            <p style={{ fontSize: '14px', color: '#cbd5e1', margin: 0, lineHeight: 1.6 }}>
              We have direct access to over 48,000 global medical and surgical supplies. Submit your requirements list or bill of materials, and our institutional procurement team will provide a comprehensive competitive quotation.
            </p>
          </div>
          <div>
            <Link
              href="/in/b2b-quote"
              style={{
                background: '#e99114',
                color: '#ffffff',
                padding: '12px 24px',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(233,145,20,0.4)',
              }}
            >
              <span>Submit Custom RFP / BOQ</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </Link>
          </div>
        </div>
      </main>

      <Footer />

      <style>{`
        .catalog-product-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 24px rgba(0,0,0,0.08) !important;
          border-color: #cbd5e1 !important;
        }
      `}</style>
    </div>
  );
}
