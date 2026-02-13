import { NextResponse } from "next/server";

export async function POST() {

  const EXTERNAL_WEBHOOK = "https://skorp-n8n.nvznmc.easypanel.host/webhook/convite";

  try {

    const response = await fetch(EXTERNAL_WEBHOOK, {
      method: "GET", 
      headers: {
        "Content-Type": "application/json",
      },
      redirect: "manual", 
    });

    if (response.type === "opaqueredirect" || (response.status >= 300 && response.status < 400)) {
      const location = response.headers.get("location");
      
      if (location) {
        return NextResponse.json({ redirectUrl: location });
      }
    }

    if (!response.ok) {

        const text = await response.text(); 
        console.error("Erro n8n:", text);
        return NextResponse.json(
            { error: `Erro no n8n: ${response.status}` }, 
            { status: response.status }
        );
    }

    return NextResponse.json(
      { error: "O n8n não retornou um link de redirecionamento." },
      { status: 500 }
    );

  } catch (error) {
    console.error("Erro interno:", error);
    return NextResponse.json(
      { error: "Falha interna no servidor Proxy" },
      { status: 500 }
    );
  }
}