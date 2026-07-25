const DIFY_API_URL = import.meta.env.VITE_DIFY_API_URL;
const DIFY_API_KEY = import.meta.env.VITE_DIFY_API_KEY;

export class DifyApiError extends Error {}

type ChatMessagesResponse = {
  answer: string;
};

export async function sendChatMessage(query: string, user: string): Promise<string> {
  if (!DIFY_API_URL || !DIFY_API_KEY) {
    throw new DifyApiError(
      'Dify APIの設定が見つかりません。.envのVITE_DIFY_API_URL / VITE_DIFY_API_KEYを確認してください。'
    );
  }

  let response: Response;
  try {
    response = await fetch(`${DIFY_API_URL}/chat-messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${DIFY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: {},
        query,
        response_mode: 'blocking',
        user,
      }),
    });
  } catch {
    throw new DifyApiError('Dify APIに接続できませんでした。ネットワーク状況を確認してください。');
  }

  if (!response.ok) {
    let detail = '';
    try {
      const body = await response.json();
      detail = body?.message ?? '';
    } catch {
      // response body was not JSON; ignore and use status-based message
    }
    throw new DifyApiError(
      detail || `Dify APIがエラーを返しました（ステータス: ${response.status}）。`
    );
  }

  const data = (await response.json()) as ChatMessagesResponse;
  return data.answer;
}
