import { NextResponse } from "next/server";

// IMPORTANTE: Agora exportamos a função GET, não POST
export async function POST() {
  // Mantemos POST aqui para o Frontend chamar, mas internamente chamamos GET no n8n
  const EXTERNAL_WEBHOOK = "https://skorp-n8n.nvznmc.easypanel.host/webhook/convite";

  try {
    // Mudamos method para GET conforme sua imagem do n8n
    const response = await fetch(EXTERNAL_WEBHOOK, {
      method: "GET", 
      headers: {
        "Content-Type": "application/json",
      },
      redirect: "manual", // Impede o servidor de seguir o link automaticamente
    });

    // Verifica se houve redirecionamento (Status 302, 301, 307)
    if (response.type === "opaqueredirect" || (response.status >= 300 && response.status < 400)) {
      const location = response.headers.get("location");
      
      if (location) {
        return NextResponse.json({ redirectUrl: location });
      }
    }

    // Se o n8n respondeu OK mas sem redirecionar (erro de lógica)
    if (!response.ok) {
        // Tenta ler erro do n8n se houver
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