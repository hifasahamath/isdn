import type {
  RDC, Category, Product, Promotion, Inventory, Order, OrderItem,
  Delivery, AppNotification,
} from "@/types";

// ── RDCs ──

export const RDCS: RDC[] = [
  { id: "rdc-north", name: "North RDC", province: "Northern Province", address: "12 Harbour Road, Northport", contactNumber: "555-1001" },
  { id: "rdc-south", name: "South RDC", province: "Southern Province", address: "88 Coastal Drive, Southville", contactNumber: "555-1002" },
  { id: "rdc-east", name: "East RDC", province: "Eastern Province", address: "5 Sunrise Blvd, Eastfield", contactNumber: "555-1003" },
  { id: "rdc-west", name: "West RDC", province: "Western Province", address: "22 Sunset Ave, Westbury", contactNumber: "555-1004" },
  { id: "rdc-central", name: "Central RDC", province: "Central Province", address: "1 Island Plaza, Capital City", contactNumber: "555-1000" },
];

// ── Categories ──

export const CATEGORIES: Category[] = [
  { id: "cat-food", name: "Packaged Foods", description: "Canned goods, snacks, cereals, and dry foods" },
  { id: "cat-beverage", name: "Beverages", description: "Soft drinks, juices, water, and energy drinks" },
  { id: "cat-cleaning", name: "Home Cleaning", description: "Detergents, disinfectants, and cleaning supplies" },
  { id: "cat-personal", name: "Personal Care", description: "Soaps, shampoos, toothpaste, and hygiene products" },
  { id: "cat-dairy", name: "Dairy & Chilled", description: "Milk, yoghurt, cheese, and chilled products" },
];

// ── Products ──

