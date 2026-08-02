import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { name, phone, message } = await request.json();

    if (!name || !phone || !message) {
      return NextResponse.json(
        { success: false, message: "Name, phone and message are required." },
        { status: 422 }
      );
    }

    console.log("New Laloona contact message:", { name, phone, message });

    return NextResponse.json(
      {
        success: true,
        message: "Thank you. Our team will contact you shortly.",
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Contact form failed.";
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
