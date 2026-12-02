import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type AssetKind = 'cover' | 'story' | 'gallery' | 'music';
type FirebaseAccount = { localId: string; email?: string; providerUserInfo?: Array<{ providerId?: string }> };

const imageTypes = ['image/webp', 'image/jpeg'];
const musicTypes = ['audio/mpeg'];
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_MUSIC_BYTES = 20_000_000;

function fail(message: string): never {
  throw new Error(message);
}

async function authenticatedHost(request: Request): Promise<FirebaseAccount> {
  const authorization = request.headers.get('authorization');
  const idToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!idToken || !apiKey) fail('Inicia sesión en Tu estudio antes de subir archivos.');

  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ idToken }),
    cache: 'no-store',
  });
  if (!response.ok) fail('Tu sesión venció. Inicia sesión de nuevo y vuelve a guardar.');

  const result = await response.json() as { users?: FirebaseAccount[] };
  const account = result.users?.[0];
  const hasHostProvider = account?.providerUserInfo?.some(({ providerId }) => providerId && providerId !== 'anonymous');
  if (!account?.localId || !account.email || !hasHostProvider) fail('Solo una cuenta de anfitrión puede subir archivos.');
  return account;
}

async function assertInvitationOwner(invitationId: string, account: FirebaseAccount, idToken: string): Promise<void> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) fail('Falta configurar el proyecto Firebase.');

  const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/invitations/${encodeURIComponent(invitationId)}`;
  const response = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${idToken}` },
    cache: 'no-store',
  });

  // New invitations are uploaded before their Firestore document is created.
  if (response.status === 404) return;
  if (!response.ok) fail('No pudimos validar el acceso a esta invitación en Firestore.');

  const document = await response.json() as { fields?: { ownerUid?: { stringValue?: string } } };
  if (document.fields?.ownerUid?.stringValue !== account.localId) {
    fail('No tienes permiso para subir archivos a esta invitación.');
  }
}

function parseClientPayload(value: string | null): { invitationId: string; kind: AssetKind } {
  if (!value || value.length > 500) fail('La solicitud de subida no es válida.');
  let payload: unknown;
  try { payload = JSON.parse(value); } catch { return fail('La solicitud de subida no es válida.'); }
  if (!payload || typeof payload !== 'object') return fail('La solicitud de subida no es válida.');
  const { invitationId, kind } = payload as Record<string, unknown>;
  if (typeof invitationId !== 'string' || !/^[A-Za-z0-9_-]{1,120}$/.test(invitationId)) fail('La invitación indicada no es válida.');
  if (!['cover', 'story', 'gallery', 'music'].includes(String(kind))) fail('El tipo de archivo no está permitido.');
  return { invitationId, kind: kind as AssetKind };
}

function validatePath(pathname: string, uid: string, invitationId: string, kind: AssetKind): void {
  const prefix = `invitations/${uid}/${invitationId}/${kind}/`;
  const filename = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : '';
  const allowedExtension = kind === 'music' ? 'mp3' : '(?:webp|jpe?g)';
  if (!new RegExp(`^[0-9a-f-]{36}\\.${allowedExtension}$`, 'i').test(filename)) {
    fail('La ruta del archivo no coincide con la invitación o su propietario.');
  }
}

export async function POST(request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: 'Conecta una tienda Vercel Blob al proyecto y activa BLOB_READ_WRITE_TOKEN.' }, { status: 503 });
  }

  try {
    const body = await request.json() as HandleUploadBody;
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const { invitationId, kind } = parseClientPayload(clientPayload);
        const account = await authenticatedHost(request);
        const idToken = request.headers.get('authorization')!.replace(/^Bearer\s+/i, '');
        validatePath(pathname, account.localId, invitationId, kind);
        await assertInvitationOwner(invitationId, account, idToken);

        return {
          allowedContentTypes: kind === 'music' ? musicTypes : imageTypes,
          maximumSizeInBytes: kind === 'music' ? MAX_MUSIC_BYTES : MAX_IMAGE_BYTES,
          addRandomSuffix: true,
          cacheControlMaxAge: 60 * 60 * 24 * 30,
          tokenPayload: JSON.stringify({ ownerUid: account.localId, invitationId, kind }),
        };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No pudimos autorizar la subida.';
    const status = /inicia sesión|sesión venció|solo una cuenta|permiso|no es válida|no está permitido|no coincide/i.test(message) ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
