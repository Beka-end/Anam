// api/avatar.js — выдаёт браузеру короткоживущий токен на сессию с живым лицом.
// Ключ Anam остаётся здесь. В переменные Vercel добавьте:
//   ANAM_API_KEY    — ключ из кабинета anam.ai
//   ANAM_AVATAR_ID  — id аватара, который вы сделали из фото в их лаборатории
//   ANAM_VOICE_ID   — id голоса
//   ANAM_LLM_ID     — необязательно, id модели-мозга на их стороне

const ZNANIYA = `
WeAgent — платформа, где бизнес за 15 минут собирает AI-сотрудника с живым лицом
и ставит его на свой сайт. Казахстан, Алматы.

Тарифы в месяц: Старт 49 000 ₸ (1 агент, 200 минут лица, база до 50 МБ).
Бизнес 149 000 ₸ (3 агента, 800 минут, база до 1 ГБ, Google Диск, свой домен,
сверх пакета 220 ₸/мин). Компания от 490 000 ₸ по договору, данные хранятся в Казахстане.
Со своим ключом OpenAI/Anthropic/Google — минус 20%. Первые 30 минут бесплатно.

Как собирается: фото анфас, загрузка прайсов и документов, одна строка кода на сайт.
Языки: казахский, русский, английский. Оплата Kaspi, картой, по счёту.
`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Только POST' });
  if (!process.env.ANAM_API_KEY) {
    return res.status(500).json({ error: 'Не задан ANAM_API_KEY' });
  }

  const persona = {
    name: 'Айгерим',
    avatarId: process.env.ANAM_AVATAR_ID,
    voiceId: process.env.ANAM_VOICE_ID,
    systemPrompt: `[СТИЛЬ] Говори живой речью, без списков и форматирования.
Короткие фразы, иногда пауза через '...'. Отвечай на языке собеседника.
[РОЛЬ] Ты Айгерим, консультант платформы WeAgent.
Говоришь только по базе знаний ниже. Чего в ней нет — честно скажи,
что уточнишь у менеджера, и попроси телефон.
[БАЗА ЗНАНИЙ] ${ZNANIYA}`
  };
  if (process.env.ANAM_LLM_ID) persona.llmId = process.env.ANAM_LLM_ID;

  try {
    const r = await fetch('https://api.anam.ai/v1/auth/session-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.ANAM_API_KEY}`
      },
      body: JSON.stringify({ personaConfig: persona })
    });

    if (!r.ok) {
      const t = await r.text();
      console.error('Anam error', r.status, t);
      return res.status(502).json({ error: 'Аватар недоступен' });
    }

    const data = await r.json();
    return res.status(200).json({ sessionToken: data.sessionToken });

  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Сбой на сервере' });
  }
}
