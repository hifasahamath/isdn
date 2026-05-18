import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import type { Order, OrderItem } from "@/types";
import { getRdcById } from "@/data/seedData";

export async function generateInvoicePdf(order: Order, items: OrderItem[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();

  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  const blue = rgb(0.18, 0.35, 0.58);
  const black = rgb(0, 0, 0);
  const gray = rgb(0.45, 0.45, 0.45);
  const lightGray = rgb(0.92, 0.92, 0.92);

  let y = height - 50;
  const margin = 50;
  const contentWidth = width - margin * 2;

  // Header
  page.drawText("ISDN", { x: margin, y, font: fontBold, size: 24, color: blue });
  page.drawText("INVOICE", { x: width - margin - fontBold.widthOfTextAtSize("INVOICE", 20), y, font: fontBold, size: 20, color: blue });
  y -= 16;
  page.drawText("IslandLink Sales Distribution Network", { x: margin, y, font: fontRegular, size: 9, color: gray });
  y -= 30;

  // Divider
  page.drawRectangle({ x: margin, y, width: contentWidth, height: 2, color: blue });
  y -= 25;

  // Invoice info
  const rdc = getRdcById(order.rdcId);
  const infoLeft = [
    { label: "Invoice #", value: order.id.toUpperCase() },
    { label: "Date", value: new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) },
    { label: "Payment Status", value: order.paymentStatus.toUpperCase() },
  ];
  const infoRight = [
    { label: "Customer", value: order.customerName },
    { label: "Email", value: order.customerEmail },
    { label: "RDC", value: rdc?.name ?? order.rdcId },
  ];

  for (let i = 0; i < infoLeft.length; i++) {
    page.drawText(infoLeft[i].label + ":", { x: margin, y: y - i * 16, font: fontBold, size: 9, color: gray });
    page.drawText(infoLeft[i].value, { x: margin + 95, y: y - i * 16, font: fontRegular, size: 9, color: black });
  }
  for (let i = 0; i < infoRight.length; i++) {
    page.drawText(infoRight[i].label + ":", { x: width / 2 + 20, y: y - i * 16, font: fontBold, size: 9, color: gray });
    page.drawText(infoRight[i].value, { x: width / 2 + 95, y: y - i * 16, font: fontRegular, size: 9, color: black });
  }
  y -= 16 * infoLeft.length + 15;

  // Delivery address
  page.drawText("Delivery Address:", { x: margin, y, font: fontBold, size: 9, color: gray });
  page.drawText(order.deliveryAddress, { x: margin + 95, y, font: fontRegular, size: 9, color: black });
  y -= 30;

  // Table header
  const colX = [margin, margin + 40, margin + 280, margin + 340, margin + 410];
  const headers = ["#", "Product", "Qty", "Unit Price", "Total"];

  page.drawRectangle({ x: margin, y: y - 3, width: contentWidth, height: 18, color: blue });
  headers.forEach((h, i) => {
    page.drawText(h, { x: colX[i], y: y, font: fontBold, size: 9, color: rgb(1, 1, 1) });
  });
  y -= 22;

  // Items
  items.forEach((item, idx) => {
    if (idx % 2 === 0) {
      page.drawRectangle({ x: margin, y: y - 3, width: contentWidth, height: 16, color: lightGray });
    }
    page.drawText(String(idx + 1), { x: colX[0], y, font: fontRegular, size: 9, color: black });
    const name = item.productName.length > 35 ? item.productName.slice(0, 35) + "…" : item.productName;
    page.drawText(name, { x: colX[1], y, font: fontRegular, size: 9, color: black });
    page.drawText(String(item.quantity), { x: colX[2], y, font: fontRegular, size: 9, color: black });
    page.drawText(`Rs ${item.unitPrice.toFixed(2)}`, { x: colX[3], y, font: fontRegular, size: 9, color: black });
    page.drawText(`Rs ${item.lineTotal.toFixed(2)}`, { x: colX[4], y, font: fontRegular, size: 9, color: black });
    y -= 18;
  });

  y -= 10;
  page.drawRectangle({ x: margin, y, width: contentWidth, height: 1, color: gray });
  y -= 20;

  // Totals
  const totals = [
    { label: "Subtotal", value: `Rs ${order.subtotal.toFixed(2)}` },
    ...(order.discount > 0 ? [{ label: "Discount", value: `-Rs ${order.discount.toFixed(2)}` }] : []),
    { label: "Delivery Fee", value: `Rs ${order.deliveryFee.toFixed(2)}` },
  ];
  totals.forEach((t) => {
    page.drawText(t.label, { x: colX[3], y, font: fontRegular, size: 9, color: gray });
    page.drawText(t.value, { x: colX[4], y, font: fontRegular, size: 9, color: black });
    y -= 16;
  });

  // Grand total
  page.drawRectangle({ x: colX[3] - 5, y: y - 2, width: contentWidth - (colX[3] - margin) + 5, height: 20, color: blue });
  page.drawText("TOTAL", { x: colX[3], y: y + 2, font: fontBold, size: 10, color: rgb(1, 1, 1) });
  page.drawText(`Rs ${order.total.toFixed(2)}`, { x: colX[4], y: y + 2, font: fontBold, size: 10, color: rgb(1, 1, 1) });
  y -= 50;

  // Footer
  page.drawRectangle({ x: margin, y: 40, width: contentWidth, height: 1, color: lightGray });
  page.drawText("IslandLink Sales Distribution Network — Island-wide wholesale distribution", {
    x: margin, y: 28, font: fontRegular, size: 7, color: gray,
  });
  page.drawText(`Generated on ${new Date().toLocaleDateString("en-GB")}`, {
    x: width - margin - 120, y: 28, font: fontRegular, size: 7, color: gray,
  });

  return doc.save();
}

export function downloadPdf(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
