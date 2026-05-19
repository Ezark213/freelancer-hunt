import { GoogleAuth } from 'google-auth-library';

let _auth: GoogleAuth | null = null;

export function getGoogleAuth(): GoogleAuth {
  if (!_auth) {
    _auth = new GoogleAuth({
      keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
      scopes: [
        'https://www.googleapis.com/auth/cloud-platform',
        'https://www.googleapis.com/auth/spreadsheets',
      ],
    });
  }
  return _auth;
}
