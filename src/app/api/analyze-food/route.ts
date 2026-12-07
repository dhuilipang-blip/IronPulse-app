export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim()
    if (!apiKey) {
      return NextResponse.json({ error: 'Falta configurar GEMINI_API_KEY' }, { status: 500 })
    }

    const body = await req.json()
    const imageBase64: string = body.imageBase64 || ''
    const mimeType: string = body.mimeType || 'image/jpeg'

    if (!imageBase64) {
      return NextResponse.json({ error: 'No se recibió ninguna imagen' }, { status: 400 })
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/[\w+.-]+;base64,/, '')

    const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`)
    const listData = await listRes.json()
    const validModel = (listData.models || []).find(
      (m: any) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent') &&
        m.name.includes('flash') &&
        !m.name.includes('thinking') &&
        !m.name.includes('tts') &&
        !m.name.includes('image')
    )?.name || 'models/gemini-2.0-flash'

    const prompt = `Eres un nutricionista deportivo experto. Analiza la comida que aparece en esta fotografía, estima las porciones visibles y responde ÚNICAMENTE con un objeto JSON válido (sin markdown, sin comillas invertidas, sin texto adicional) con esta estructura exacta:
{
  "name": "Nombre descriptivo del plato y porción estimada en español",
  "calories": 520,
  "protein": 38,
  "carbs": 45,
  "fat": 16,
  "confidence": "alta"
}`

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/${validModel}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: cleanBase64 } },
            ],
          }],
          generationConfig: { temperature: 0.2 },
        }),
      }
    )

    const data = await res.json()
    if (!res.ok) {
      console.error('GEMINI_FOOD_ERROR:', JSON.stringify(data))
      return NextResponse.json({ error: data?.error?.message || 'Error de Gemini' }, { status: 500 })
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    const jsonMatch = rawText.match(/\{[\s\S]*\}/)
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : rawText)

    return NextResponse.json({
      name: String(parsed.name || 'Comida detectada'),
      calories: Math.round(Number(parsed.calories) || 0),
      protein: Math.round(Number(parsed.protein) || 0),
      carbs: Math.round(Number(parsed.carbs) || 0),
      fat: Math.round(Number(parsed.fat) || 0),
    })
  } catch (e) {
    console.error('ANALYZE_FOOD_EXCEPTION:', e)
    return NextResponse.json({ error: 'Error procesando la fotografía de la comida' }, { status: 500 })
  }
}
