import { VertexAI } from '@google-cloud/vertexai';
import { config } from './config';
import { truncate } from './utils';

let _client: VertexAI | null = null;

function getClient() {
  if (!_client) {
    _client = new VertexAI({
      project: config.gcp.projectId,
      location: config.gcp.location,
      googleAuthOptions: {
        keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
        scopes: ['https://www.googleapis.com/auth/cloud-platform'],
      },
    });
  }
  return _client;
}

export interface GeminiAnalysis {
  companyName: string;
  isFreelance: boolean;
  requirements: string;
}

export async function analyzeJobPage(snippet: string, url: string): Promise<GeminiAnalysis> {
  const client = getClient();
  const model = client.preview.getGenerativeModel({ model: config.gcp.geminiModelId });

  const prompt = `以下の求人ページの情報から、JSON形式で情報を抽出してください。

[CONTENT]
URL: ${url}
テキスト: ${truncate(snippet, 2000)}
[/CONTENT]

以下の形式でJSONのみを返してください（マークダウン不要）:
{"companyName":"会社名または空文字","isFreelance":true/false,"requirements":"業務委託要件の要約（100文字以内）"}

isFreelanceはtrue=業務委託案件、false=正社員・アルバイト等の非業務委託案件。
会社名が特定できない場合はcompanyNameを空文字にすること。`;

  const result = await model.generateContent(prompt);
  const text = result.response.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
  const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
  const parsed = JSON.parse(cleaned);
  return {
    companyName: parsed.companyName ?? '',
    isFreelance: parsed.isFreelance ?? false,
    requirements: parsed.requirements ?? '',
  };
}

export interface GeminiContactInfo {
  officialSite: string;
  phone: string;
  email: string;
}

export async function extractContactInfo(pageText: string): Promise<GeminiContactInfo> {
  const client = getClient();
  const model = client.preview.getGenerativeModel({ model: config.gcp.geminiModelId });

  const prompt = `以下のWebページテキストから連絡先情報をJSON形式で抽出してください。

[CONTENT]
${truncate(pageText, 3000)}
[/CONTENT]

以下の形式でJSONのみを返してください（マークダウン不要）:
{"officialSite":"公式サイトURL（https://...）または空文字","phone":"電話番号または空文字","email":"メールアドレスまたは空文字"}

電話番号は日本の形式（例：03-1234-5678）で。見つからない場合は空文字。`;

  const result = await model.generateContent(prompt);
  const text = result.response.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
  const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
  const parsed = JSON.parse(cleaned);
  return {
    officialSite: parsed.officialSite ?? '',
    phone: parsed.phone ?? '',
    email: parsed.email ?? '',
  };
}
