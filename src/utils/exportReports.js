import Papa from "papaparse";
import { jsPDF } from "jspdf";
import { formatCurrency } from "./formatCurrency";

const sorted = (transactions) =>
  [...transactions].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
};

export function exportTransactionsCSV(
  transactions,
  categories,
  currency = "IDR",
  filename = "balanceku-transactions.csv",
) {
  const rows = sorted(transactions).map((item) => ({
    Date: item.date || "",
    Description: item.title || "",
    Type: item.type === "income" ? "Income" : "Expense",
    Category:
      categories.find((category) => category.id === item.categoryId)?.name ||
      "Uncategorized",
    Amount: Number(item.amount) || 0,
    Currency: item.currency || currency,
    Note: item.note || "",
  }));
  const csv = Papa.unparse(rows, { quotes: true, newline: "\r\n" });
  downloadBlob(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }),
    filename,
  );
}

export function exportFinancialPDF(transactions, categories, currency = "IDR") {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const rows = sorted(transactions);
  const income = rows
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const expenses = rows
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const balance = income - expenses;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const left = 15;
  const right = pageWidth - 15;
  const tableWidth = right - left;
  const columns = [left, left + 27, left + 83, left + 112, right];
  const money = (amount) => formatCurrency(amount, currency);
  const dateLabel = (date) => {
    if (!date) return "-";
    const parsed = new Date(`${date}T00:00:00`);
    return Number.isNaN(parsed.getTime())
      ? date
      : parsed.toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  const drawHeader = (continued = false) => {
    doc.setFillColor(120, 131, 106);
    doc.rect(0, 0, pageWidth, 38, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(19);
    doc.text("BalanceKu", left, 17);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      continued
        ? "TRANSACTION REPORT · CONTINUED"
        : "PERSONAL FINANCE · TRANSACTION REPORT",
      left,
      25,
    );
    doc.text(
      `Generated ${new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}`,
      right,
      25,
      { align: "right" },
    );
    doc.setTextColor(37, 39, 34);
  };
  const drawFooter = () => {
    doc.setDrawColor(232, 231, 225);
    doc.line(left, pageHeight - 13, right, pageHeight - 13);
    doc.setFontSize(8);
    doc.setTextColor(135, 137, 129);
    doc.text("BalanceKu · Your money, in balance.", left, pageHeight - 8);
    doc.text(`Page ${doc.internal.getNumberOfPages()}`, right, pageHeight - 8, {
      align: "right",
    });
  };
  const drawTableHeading = (y) => {
    doc.setFillColor(245, 245, 241);
    doc.roundedRect(left, y - 6, tableWidth, 10, 1.5, 1.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(90, 94, 84);
    doc.text("DATE", columns[0] + 2, y);
    doc.text("DESCRIPTION", columns[1] + 2, y);
    doc.text("CATEGORY", columns[2] + 2, y);
    doc.text("AMOUNT", columns[4] - 2, y, { align: "right" });
    doc.setFont("helvetica", "normal");
    return y + 9;
  };

  drawHeader();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Financial overview", left, 51);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(130, 132, 124);
  doc.text(`${rows.length} transactions included`, left, 57);

  const boxY = 64;
  const gap = 4;
  const boxW = (tableWidth - gap * 2) / 3;
  const summary = [
    { label: "TOTAL INCOME", value: money(income), color: [102, 134, 107] },
    { label: "TOTAL EXPENSES", value: money(expenses), color: [196, 123, 114] },
    { label: "NET BALANCE", value: money(balance), color: [120, 131, 106] },
  ];
  summary.forEach((item, index) => {
    const x = left + index * (boxW + gap);
    doc.setFillColor(249, 249, 246);
    doc.setDrawColor(234, 233, 229);
    doc.roundedRect(x, boxY, boxW, 24, 2, 2, "FD");
    doc.setFontSize(7);
    doc.setTextColor(130, 132, 124);
    doc.text(item.label, x + 4, boxY + 7);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...item.color);
    const value = doc.splitTextToSize(item.value, boxW - 8)[0];
    doc.text(value, x + 4, boxY + 17);
    doc.setFont("helvetica", "normal");
  });

  doc.setTextColor(37, 39, 34);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Transactions", left, 101);
  let y = drawTableHeading(111);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);

  if (!rows.length) {
    doc.setTextColor(135, 137, 129);
    doc.text("No transactions to display.", left + 2, y + 5);
  }

  rows.forEach((item, index) => {
    const category =
      categories.find((entry) => entry.id === item.categoryId)?.name ||
      "Uncategorized";
    const description = doc.splitTextToSize(item.title || "-", 51);
    const categoryLines = doc.splitTextToSize(category, 25);
    const lineCount = Math.max(description.length, categoryLines.length, 1);
    const rowHeight = Math.max(9, lineCount * 4 + 4);
    if (y + rowHeight > pageHeight - 19) {
      drawFooter();
      doc.addPage();
      drawHeader(true);
      y = drawTableHeading(51);
    }
    if (index % 2 === 1) {
      doc.setFillColor(250, 250, 248);
      doc.rect(left, y - 5, tableWidth, rowHeight, "F");
    }
    doc.setTextColor(90, 92, 85);
    doc.text(dateLabel(item.date), columns[0] + 2, y);
    doc.setTextColor(37, 39, 34);
    doc.text(description, columns[1] + 2, y);
    doc.setTextColor(110, 112, 104);
    doc.text(categoryLines, columns[2] + 2, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(
      ...(item.type === "income" ? [102, 134, 107] : [65, 67, 61]),
    );
    const amount = `${item.type === "income" ? "+" : "-"} ${money(item.amount)}`;
    doc.text(amount, columns[4] - 2, y, { align: "right", maxWidth: 38 });
    doc.setFont("helvetica", "normal");
    y += rowHeight;
    doc.setDrawColor(238, 237, 232);
    doc.line(left, y - 3, right, y - 3);
  });
  drawFooter();
  doc.save("balanceku-financial-report.pdf");
}
