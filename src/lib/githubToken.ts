import { createSign } from "crypto";

/**
 * The token the site reads GitHub with.
 *
 * With GITHUB_APP_ID, GITHUB_APP_INSTALLATION_ID and GITHUB_APP_PRIVATE_KEY set,
 * it is an installation token of the site's own GitHub App, which has a rate
 * limit of its own. Otherwise it is GITHUB_TOKEN, which spends the limit of
 * whoever made that token.
 *
 * The app needs read access to pull requests, issues, checks and commit
 * statuses on the repository.
 */

interface InstallationToken {
  token: string;
  expiresAt: number;
}

// An installation token lasts an hour; get a new one 5 minutes before that.
const RENEW_BEFORE_MS = 5 * 60 * 1000;

let cached: InstallationToken | null = null;

export async function getGitHubToken(repo: string): Promise<string | undefined> {
  const appId = process.env.GITHUB_APP_ID;
  const installationId = process.env.GITHUB_APP_INSTALLATION_ID;
  const privateKey = process.env.GITHUB_APP_PRIVATE_KEY;

  if (!appId || !installationId || !privateKey) {
    return process.env.GITHUB_TOKEN;
  }

  if (cached && cached.expiresAt - RENEW_BEFORE_MS > Date.now()) {
    return cached.token;
  }

  const response = await fetch(
    `https://api.github.com/app/installations/${installationId}/access_tokens`,
    {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${appJWT(appId, privateKey)}`,
      },
      // Only the one repository, whatever else the app is installed on.
      body: JSON.stringify({ repositories: [repo] }),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`GitHub App token: HTTP ${response.status}`);
  }

  const data: { token: string; expires_at: string } = await response.json();
  cached = { token: data.token, expiresAt: new Date(data.expires_at).getTime() };
  return cached.token;
}

/**
 * A JSON Web Token that proves the request comes from the app, signed with its
 * private key (RS256), as GitHub's "Generating a JSON Web Token (JWT) for a
 * GitHub App" describes: issued a minute in the past against clock drift,
 * valid for 9 of the allowed 10 minutes.
 */
function appJWT(appId: string, privateKey: string): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64url(JSON.stringify({ iat: now - 60, exp: now + 540, iss: appId }));
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${payload}`);
  // Hosting dashboards often keep a PEM's line breaks as the two characters "\n".
  const signature = signer.sign(privateKey.replace(/\\n/g, "\n"), "base64url");
  return `${header}.${payload}.${signature}`;
}

function base64url(text: string): string {
  return Buffer.from(text).toString("base64url");
}
