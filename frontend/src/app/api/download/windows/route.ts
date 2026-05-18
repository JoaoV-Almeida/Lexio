import { NextResponse } from "next/server";
import path from "path";
import fs from "fs";

export async function GET() {
  // In production: serve the built .exe from /dist
  const distDir  = path.join(process.cwd(), "..", "dist");
  const files    = fs.existsSync(distDir) ? fs.readdirSync(distDir) : [];
  const installer= files.find((f) => f.endsWith(".exe") && f.startsWith("Lexio"));

  if (installer) {
    const filePath = path.join(distDir, installer);
    const buffer   = fs.readFileSync(filePath);
    return new NextResponse(buffer, {
      headers: {
        "Content-Type":        "application/octet-stream",
        "Content-Disposition": `attachment; filename="${installer}"`,
        "Content-Length":      String(buffer.length),
      },
    });
  }

  // Not built yet — redirect to GitHub Releases as a fallback
  return NextResponse.redirect(
    "https://github.com/lexio-legal/lexio/releases/latest",
    { status: 302 }
  );
}
