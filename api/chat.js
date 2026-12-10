export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Método no permitido"
    });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.status(503).json({
      error: "Falta configurar la clave de IA en el servidor."
    });
  }

  const { message, module = "general" } = req.body || {};

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      error: "Escribe un mensaje válido."
    });
  }

  try {
    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-6.2-astra",
          instructions:
            "Eres NEXA AI, un asistente útil, claro y responsable. " +
            "Responde en español cuando el usuario escriba en español. " +
            "El módulo actual es: " + String(module) + ".",
          input: message.trim(),
          max_output_tokens: 800
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Error de OpenAI:", data);
      return res.status(502).json({
        error: "El servicio de IA no pudo procesar la solicitud."
      });
    }

    const answer = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    if (!answer) {
      return res.status(502).json({
        error: "La IA no devolvió una respuesta."
      });
    }

    return res.status(200).json({ answer });

  } catch (error) {
    console.error("Error del servidor:", error);

    return res.status(500).json({
      error: "Error interno al conectar con NEXA."
    });
  }
}
