// Renders a certificate to a canvas and triggers a PNG download.
// Uses web-safe serif fonts rather than the app's Google Fonts — avoids any risk of
// drawing before a custom font finishes loading, and reads as more "certificate-like" anyway.
export const downloadCertificate = ({ name, badge, points, verifiedCount }) => {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = "#ECEFE9";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Borders
  ctx.strokeStyle = badge.hex;
  ctx.lineWidth = 10;
  ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);
  ctx.strokeStyle = "#1B1E1C";
  ctx.lineWidth = 2;
  ctx.strokeRect(50, 50, canvas.width - 100, canvas.height - 100);

  ctx.textAlign = "center";

  // Brand
  ctx.fillStyle = "#1B1E1C";
  ctx.font = "bold 28px Georgia, 'Times New Roman', serif";
  ctx.fillText("CITYFIX", canvas.width / 2, 130);
  ctx.fillStyle = "#888C82";
  ctx.font = "14px Georgia, 'Times New Roman', serif";
  ctx.fillText("CIVIC RECOGNITION PROGRAM", canvas.width / 2, 155);

  // Title
  ctx.fillStyle = "#1B1E1C";
  ctx.font = "bold 42px Georgia, 'Times New Roman', serif";
  ctx.fillText("Certificate of Civic Recognition", canvas.width / 2, 240);

  ctx.font = "20px Georgia, 'Times New Roman', serif";
  ctx.fillText("This certifies that", canvas.width / 2, 300);

  // Name
  ctx.fillStyle = badge.hex;
  ctx.font = "italic bold 56px Georgia, 'Times New Roman', serif";
  ctx.fillText(name, canvas.width / 2, 380);

  // Body
  ctx.fillStyle = "#1B1E1C";
  ctx.font = "20px Georgia, 'Times New Roman', serif";
  ctx.fillText("has contributed to a cleaner, safer city through", canvas.width / 2, 440);
  ctx.fillText(
    `${verifiedCount} verified report${verifiedCount === 1 ? "" : "s"} on CityFix`,
    canvas.width / 2,
    470
  );

  // Badge tier
  ctx.fillStyle = badge.hex;
  ctx.font = "bold 30px Georgia, 'Times New Roman', serif";
  ctx.fillText(badge.name.toUpperCase(), canvas.width / 2, 540);

  ctx.fillStyle = "#888C82";
  ctx.font = "16px Georgia, 'Times New Roman', serif";
  ctx.fillText(`${points} points earned`, canvas.width / 2, 570);

  // Date + signature line
  const date = new Date().toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  ctx.fillStyle = "#1B1E1C";
  ctx.font = "16px Georgia, 'Times New Roman', serif";
  ctx.fillText(date, canvas.width / 2, 680);

  ctx.strokeStyle = "#888C82";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 100, 700);
  ctx.lineTo(canvas.width / 2 + 100, 700);
  ctx.stroke();

  ctx.fillStyle = "#888C82";
  ctx.font = "12px Georgia, 'Times New Roman', serif";
  ctx.fillText("Date issued", canvas.width / 2, 720);

  const link = document.createElement("a");
  link.download = `CityFix-Certificate-${name.replace(/\s+/g, "-")}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
};