export const PRODUCTS: Product[] = [
  { id: "prod-001", name: "Island Corn Flakes 500g", sku: "ICF-500", categoryId: "cat-food", brand: "Island Mills", price: 4.99, description: "Crispy golden corn flakes made from locally sourced corn. High in fibre and fortified with essential vitamins.", imageUrl: "https://images.unsplash.com/photo-1517456215183-9a2c3a1f7c93?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-15T08:00:00Z", updatedAt: "2025-01-15T08:00:00Z" },
  { id: "prod-002", name: "Tropical Fruit Juice 1L", sku: "TFJ-1000", categoryId: "cat-beverage", brand: "SunBurst", price: 3.49, description: "A refreshing blend of mango, pineapple, and passion fruit. No added sugar.", imageUrl: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-15T08:00:00Z", updatedAt: "2025-01-15T08:00:00Z" },
  { id: "prod-003", name: "All-Purpose Cleaner 750ml", sku: "APC-750", categoryId: "cat-cleaning", brand: "SparkClean", price: 2.99, description: "Powerful multi-surface cleaner with antibacterial formula. Lemon scent.", imageUrl: "https://images.unsplash.com/photo-1585421514738-01798e348b17?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-15T08:00:00Z", updatedAt: "2025-01-15T08:00:00Z" },
  { id: "prod-004", name: "Coconut Shampoo 400ml", sku: "CSH-400", categoryId: "cat-personal", brand: "NaturaCare", price: 5.99, description: "Nourishing coconut oil shampoo for all hair types. Sulphate-free formula.", imageUrl: "https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-15T08:00:00Z", updatedAt: "2025-01-15T08:00:00Z" },
  { id: "prod-005", name: "Fresh Whole Milk 2L", sku: "FWM-2000", categoryId: "cat-dairy", brand: "Island Dairy", price: 4.29, description: "Farm-fresh whole milk from grass-fed cows. Pasteurised and homogenised.", imageUrl: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-15T08:00:00Z", updatedAt: "2025-01-15T08:00:00Z" },
  { id: "prod-006", name: "Canned Tuna in Brine 185g", sku: "CTB-185", categoryId: "cat-food", brand: "OceanCatch", price: 2.49, description: "Premium skipjack tuna packed in brine. Rich in omega-3 fatty acids.", imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-16T08:00:00Z", updatedAt: "2025-01-16T08:00:00Z" },
  { id: "prod-007", name: "Sparkling Water 500ml (6-pack)", sku: "SW-6PK", categoryId: "cat-beverage", brand: "PureBubble", price: 5.49, description: "Natural sparkling mineral water. Zero calories, zero sugar.", imageUrl: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-16T08:00:00Z", updatedAt: "2025-01-16T08:00:00Z" },
  { id: "prod-008", name: "Laundry Detergent 2kg", sku: "LD-2000", categoryId: "cat-cleaning", brand: "BrightWash", price: 8.99, description: "Concentrated powder detergent. Effective at low temperatures. Fresh floral scent.", imageUrl: "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-16T08:00:00Z", updatedAt: "2025-01-16T08:00:00Z" },
  { id: "prod-009", name: "Whitening Toothpaste 100ml", sku: "WT-100", categoryId: "cat-personal", brand: "BrightSmile", price: 3.29, description: "Advanced whitening formula with fluoride protection. Mint flavour.", imageUrl: "https://images.unsplash.com/photo-1559526323-cb2f2fe2591b?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-17T08:00:00Z", updatedAt: "2025-01-17T08:00:00Z" },
  { id: "prod-010", name: "Greek Yoghurt 500g", sku: "GY-500", categoryId: "cat-dairy", brand: "Island Dairy", price: 3.99, description: "Thick and creamy Greek-style yoghurt. High in protein. Plain flavour.", imageUrl: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-17T08:00:00Z", updatedAt: "2025-01-17T08:00:00Z" },
  { id: "prod-011", name: "Instant Noodles (5-pack)", sku: "IN-5PK", categoryId: "cat-food", brand: "QuickMeal", price: 2.99, description: "Ready in 3 minutes. Comes in chicken, beef, and vegetable flavours.", imageUrl: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-18T08:00:00Z", updatedAt: "2025-01-18T08:00:00Z" },
  { id: "prod-012", name: "Energy Drink 250ml (4-pack)", sku: "ED-4PK", categoryId: "cat-beverage", brand: "VoltBoost", price: 6.99, description: "High-caffeine energy drink with B-vitamins and taurine.", imageUrl: "https://images.unsplash.com/photo-1622543925917-763c34d1a86e?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-18T08:00:00Z", updatedAt: "2025-01-18T08:00:00Z" },
  { id: "prod-013", name: "Dish Soap Lemon 500ml", sku: "DSL-500", categoryId: "cat-cleaning", brand: "SparkClean", price: 1.99, description: "Cuts through grease with powerful lemon formula. Gentle on hands.", imageUrl: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-19T08:00:00Z", updatedAt: "2025-01-19T08:00:00Z" },
  { id: "prod-014", name: "Body Lotion Aloe Vera 300ml", sku: "BLA-300", categoryId: "cat-personal", brand: "NaturaCare", price: 4.49, description: "Moisturising body lotion with pure aloe vera extract. For all skin types.", imageUrl: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-19T08:00:00Z", updatedAt: "2025-01-19T08:00:00Z" },
  { id: "prod-015", name: "Cheddar Cheese Block 250g", sku: "CCB-250", categoryId: "cat-dairy", brand: "Island Dairy", price: 5.49, description: "Aged cheddar cheese with rich, sharp flavour. Perfect for sandwiches and cooking.", imageUrl: "https://images.unsplash.com/photo-1618164436241-4473940d1f5c?w=400&h=400&fit=crop", isActive: true, createdAt: "2025-01-20T08:00:00Z", updatedAt: "2025-01-20T08:00:00Z" },
];

// ── Promotions ──

export const PROMOTIONS: Promotion[] = [
  { id: "promo-001", title: "Summer Beverage Sale", description: "20% off all beverages this month!", productIds: ["prod-002", "prod-007", "prod-012"], discountType: "percentage", discountValue: 20, startsAt: "2026-03-01T00:00:00Z", endsAt: "2026-03-31T23:59:59Z", isActive: true },
  { id: "promo-002", title: "Buy More Save More", description: "$1 off Instant Noodles 5-pack", productIds: ["prod-011"], discountType: "fixed", discountValue: 1.00, startsAt: "2026-03-10T00:00:00Z", endsAt: "2026-04-10T23:59:59Z", isActive: true },
  { id: "promo-003", title: "Dairy Week Special", description: "15% off all dairy products", productIds: ["prod-005", "prod-010", "prod-015"], discountType: "percentage", discountValue: 15, startsAt: "2026-03-14T00:00:00Z", endsAt: "2026-03-21T23:59:59Z", isActive: true },
];

// ── Inventory (sample per-RDC) ──

function generateInventory(): Inventory[] {
  const inv: Inventory[] = [];
  for (const rdc of RDCS) {
    for (const product of PRODUCTS) {
      inv.push({
        id: `inv-${rdc.id}-${product.id}`,
        productId: product.id,
        rdcId: rdc.id,
        quantityAvailable: Math.floor(Math.random() * 200) + 10,
        reorderLevel: 20,
        updatedAt: "2026-03-14T08:00:00Z",
      });
    }
  }
  return inv;
}

export const INVENTORY: Inventory[] = generateInventory();

// ── Sample Orders ──

export const ORDERS: Order[] = [
  {
    id: "ord-001", customerId: "cust-001", customerName: "Pat Williams", customerEmail: "customer@isdn.com",
    rdcId: "rdc-central", status: "delivered", subtotal: 16.46, discount: 0, deliveryFee: 5.00, total: 21.46,
    paymentStatus: "paid", deliveryStatus: "delivered", deliveryAddress: "45 Retail Lane, Capital City",
    estimatedDeliveryDate: "2026-03-10T12:00:00Z", createdAt: "2026-03-08T10:00:00Z", updatedAt: "2026-03-10T14:00:00Z",
  },
  {
    id: "ord-002", customerId: "cust-001", customerName: "Pat Williams", customerEmail: "customer@isdn.com",
    rdcId: "rdc-north", status: "processing", subtotal: 23.96, discount: 1.00, deliveryFee: 5.00, total: 27.96,
    paymentStatus: "paid", deliveryStatus: "pending", deliveryAddress: "12 Market St, Northport",
    estimatedDeliveryDate: "2026-03-16T12:00:00Z", createdAt: "2026-03-13T09:00:00Z", updatedAt: "2026-03-13T09:00:00Z",
  },
  {
    id: "ord-003", customerId: "cust-001", customerName: "Pat Williams", customerEmail: "customer@isdn.com",
    rdcId: "rdc-east", status: "pending", subtotal: 8.98, discount: 0, deliveryFee: 5.00, total: 13.98,
    paymentStatus: "unpaid", deliveryStatus: "pending", deliveryAddress: "5 Sunrise Blvd, Eastfield",
    estimatedDeliveryDate: "2026-03-18T12:00:00Z", createdAt: "2026-03-14T07:00:00Z", updatedAt: "2026-03-14T07:00:00Z",
  },
];

export const ORDER_ITEMS: OrderItem[] = [
  { id: "oi-001", orderId: "ord-001", productId: "prod-001", productName: "Island Corn Flakes 500g", quantity: 2, unitPrice: 4.99, lineTotal: 9.98 },
  { id: "oi-002", orderId: "ord-001", productId: "prod-006", productName: "Canned Tuna in Brine 185g", quantity: 1, unitPrice: 2.49, lineTotal: 2.49 },
  { id: "oi-003", orderId: "ord-001", productId: "prod-010", productName: "Greek Yoghurt 500g", quantity: 1, unitPrice: 3.99, lineTotal: 3.99 },
  { id: "oi-004", orderId: "ord-002", productId: "prod-002", productName: "Tropical Fruit Juice 1L", quantity: 2, unitPrice: 3.49, lineTotal: 6.98 },
  { id: "oi-005", orderId: "ord-002", productId: "prod-011", productName: "Instant Noodles (5-pack)", quantity: 2, unitPrice: 2.99, lineTotal: 5.98 },
  { id: "oi-006", orderId: "ord-002", productId: "prod-008", productName: "Laundry Detergent 2kg", quantity: 1, unitPrice: 8.99, lineTotal: 8.99 },
  { id: "oi-007", orderId: "ord-003", productId: "prod-003", productName: "All-Purpose Cleaner 750ml", quantity: 2, unitPrice: 2.99, lineTotal: 5.98 },
  { id: "oi-008", orderId: "ord-003", productId: "prod-011", productName: "Instant Noodles (5-pack)", quantity: 1, unitPrice: 2.99, lineTotal: 2.99 },
];

// ── Sample Deliveries ──

export const DELIVERIES: Delivery[] = [
  {
    id: "del-001", orderId: "ord-001", rdcId: "rdc-central", driverId: "drv-001", driverName: "Marcus Bennett",
    vehicleNumber: "ISL-4521", deliveryStatus: "delivered", currentLat: 18.0179, currentLng: -76.8099,
    eta: "2026-03-10T12:00:00Z", proofImageUrl: "", notes: "Delivered to front desk",
    createdAt: "2026-03-09T08:00:00Z", updatedAt: "2026-03-10T14:00:00Z",
  },
];

// ── Sample Notifications ──

export const NOTIFICATIONS: AppNotification[] = [
  { id: "notif-001", userId: "cust-001", title: "Order Delivered", message: "Your order #ord-001 has been delivered.", type: "delivery", isRead: true, createdAt: "2026-03-10T14:00:00Z" },
  { id: "notif-002", userId: "cust-001", title: "Order Confirmed", message: "Your order #ord-002 has been confirmed and is being processed.", type: "order", isRead: false, createdAt: "2026-03-13T09:15:00Z" },
  { id: "notif-003", userId: "cust-001", title: "New Promotion!", message: "Summer Beverage Sale — 20% off all beverages this month!", type: "system", isRead: false, createdAt: "2026-03-01T00:00:00Z" },
];

// ── Helper functions ──

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function getProductsByCategory(categoryId: string): Product[] {
  return PRODUCTS.filter((p) => p.categoryId === categoryId && p.isActive);
}

export function getActivePromotionsForProduct(productId: string): Promotion[] {
  const now = new Date().toISOString();
  return PROMOTIONS.filter(
    (p) => p.isActive && p.productIds.includes(productId) && p.startsAt <= now && p.endsAt >= now
  );
}

export function getDiscountedPrice(product: Product): { original: number; discounted: number | null; promotion: Promotion | null } {
  const promos = getActivePromotionsForProduct(product.id);
  if (promos.length === 0) return { original: product.price, discounted: null, promotion: null };

  // Apply best discount
  let best = product.price;
  let bestPromo: Promotion | null = null;
  for (const promo of promos) {
    const price = promo.discountType === "percentage"
      ? product.price * (1 - promo.discountValue / 100)
      : product.price - promo.discountValue;
    if (price < best) {
      best = Math.max(0, price);
      bestPromo = promo;
    }
  }

  return { original: product.price, discounted: best < product.price ? Number(best.toFixed(2)) : null, promotion: bestPromo };
}

export function getInventoryForProduct(productId: string, rdcId?: string): Inventory[] {
  return INVENTORY.filter((i) => i.productId === productId && (!rdcId || i.rdcId === rdcId));
}

export function getRdcById(id: string): RDC | undefined {
  return RDCS.find((r) => r.id === id);
}
