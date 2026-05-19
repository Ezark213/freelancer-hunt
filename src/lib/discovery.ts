import { SearchServiceClient } from '@google-cloud/discoveryengine';
import { config } from './config';

let _client: SearchServiceClient | null = null;

function getClient() {
  if (!_client) {
    _client = new SearchServiceClient({
      keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    });
  }
  return _client;
}

export interface SearchResult {
  url: string;
  snippet: string;
  title: string;
}

export async function searchWeb(query: string, pageSize = 20): Promise<SearchResult[]> {
  const client = getClient();
  const servingConfig = `projects/${config.gcp.projectId}/locations/global/collections/default_collection/engines/${config.gcp.engineId}/servingConfigs/default_config`;

  const [response] = await client.search({
    servingConfig,
    query,
    pageSize,
    contentSearchSpec: {
      snippetSpec: { returnSnippet: true, maxSnippetCount: 1 },
    },
  });

  const results: SearchResult[] = [];
  for (const result of response ?? []) {
    const doc = result.document;
    if (!doc) continue;
    const uri = doc.derivedStructData?.fields?.link?.stringValue ?? '';
    const snippets = doc.derivedStructData?.fields?.snippets?.listValue?.values ?? [];
    const snippet = snippets[0]?.structValue?.fields?.snippet?.stringValue ?? '';
    const title = doc.derivedStructData?.fields?.title?.stringValue ?? '';
    if (uri) results.push({ url: uri, snippet, title });
  }
  return results;
}
