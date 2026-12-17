import { parse, type FileData } from './report';

const MAX_BYTES = 128 * 1024 * 1024;
const MAX_ENTRIES = 10000;
const ACCOUNT = 'riotAccount/account_info.json';
export class ImportError extends Error {}
export class PasswordRequired extends ImportError {}

type Member = { name: string; size: number; encrypted?: boolean; read: () => Promise<string> };
export type Progress = (completed: number, total: number) => void;

// Find one export root, even if the ZIP was made from a parent folder.
async function assemble(members: Member[], progress: Progress, signal: AbortSignal, password?: string) {
  const paths = new Map<string, Member>();
  for (const member of members) {
    const path = member.name.replaceAll('\\', '/').replace(/^(\.\/)+/, '');
    const parts = path.split('/');
    if (!/\.(json|csv)$/i.test(path) || parts.some((p) => p === '__MACOSX' || p.startsWith('._')))
      continue;
    if (
      parts.some((p) => !p || p === '.' || p === '..') ||
      /^[A-Za-z]:/.test(path) ||
      path.includes('\0')
    )
      throw new ImportError('Hay rutas no válidas en el reporte. Usa el archivo original de Riot.');
    if (paths.has(path)) throw new ImportError('El reporte contiene archivos duplicados.');
    paths.set(path, member);
  }
  const accounts = [...paths.keys()].filter((p) => p === ACCOUNT || p.endsWith('/' + ACCOUNT));
  if (!accounts.length)
    throw new ImportError(
      'Falta riotAccount/account_info.json. Selecciona el reporte completo de Riot Games.',
    );
  if (accounts.length > 1)
    throw new ImportError('Encontré más de una cuenta. Importa un solo reporte a la vez.');
  const root = accounts[0].slice(0, -ACCOUNT.length);
  const entries = [...paths].filter(([path]) => path.startsWith(root));
  if (
    entries.length > MAX_ENTRIES ||
    entries.reduce((bytes, [, entry]) => bytes + entry.size, 0) > MAX_BYTES
  )
    throw new ImportError('Los datos del reporte superan el límite de 128 MB o 10.000 archivos.');
  if (!password && entries.some(([, entry]) => entry.encrypted))
    throw new PasswordRequired('Este ZIP está protegido.');
  const files: FileData[] = [];
  progress(0, entries.length);
  for (const [path, entry] of entries) {
    signal.throwIfAborted();
    files.push({ path: path.slice(root.length), content: await entry.read() });
    progress(files.length, entries.length);
  }
  signal.throwIfAborted();
  try {
    const report = parse(files);
    if (
      report.groups.profile.length !== 1 ||
      typeof report.profile.game_name !== 'string' ||
      typeof report.profile.tagline !== 'string'
    )
      throw new ImportError('El perfil del reporte no contiene un Riot ID válido.');
    return report;
  } catch (error) {
    if (error instanceof ImportError) throw error;
    throw new ImportError(
      'No se pudieron interpretar los datos. Revisa que el reporte de Riot esté completo y sin modificar.',
    );
  }
}

export function readFolder(files: File[], progress: Progress, signal: AbortSignal) {
  return assemble(
    files.map((file) => ({
      name: file.webkitRelativePath || file.name,
      size: file.size,
      read: () => file.text(),
    })),
    progress,
    signal,
  );
}

export async function readZip(file: File, password: string, progress: Progress, signal: AbortSignal) {
  if (!/\.zip$/i.test(file.name)) throw new ImportError('Selecciona un archivo .zip de Riot Games.');
  if (file.size > MAX_BYTES)
    throw new ImportError('El ZIP supera los 128 MB. Descomprímelo y abre la carpeta del reporte.');
  const {
    BlobReader,
    ZipReader,
    TextWriter,
    ERR_INVALID_PASSWORD,
    ERR_ENCRYPTED,
    ERR_ENCRYPTED_CENTRAL_DIRECTORY,
  } = await import('@zip.js/zip.js');
  const reader = new ZipReader(new BlobReader(file), {
    useWebWorkers: false,
    checkCrc32: true,
    checkOverlappingEntry: true,
    signal,
  });
  try {
    const members: Member[] = [];
    let count = 0;
    for await (const entry of reader.getEntriesGenerator()) {
      if (++count > MAX_ENTRIES) throw new ImportError('El ZIP tiene más de 10.000 entradas.');
      if (entry.directory) continue;
      members.push({
        name: entry.filename,
        size: entry.uncompressedSize,
        encrypted: entry.encrypted,
        read: () =>
          entry.getData<string>(new TextWriter(), { password: entry.encrypted ? password : undefined }),
      });
    }
    return await assemble(members, progress, signal, password);
  } catch (error) {
    if (error instanceof ImportError || signal.aborted) throw error;
    if (error instanceof Error) {
      if ([ERR_INVALID_PASSWORD, ERR_ENCRYPTED].includes(error.message))
        throw new PasswordRequired('La contraseña del ZIP no es correcta. Inténtalo de nuevo.');
      if (error.message === ERR_ENCRYPTED_CENTRAL_DIRECTORY)
        throw new ImportError(
          'El índice del ZIP está cifrado. Descomprímelo en tu equipo y abre la carpeta.',
        );
    }
    throw new ImportError(
      'No se pudo abrir el ZIP. Verifica que la descarga esté completa o abre la carpeta descomprimida.',
    );
  } finally {
    await reader.close();
  }
}
