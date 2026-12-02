import { upload } from '@vercel/blob/client';
import type { User } from 'firebase/auth';

export type InvitationAssetKind = 'cover' | 'story' | 'gallery' | 'music';

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_MUSIC_BYTES = 20_000_000;

/** Uploads public invitation media directly from the browser to Vercel Blob.
 * The short-lived upload token is issued only after the route validates Firebase Auth.
 */
export async function uploadInvitationAsset(
  file: File,
  invitationId: string,
  user: User,
  kind: InvitationAssetKind,
): Promise<string> {
  const maxBytes = kind === 'music' ? MAX_MUSIC_BYTES : MAX_IMAGE_BYTES;
  if (file.size <= 0 || file.size > maxBytes) {
    throw new Error(kind === 'music' ? 'El MP3 debe pesar como máximo 20 MB.' : 'La fotografía optimizada supera el límite de 3 MB.');
  }

  const allowed = kind === 'music'
    ? file.type === 'audio/mpeg'
    : file.type === 'image/webp' || file.type === 'image/jpeg';
  if (!allowed) throw new Error(kind === 'music' ? 'El archivo debe ser un MP3.' : 'La imagen debe ser WebP o JPEG.');

  const uid = user.uid;
  const safeId = /^[A-Za-z0-9_-]{1,120}$/.test(invitationId);
  if (!safeId) throw new Error('El identificador de la invitación no es válido.');

  const ext = kind === 'music' ? 'mp3' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const pathname = `invitations/${uid}/${invitationId}/${kind}/${crypto.randomUUID()}.${ext}`;
  const idToken = await user.getIdToken();

  try {
    const blob = await upload(pathname, file, {
      access: 'public',
      contentType: file.type,
      handleUploadUrl: '/api/media/upload',
      headers: { Authorization: `Bearer ${idToken}` },
      clientPayload: JSON.stringify({ invitationId, kind }),
      multipart: kind === 'music' && file.size > 5 * 1024 * 1024,
    });
    return blob.url;
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (/BLOB_READ_WRITE_TOKEN|read.write token|blob store|store id/i.test(message)) {
      throw new Error('Vincula una tienda Vercel Blob al proyecto y activa su variable BLOB_READ_WRITE_TOKEN.');
    }
    throw new Error(message || 'No pudimos subir el archivo a Vercel Blob. Revisa la conexión e inténtalo de nuevo.');
  }
}
