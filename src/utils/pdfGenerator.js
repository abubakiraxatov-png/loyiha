import { jsPDF } from "jspdf";

/**
 * Generates a real downloadable PDF with Cyrillic + Latin support
 * by rendering clean typography onto an HTML5 Canvas and embedding it into jsPDF.
 */
export function downloadPdfDocument({ filename, title, subtitle, lines }) {
  const canvas = document.createElement("canvas");
  const width = 1240;
  const height = 1754; // A4 @ 150 DPI
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // Top accent bar
  ctx.fillStyle = "#059669";
  ctx.fillRect(0, 0, width, 16);

  // Header
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 40px Inter, Segoe UI, Arial, sans-serif";
  ctx.fillText(title, 80, 100);

  ctx.fillStyle = "#64748b";
  ctx.font = "24px Inter, Segoe UI, Arial, sans-serif";
  ctx.fillText(subtitle, 80, 145);

  // Divider
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 175);
  ctx.lineTo(width - 80, 175);
  ctx.stroke();

  // Body lines
  let y = 235;
  ctx.fillStyle = "#1e293b";
  ctx.font = "25px Inter, Segoe UI, Arial, sans-serif";

  for (const line of lines) {
    if (y > height - 100) break;
    ctx.fillText(line, 80, y);
    y += 42;
  }

  // Footer
  ctx.fillStyle = "#94a3b8";
  ctx.font = "20px Inter, Segoe UI, Arial, sans-serif";
  ctx.fillText("KitobRus — Rus tili darsliklari do'koni va PDF kutubxonasi", 80, height - 55);

  const imgData = canvas.toDataURL("image/png");
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "px",
    format: [width, height]
  });

  doc.addImage(imgData, "PNG", 0, 0, width, height);
  doc.save(filename);
}
