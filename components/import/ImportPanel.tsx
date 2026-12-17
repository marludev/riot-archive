'use client';
import { useEffect, useRef, useState } from 'react';
import {
  FileArchive,
  FolderOpen,
  Upload,
  ShieldCheck,
  KeyRound,
  ArrowRight,
  TriangleAlert,
  LoaderCircle,
} from 'lucide-react';
import { ImportError, PasswordRequired, readFolder, readZip } from '@/lib/importReport';
import type { Report } from '@/lib/report';
import styles from './ImportPanel.module.css';

export function ImportPanel({ onReady }: { onReady: (report: Report) => void }) {
  const zip = useRef<HTMLInputElement>(null);
  const folder = useRef<HTMLInputElement>(null);
  const task = useRef<AbortController | null>(null);
  const [drag, setDrag] = useState(false);
  const [problem, setProblem] = useState('');
  const [locked, setLocked] = useState<File>();
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  useEffect(() => () => task.current?.abort(), []);

  async function load(source: File | File[], password = '') {
    if (task.current) return;
    const controller = new AbortController();
    task.current = controller;
    const { signal } = controller;
    setProblem('');
    setProgress({ done: 0, total: 0 });
    const update = (done: number, total: number) => {
      if (!signal.aborted) setProgress({ done, total });
    };
    try {
      const report = Array.isArray(source)
        ? await readFolder(source, update, signal)
        : await readZip(source, password, update, signal);
      if (!signal.aborted) {
        setLocked(undefined);
        onReady(report);
      }
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof PasswordRequired && !Array.isArray(source)) {
        setLocked(source);
        if (password) setProblem(error.message);
      } else {
        setLocked(undefined);
        setProblem(
          error instanceof ImportError
            ? error.message
            : 'No se pudo leer el reporte. Vuelve a seleccionar el archivo.',
        );
      }
    } finally {
      if (!signal.aborted) setProgress(null);
      if (task.current === controller) task.current = null;
    }
  }

  return (
    <section className={styles.panel} aria-label="Importar reporte">
      <div className={styles.banner}>
        <div className="eyebrow">
          <i />
          Riot Archive
        </div>
        <h1>Abre tu reporte de Riot</h1>
        <p>Consulta tus partidas, compras y actividad en un solo lugar.</p>
      </div>
      <div className={styles.body}>
        <input
          type="file"
          ref={zip}
          hidden
          accept=".zip,application/zip"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void load(file);
          }}
        />
        <input
          type="file"
          ref={folder}
          hidden
          multiple
          {...{ webkitdirectory: '' }}
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = '';
            if (files.length) void load(files);
          }}
        />
        {progress ? (
          <div className={styles.zone} role="status">
            <LoaderCircle className="spin" />
            <h2>{progress.total ? 'Leyendo el reporte…' : 'Revisando archivos…'}</h2>
            {progress.total > 0 && (
              <>
                <progress max={progress.total} value={progress.done} />
                <p>
                  {progress.done} de {progress.total} archivos
                </p>
              </>
            )}
            <button
              className="link"
              onClick={() => {
                task.current?.abort();
                task.current = null;
                setProgress(null);
              }}
            >
              Cancelar
            </button>
          </div>
        ) : locked ? (
          <form
            className={styles.zone}
            onSubmit={(e) => {
              e.preventDefault();
              const input = e.currentTarget.elements.namedItem('clave') as HTMLInputElement;
              void load(locked, input.value);
              input.value = '';
            }}
          >
            <KeyRound />
            <h2>ZIP protegido</h2>
            <p>Usa la contraseña del archivo que te entregó Riot.</p>
            <input
              autoFocus
              className={styles.password}
              type="password"
              name="clave"
              required
              autoComplete="off"
              placeholder="Contraseña del ZIP"
              aria-label="Contraseña del ZIP"
            />
            <button className="primary" type="submit">
              Abrir reporte <ArrowRight />
            </button>
            <button
              className="link"
              type="button"
              onClick={() => {
                setLocked(undefined);
                setProblem('');
              }}
            >
              Elegir otro archivo
            </button>
          </form>
        ) : (
          <>
            <button
              type="button"
              className={styles.zone}
              data-dragging={drag}
              onClick={() => zip.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'copy';
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                const files = e.dataTransfer.files;
                if (files.length !== 1) {
                  setProblem('Arrastra un solo ZIP de Riot Games.');
                  return;
                }
                void load(files[0]);
              }}
            >
              <FileArchive />
              <strong>{drag ? 'Suelta el ZIP aquí' : 'Arrastra aquí tu archivo ZIP'}</strong>
              <span>ZIP de Riot Games · Hasta 128 MB</span>
              <span className="primary">
                <Upload />
                Seleccionar ZIP
              </span>
            </button>
            <button className={styles.folder} onClick={() => folder.current?.click()}>
              <FolderOpen />
              Abrir carpeta descomprimida
            </button>
          </>
        )}
        {problem && (
          <p className={styles.problem} role="alert">
            <TriangleAlert />
            {problem}
          </p>
        )}
      </div>
      <div className={styles.note}>
        <ShieldCheck />
        <div>
          <strong>Solo en este navegador</strong>
          <p>
            El archivo y su contraseña se procesan en tu equipo. El reporte importado se descarta al
            recargar o cerrar esta pestaña.
          </p>
        </div>
      </div>
    </section>
  );
}
